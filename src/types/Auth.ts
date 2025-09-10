import type { Control, FieldValues, RegisterOptions } from "react-hook-form";

export interface AuthState {
  user: any | null;
  token: string | null;
  login: (token: string, user: any) => void;
  logout: () => void;
}
export type CommonPasswordInputProps<T extends FieldValues> = {
  name: keyof T;
  control: Control<T>;
  label: string;
  rules?: RegisterOptions;
};