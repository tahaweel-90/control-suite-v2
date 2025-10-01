// src/types/ui.ts

export type SidebarItemType = "internal" | "external";

export interface SidebarItem {
  id: string;
  label: string;
  path: string;
  type: SidebarItemType;
  visible: boolean;
  icon?: string;
  badge?: string | number;
}

export type LinkType =
  | "url"
  | "route"
  | "tab"
  | "tool"
  | "ai"
  | "security"
  | "monitor"
  | "whatsapp"
  | "video"
  | "image"
  | "live";

export interface Link {
  id: string;
  label: string;
  type: LinkType;
  value: string;
  target?: "_self" | "_blank";
  enabled?: boolean;
}

export interface Template {
  id: string;
  title: string;
  icon: string;
  color: string;
  group?: string;
  links: Link[];
  enabled: boolean;
}

export interface Theme {
  mode: "light" | "dark" | "system";
  primary: string;
  radius: number;
}

export interface SettingsModel {
  sidebar: SidebarItem[];
  templates: Template[];
  theme: Theme;
}
