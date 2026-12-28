import type { PopupScan } from "@ui/popup/types";
export const forma: PopupScan = {
  domain: "forma.example",
  url: "https://forma.example/",
  groups: [
    {
      name: "Frameworks",
      rows: [
        { name: "React", icon: "react", value: "v19.1.0", style: "exact" },
        { name: "Next.js", icon: "nextdotjs", value: null },
      ],
    },
    { name: "Libraries", rows: [{ name: "GSAP", icon: "gsap", value: "v3.13.0", style: "exact" }] },
    {
      name: "Server & Hosting",
      rows: [
        { name: "Cloudflare", icon: "cloudflare", value: "CF-Ray" },
        { name: "Connection IP", icon: "network", value: "192.0.2.1" },
      ],
    },
  ],
};
