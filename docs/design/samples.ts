import { serverTechnologies } from "../../shared/serverTechnologies";
import type { Group, Row, PopupScan } from "../../shared/popup/types";

const local = { domain: "localhost", url: "http://localhost:3000/" };
const studio = {
  domain: "studio.example",
  url: "https://studio.example/projects/industrial-design/speaker-series",
};
const express: Row = { name: "Express", value: "X-Powered-By", icon: "express" };
const next = { name: "Next.js", value: null, icon: "nextdotjs" };

export const versionGroups: Group[] = [
  {
    name: "Frameworks",
    rows: [
      {
        name: "Angular",
        value: "v21.0.0",
        style: "exact",
        icon: "angular",
      },
    ],
  },
  {
    name: "Libraries",
    rows: [{ name: "jQuery", value: "v3.7.1", style: "exact", icon: "jquery" }],
  },
];
function hostingGroups(ip: string): Group[] {
  return [
    {
      name: "Server & Hosting",
      rows: [
        express,
        { name: "nginx", value: "Server", icon: "nginx" },
        { name: "Connection IP", icon: "network", value: ip },
      ],
    },
  ];
}
export const serverGroups = hostingGroups("127.0.0.1");
export const fieldNotes: PopupScan = {
  domain: "fieldnotes.example",
  url: "https://fieldnotes.example/",
  groups: [...versionGroups, ...hostingGroups("192.0.2.10")],
};
export const scans = {
  results: {
    label: "Results",
    ...local,
    groups: [...versionGroups, ...serverGroups],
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
          { name: "GSAP", icon: "gsap", value: "v3.13.0", style: "exact" },
          { name: "React Router", icon: "reactrouter", value: null },
          { name: "LitElement", icon: "lit", value: "v3.3.1", style: "exact" },
          { name: "Polymer", icon: "polymerproject", value: "v3.5.0", style: "exact" },
          { name: "Emotion", value: null },
        ],
      },
      { name: "CMS", rows: [{ name: "HubSpot CMS", icon: "hubspot" }] },
      {
        name: "Analytics",
        rows: [
          { name: "Google Tag Manager", icon: "googletagmanager" },
          { name: "Google Analytics 4", icon: "googleanalytics" },
          { name: "Microsoft Clarity" },
          { name: "Fathom Analytics", icon: "fathom", value: null },
        ],
      },
      {
        name: "Server & Hosting",
        rows: [
          { ...serverTechnologies.aspnet, value: "X-Powered-By" },
          { ...serverTechnologies["microsoft-iis"], value: "Server" },
          { name: "Amazon CloudFront", value: "X-Amz-Cf-Id, X-Amz-Cf-Pop" },
          { name: "Cloudflare", icon: "cloudflare", value: "CF-Ray" },
          { name: "Connection IP", icon: "network", value: "203.0.113.10" },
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
  scanning: {
    label: "Scanning",
    ...local,
    status: { kind: "scanning", mark: ">", message: "Scanning page…" },
  },
  empty: {
    label: "Empty",
    ...local,
    status: { kind: "empty", mark: "–", message: "No supported technologies found" },
  },
  restricted: {
    label: "Restricted",
    domain: "extensions",
    url: "chrome://extensions/",
    status: {
      kind: "restricted",
      mark: "!",
      message: "Browser page restricted",
      detail: "Extensions can’t inspect internal browser pages.",
    },
  },
} satisfies Record<string, PopupScan & { label: string }>;
export type ScanState = keyof typeof scans;
