import { serverTechnologies } from "../../shared/serverTechnologies.ts";
import type { Group, Row } from "../../shared/popup/types";
import type { ServerHosting } from "@/serverHosting";
import type { DevStack } from "@/types/types";

export const technologyGroups = [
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
      ["vitepress", "VitePress"],
    ],
  },
  {
    label: "Libraries",
    items: [
      ["jquery", "jQuery"],
      ["reactrouter", "React Router"],
      ["bootstrap", "Bootstrap"],
      ["alpine", "Alpine.js", "alpinedotjs"],
      ["htmx", "htmx"],
      ["gsap", "GSAP"],
      ["litElement", "LitElement", "lit"],
      ["polymer", "Polymer", "polymerproject"],
      ["emotion", "Emotion"],
      ["wpInteractivity", "WordPress Interactivity API", "wordpress"],
    ],
  },
  {
    label: "CMS",
    items: [
      ["wordpress", "WordPress"],
      ["mediawiki", "MediaWiki"],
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
      ["gutenberg", "Gutenberg"],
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
      ["fathom", "Fathom Analytics"],
    ],
  },
] as const;

export interface VersionLookup {
  version: string | null;
  checking: boolean;
}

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
      icon: serverTechnologies[id]?.icon,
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
