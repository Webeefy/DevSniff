import { ref } from "vue";

export const icons = ref(true);
export const palettes = {
  devsniff: "DevSniff",
  minimal: "Minimal",
};
export const palette = ref<keyof typeof palettes>("devsniff");
