import React from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { TextField, InputAdornment, type SxProps } from "@mui/material";
import type { Theme } from "@emotion/react";
interface CommonInputProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  placeholder: string;
  type?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  rules?: object;
  sx?: SxProps<Theme>;
}

function CommonInput<T extends FieldValues>({
  name,
  control,
  placeholder,
  type = "text",
  startIcon,
  endIcon,
  rules,
}: CommonInputProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          placeholder={placeholder}
          type={type}
          error={!!fieldState.error}
          helperText={fieldState.error?.message}
          fullWidth
          sx={{
            maxWidth: 360,
            "& .MuiInputBase-root": { height: 40 },
            mx: "auto",
            display: "block",
            mt: 2
          }}
          InputProps={{
            startAdornment: startIcon ? (
              <InputAdornment position="start">{startIcon}</InputAdornment>
            ) : undefined,
            endAdornment: endIcon ? (
              <InputAdornment position="end">{endIcon}</InputAdornment>
            ) : undefined,
          }}
        />
      )}
    />
  );
}

export default CommonInput;
