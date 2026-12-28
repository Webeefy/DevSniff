import { ref } from "vue";

export const palettes = {
  devsniff: "DevSniff",
  minimal: "Minimal",
  monochrome: "Monochrome",
};
export const palette = ref<keyof typeof palettes>("devsniff");
