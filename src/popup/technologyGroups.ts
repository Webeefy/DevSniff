import type { Group, Row } from "../../shared/popup/types";
import type { ServerHosting } from "@/serverHosting";
import type { DevStack } from "@/types/types";

const technologyGroups = [
  {
    label: "Frameworks",
    items: [
      ["vue", "Vue", "vuedotjs"],
      ["nuxt", "Nuxt"],
      ["react", "React"],
      ["next", "Next.js", "nextdotjs"],
      ["angular", "Angular"],
      ["angularjs", "AngularJS"],
      ["astro", "Astro"],
      ["sveltekit", "SvelteKit", "svelte"],
    ],
  },
  {
    label: "Libraries",
    items: [
      ["jquery", "jQuery"],
      ["bootstrap", "Bootstrap"],
      ["alpine", "Alpine.js", "alpinedotjs"],
      ["htmx", "htmx"],
      ["gsap", "GSAP"],
      ["litElement", "LitElement", "lit"],
      ["polymer", "Polymer", "polymerproject"],
      ["emotion", "Emotion"],
    ],
  },
  {
    label: "CMS",
    items: [
      ["wordpress", "WordPress"],
      ["joomla", "Joomla"],
      ["drupal", "Drupal"],
      ["bitrix", "1C-Bitrix"],
      ["ghost", "Ghost"],
      ["hubspot", "HubSpot CMS"],
    ],
  },
  {
    label: "E-commerce",
    items: [
      ["shopify", "Shopify"],
      ["woocommerce", "WooCommerce"],
    ],
  },
  {
    label: "Page builders",
    items: [
      ["elementor", "Elementor"],
      ["wix", "Wix"],
      ["squarespace", "Squarespace"],
      ["tilda", "Tilda", "tildapublishing"],
      ["webflow", "Webflow"],
    ],
  },
  {
    label: "Analytics",
    items: [
      ["gtm", "Google Tag Manager", "googletagmanager"],
      ["ga4", "Google Analytics 4", "googleanalytics"],
      ["metrica", "Yandex.Metrica"],
      ["metaPixel", "Meta Pixel", "meta"],
      ["clarity", "Microsoft Clarity"],
    ],
  },
] as const;

export interface VersionLookup {
  version: string | null;
  checking: boolean;
}

const serverIcons: Record<string, string> = {
  express: "express",
  php: "php",
  nginx: "nginx",
  apache: "apache",
  envoy: "envoyproxy",
  cloudflare: "cloudflare",
  vercel: "vercel",
  netlify: "netlify",
  cloudfront: "cloudfront",
};

export function groupTechnologies(
  stack: DevStack | null,
  server: ServerHosting | undefined,
  versions: Partial<Record<keyof DevStack, VersionLookup>>,
): Group[] {
  if (!stack) return [];

  const groups: Group[] = [];
  for (const { label, items } of technologyGroups) {
    const rows: Row[] = [];
    for (const [id, name, icon = id] of items) {
      const item = stack[id];
      if (!item) continue;

      const lookup = versions[id];
      const version = typeof item === "object" ? item.version : lookup?.version;
      if (item === true && lookup?.checking) {
        rows.push({ name, icon, value: "Checking version…", style: "pending" });
      } else if (version) {
        rows.push({ name, icon, value: `v${version}`, style: "exact" });
      } else {
        rows.push({ name, icon, value: null });
      }
    }
    if (rows.length) groups.push({ name: label, rows });
  }

  if (server && (server.items.length || server.ip)) {
    const rows: Row[] = server.items.map(({ id, name, source }) => ({
      name,
      icon: serverIcons[id],
      value: source,
    }));
    if (server.ip) {
      rows.push({
        name: "Connection IP",
        icon: "network",
        value: server.ip,
        title: "IP reported by the browser for the connection, which may be a proxy.",
      });
    }
    groups.push({ name: "Server & Hosting", rows });
  }
  return groups;
}
