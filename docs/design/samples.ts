interface Row {
  name: string;
  value: string;
  icon?: string;
  style?: "exact" | "pending";
  example?: "version" | "header";
}
interface Scan {
  label: string;
  domain: string;
  url: string;
  groups?: { name: string; rows: Row[] }[];
  status?: { mark: string; message: string; detail?: string };
}

const local = { domain: "localhost", url: "http://localhost:3000/" };
const studio = {
  domain: "studio.example",
  url: "https://studio.example/projects/industrial-design/speaker-series",
};
const express: Row = { name: "Express", value: "X-Powered-By", icon: "express", example: "header" };
const next = { name: "Next.js", value: "Version unknown", icon: "nextdotjs" };

export const scans = {
  results: {
    label: "Results",
    ...local,
    groups: [
      {
        name: "Frameworks",
        rows: [
          {
            name: "Angular",
            value: "v21.0.0",
            style: "exact",
            icon: "angular",
            example: "version",
          },
        ],
      },
      {
        name: "Libraries",
        rows: [{ name: "jQuery", value: "v3.7.1", style: "exact", icon: "jquery" }],
      },
      {
        name: "Server & Hosting",
        rows: [
          express,
          { name: "nginx", value: "Server", icon: "nginx" },
          { name: "Connection IP", value: "127.0.0.1" },
        ],
      },
    ],
  },
  long: {
    label: "Long results",
    ...studio,
    groups: [
      {
        name: "Frameworks",
        rows: [{ name: "React", value: "v19.1.0", style: "exact", icon: "react" }, next],
      },
      {
        name: "Libraries",
        rows: [
          { name: "GSAP", value: "v3.13.0", style: "exact" },
          { name: "LitElement", value: "v3.3.1", style: "exact" },
          { name: "Polymer", value: "v3.5.0", style: "exact" },
          { name: "Emotion", value: "Version unknown" },
        ],
      },
      { name: "CMS", rows: [{ name: "HubSpot CMS", value: "Detected" }] },
      {
        name: "Analytics",
        rows: ["Google Tag Manager", "Google Analytics 4", "Microsoft Clarity"].map((name) => ({
          name,
          value: "Detected",
        })),
      },
      {
        name: "Server & Hosting",
        rows: [
          express,
          { name: "Envoy", value: "Server" },
          { name: "Amazon CloudFront", value: "X-Amz-Cf-Id, X-Amz-Cf-Pop" },
          { name: "Cloudflare", value: "CF-Ray" },
          { name: "Connection IP", value: "203.0.113.10" },
        ],
      },
    ],
  },
  lookup: {
    label: "Version lookup",
    ...studio,
    groups: [
      {
        name: "Frameworks",
        rows: [
          { name: "React", value: "Checking version…", style: "pending", icon: "react" },
          next,
        ],
      },
    ],
  },
  scanning: { label: "Scanning", ...local, status: { mark: ">", message: "Scanning page…" } },
  empty: {
    label: "Empty",
    ...local,
    status: { mark: "–", message: "No supported technologies found" },
  },
  restricted: {
    label: "Restricted",
    domain: "extensions",
    url: "chrome://extensions/",
    status: {
      mark: "!",
      message: "Browser page restricted",
      detail: "Extensions can’t inspect internal browser pages.",
    },
  },
} satisfies Record<string, Scan>;
export type ScanState = keyof typeof scans;
export type { Scan };
