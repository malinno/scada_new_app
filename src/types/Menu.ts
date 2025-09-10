export interface MenuItem {
  path?: string;
  label: string;
  icon?: string;
  children?: MenuItem[];
}
