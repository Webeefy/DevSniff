import { ref } from "vue";

export const colors = ["Neutral", "Green"] as const;
export type LogoColor = (typeof colors)[number];
export const selectedColor = ref<LogoColor>("Green");
