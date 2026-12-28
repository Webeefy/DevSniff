import { ref } from "vue";

export const palettes = {
  devsniff: "DevSniff",
  minimal: "Minimal",
};
export const palette = ref<keyof typeof palettes>("devsniff");
