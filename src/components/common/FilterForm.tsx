import React, { useState, useEffect } from "react";
import {
  Paper,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Box,
  FormHelperText,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import type { FilterFormProps, FilterField } from "../../types/Filter";

const FilterForm: React.FC<FilterFormProps> = ({
  config,
  isOpen,
  className = "",
}) => {
  const [formValues, setFormValues] = useState<Record<string, string>>({});

  useEffect(() => {
    // Initialize form values
    const initialValues: Record<string, string> = {};
    config.fields.forEach((field) => {
      if (field.value) {
        initialValues[field.id] = field.value;
      }
    });
    setFormValues(initialValues);
  }, [config.fields]);

  const handleInputChange = (fieldId: string, value: string) => {
    setFormValues((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  const handleFilter = () => {
    config.onFilter(formValues);
  };

  const handleExport = () => {
    if (config.onExport) {
      config.onExport(formValues);
    }
  };

  const renderField = (field: FilterField) => {
    switch (field.type) {
      case "date":
        return (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label={field.label}
              value={formValues[field.id] ? dayjs(formValues[field.id]) : null}
              onChange={(newValue) => {
                handleInputChange(
                  field.id,
                  newValue ? newValue.format("YYYY-MM-DD") : ""
                );
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  placeholder: field.placeholder,
                  required: field.required,
                },
              }}
            />
          </LocalizationProvider>
        );

      case "month":
        return (
          <TextField
            fullWidth
            label={field.label}
            type="month"
            value={formValues[field.id] || ""}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
            InputLabelProps={{
              shrink: true,
            }}
          />
        );

      case "select":
        return (
          <FormControl fullWidth required={field.required}>
            <InputLabel>{field.label}</InputLabel>
            <Select
              value={formValues[field.id] || ""}
              onChange={(e) => handleInputChange(field.id, e.target.value)}
              label={field.label}
              MenuProps={{
                disablePortal: true,
                disableScrollLock: true,
                anchorOrigin: {
                  vertical: "bottom",
                  horizontal: "left",
                },
                transformOrigin: {
                  vertical: "top",
                  horizontal: "left",
                },
              }}
            >
              <MenuItem value="">
                <em>{field.placeholder || "Chọn thông tin"}</em>
              </MenuItem>
              {field.options?.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case "text":
        return (
          <TextField
            fullWidth
            label={field.label}
            type="text"
            value={formValues[field.id] || ""}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            placeholder={field.placeholder || "Nhập thông tin"}
            required={field.required}
          />
        );

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        minWidth: 300,
        maxWidth: 400,
        borderRadius: 2,
      }}
      className={className}
    >
      <Typography
        variant="h6"
        component="h3"
        sx={{
          textAlign: "center",
          mb: 3,
          fontWeight: 600,
        }}
      >
        {config.title}
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {config.fields.map((field) => (
          <Box key={field.id}>
            {renderField(field)}
            {field.required && (
              <FormHelperText sx={{ color: "error.main", mt: 0.5 }}>
                * Trường bắt buộc
              </FormHelperText>
            )}
          </Box>
        ))}
      </Box>

      <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
        <Button
          variant="contained"
          onClick={handleFilter}
          sx={{
            flex: 1,
            backgroundColor: "primary.main",
            "&:hover": {
              backgroundColor: "primary.dark",
            },
          }}
        >
          Lọc
        </Button>
        {config.showExport && config.onExport && (
          <Button
            variant="contained"
            onClick={handleExport}
            sx={{
              flex: 1,
              backgroundColor: "success.main",
              "&:hover": {
                backgroundColor: "success.dark",
              },
            }}
          >
            Xuất excel
          </Button>
        )}
      </Box>
    </Paper>
  );
};

export default FilterForm;
