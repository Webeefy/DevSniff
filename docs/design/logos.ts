export const colors = ["Green", "Neutral"] as const;
export type LogoColor = (typeof colors)[number];
export const technologies = {
  Angular: "/logo-angular.svg",
  Vue: "/logo-vue.svg",
  React: "/logo-react.svg",
  WordPress: "/logo-wordpress.svg",
};
