export interface Row {
  name: string;
  value?: string | null;
  icon?: string;
  title?: string;
  style?: "exact" | "pending";
}
export interface Group {
  name: string;
  rows: Row[];
}
export interface PopupScan {
  domain: string;
  url: string;
  groups?: Group[];
  status?: {
    kind: "scanning" | "empty" | "restricted" | "error";
    mark: string;
    message: string;
    detail?: string;
  };
}

export type Palette = "devsniff" | "minimal";
