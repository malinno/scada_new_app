export interface FilterField {
  id: string;
  label: string;
  type: "date" | "month" | "select" | "text";
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  value?: string;
}

export interface FilterConfig {
  title: string;
  fields: FilterField[];
  onFilter: (values: Record<string, string>) => void;
  onExport?: (values: Record<string, string>) => void;
  showExport?: boolean;
}

export interface FilterFormProps {
  config: FilterConfig;
  isOpen: boolean;
  className?: string;
}
