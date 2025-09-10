import axios from "axios";
import type {
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";

import config from "../configs/env";

// ==============================
// Token storage helpers
// ==============================
const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const ACCESS_TOKEN_EXPIRES_AT_KEY = "access_token_expires_at"; // epoch ms

type StorageDriver = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function readFromStorages(key: string): string | null {
  return localStorage.getItem(key) ?? sessionStorage.getItem(key);
}
function writeToStorage(key: string, value: string, storage: StorageDriver) {
  storage.setItem(key, value);
}
function removeFromBoth(key: string) {
  localStorage.removeItem(key);
  sessionStorage.removeItem(key);
}
function getActiveStorage(): StorageDriver {
  // If tokens exist in localStorage, prefer local; otherwise session
  const inLocal =
    localStorage.getItem(ACCESS_TOKEN_KEY) ||
    localStorage.getItem(REFRESH_TOKEN_KEY);
  return inLocal ? localStorage : sessionStorage;
}

export function getAccessToken(): string | null {
  return readFromStorages(ACCESS_TOKEN_KEY);
}
export function getRefreshToken(): string | null {
  return readFromStorages(REFRESH_TOKEN_KEY);
}
export function getAccessTokenExpiresAt(): number | null {
  const raw = readFromStorages(ACCESS_TOKEN_EXPIRES_AT_KEY);
  return raw ? Number(raw) : null;
}
export function setAuthTokens(params: {
  token: string;
  refreshToken: string;
  tokenExpirationTime?: number;
  remember?: boolean;
}): void {
  const { token, refreshToken, tokenExpirationTime, remember } = params;
  const storage: StorageDriver = remember ? localStorage : sessionStorage;
  writeToStorage(ACCESS_TOKEN_KEY, token, storage);
  writeToStorage(REFRESH_TOKEN_KEY, refreshToken, storage);
  if (typeof tokenExpirationTime === "number") {
    const expiresAtMs = Date.now() + tokenExpirationTime * 1000;
    writeToStorage(ACCESS_TOKEN_EXPIRES_AT_KEY, String(expiresAtMs), storage);
  }
}
export function clearAuthTokens(): void {
  removeFromBoth(ACCESS_TOKEN_KEY);
  removeFromBoth(REFRESH_TOKEN_KEY);
  removeFromBoth(ACCESS_TOKEN_EXPIRES_AT_KEY);
}

// ==============================
// Axios instances
// ==============================
const api = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Dedicated instance for refresh to avoid interceptor recursion
const refreshApi = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 15000,
  headers: { "Content-Type": "application/json", "x-skip-auth-refresh": "1" },
});

// ==============================
// Refresh flow with request queueing
// ==============================
let isRefreshing = false;
let refreshRequestPromise: Promise<string> | null = null;
const refreshSubscribers: Array<(token: string) => void> = [];

function subscribeTokenRefresh(callback: (token: string) => void) {
  refreshSubscribers.push(callback);
}
function onRefreshed(newToken: string) {
  while (refreshSubscribers.length) {
    const cb = refreshSubscribers.shift();
    if (cb) cb(newToken);
  }
}

async function performTokenRefresh(): Promise<string> {
  if (refreshRequestPromise) {
    return refreshRequestPromise;
  }
  isRefreshing = true;
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    isRefreshing = false;
    refreshRequestPromise = null;
    return Promise.reject(new Error("Missing refresh token"));
  }
  // Keep storage type consistent with where token currently lives
  const storageInUse =
    getActiveStorage() === localStorage ? "local" : "session";
  const storageDriver: StorageDriver =
    storageInUse === "local" ? localStorage : sessionStorage;

  refreshRequestPromise = refreshApi
    .post("/Auth/refresh", { refreshToken })
    .then((res) => {
      const data = (res as any).data ?? res;
      const {
        token,
        refreshToken: newRefreshToken,
        tokenExpirationTime,
      } = data;
      // persist into the same storage
      writeToStorage(ACCESS_TOKEN_KEY, token, storageDriver);
      writeToStorage(REFRESH_TOKEN_KEY, newRefreshToken, storageDriver);
      if (typeof tokenExpirationTime === "number") {
        const expiresAtMs = Date.now() + tokenExpirationTime * 1000;
        writeToStorage(
          ACCESS_TOKEN_EXPIRES_AT_KEY,
          String(expiresAtMs),
          storageDriver
        );
      }
      onRefreshed(token);
      return token as string;
    })
    .catch((err) => {
      clearAuthTokens();
      return Promise.reject(err);
    })
    .finally(() => {
      isRefreshing = false;
      refreshRequestPromise = null;
    });

  return refreshRequestPromise;
}

function shouldAttachAuthHeader(cfg: InternalAxiosRequestConfig): boolean {
  const skip = (cfg.headers as any)?.["x-skip-auth-refresh"];
  return !skip;
}

// ==============================
// Request Interceptor
// ==============================
api.interceptors.request.use(
  async (cfg: InternalAxiosRequestConfig) => {
    if (shouldAttachAuthHeader(cfg)) {
      const token = getAccessToken();
      if (token) {
        cfg.headers.Authorization = `Bearer ${token}`;
      }
      const expiresAt = getAccessTokenExpiresAt();
      if (expiresAt && Date.now() >= expiresAt - 5000) {
        try {
          const newToken = await performTokenRefresh();
          cfg.headers.Authorization = `Bearer ${newToken}`;
        } catch {
          // ignore
        }
      }
    }
    return cfg;
  },
  (error: AxiosError) => Promise.reject(error)
);

// ==============================
// Response Interceptor
// ==============================
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };
    const isSkip = (originalRequest?.headers as any)?.["x-skip-auth-refresh"];

    if (error.response) {
      const { status } = error.response;

      if (status === 401 && !isSkip) {
        if (originalRequest && !originalRequest._retry) {
          originalRequest._retry = true;

          if (!isRefreshing) {
            try {
              const newToken = await performTokenRefresh();
              return new Promise((resolve, reject) => {
                subscribeTokenRefresh((token) => {
                  try {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    resolve(api(originalRequest));
                  } catch (e) {
                    reject(e);
                  }
                });
                onRefreshed(newToken);
              });
            } catch (refreshErr) {
              handleLogoutSideEffects();
              return Promise.reject(refreshErr);
            }
          }

          return new Promise((resolve, reject) => {
            subscribeTokenRefresh((token) => {
              try {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(api(originalRequest));
              } catch (e) {
                reject(e);
              }
            });
          });
        }

        handleLogoutSideEffects();
      }

      switch (status) {
        case 400:
          console.error("Bad Request");
          break;
        case 403:
          console.error("Forbidden");
          break;
        case 404:
          console.error("Not Found");
          break;
        case 500:
          console.error("Internal Server Error");
          break;
        default:
          break;
      }
    } else if (error.request) {
      console.error("No response from server");
    } else {
      console.error("Request setup error:", error.message);
    }

    return Promise.reject(error);
  }
);

function handleLogoutSideEffects() {
  clearAuthTokens();
  try {
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  } catch {}
}

export default api;
