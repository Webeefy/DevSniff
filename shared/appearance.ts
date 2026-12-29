import type { Palette } from "./popup/types";

export interface Appearance {
  palette: Palette;
  scheme: "inherit" | "light" | "dark";
  icons: boolean;
}
