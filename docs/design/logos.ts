import { ref } from "vue";

export const colors = ["Neutral", "Green"] as const;
export type LogoColor = (typeof colors)[number];
export const selectedColor = ref<LogoColor>("Neutral");

export const linkWeights = ["Original", "Balanced", "Bold"] as const;
export const linkWeight = ref<(typeof linkWeights)[number]>("Balanced");
