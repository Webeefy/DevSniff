import type { ServerHosting } from "@/serverHosting";
import type { DevStack } from "@/types/types";

const technologyGroups = [
  {
    label: "Frameworks",
    items: [
      ["vue", "Vue"],
      ["nuxt", "Nuxt"],
      ["react", "React"],
      ["next", "Next.js"],
      ["angular", "Angular"],
      ["angularjs", "AngularJS"],
      ["astro", "Astro"],
      ["sveltekit", "SvelteKit"],
    ],
  },
  {
    label: "Libraries",
    items: [
      ["jquery", "jQuery"],
      ["bootstrap", "Bootstrap"],
      ["alpine", "Alpine.js"],
      ["htmx", "htmx"],
      ["gsap", "GSAP"],
      ["litElement", "LitElement"],
      ["polymer", "Polymer"],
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
      ["tilda", "Tilda"],
      ["webflow", "Webflow"],
    ],
  },
  {
    label: "Analytics",
    items: [
      ["gtm", "Google Tag Manager"],
      ["ga4", "Google Analytics 4"],
      ["metrica", "Yandex.Metrica"],
      ["metaPixel", "Meta Pixel"],
      ["clarity", "Microsoft Clarity"],
    ],
  },
] as const;

export interface VersionLookup {
  version: string | null;
  checking: boolean;
}

interface TechnologyItem {
  id: string;
  name: string;
  version?: string | null;
  checkingVersion?: boolean;
  source?: string;
}

interface TechnologyGroup {
  label: string;
  items: TechnologyItem[];
  remoteIp?: string;
}

export function groupTechnologies(
  stack: DevStack | null,
  server: ServerHosting | undefined,
  versions: Partial<Record<keyof DevStack, VersionLookup>>,
): TechnologyGroup[] {
  if (!stack) return [];

  const groups: TechnologyGroup[] = technologyGroups
    .map(({ label, items }) => ({
      label,
      items: items.flatMap(([id, name]) => {
        const item = stack[id];
        if (!item) return [];

        const lookup = versions[id];
        return [
          {
            id,
            name,
            version: typeof item === "object" ? item.version : lookup?.version,
            checkingVersion: item === true && lookup?.checking,
          },
        ];
      }),
    }))
    .filter(({ items }) => items.length > 0);
  if (server && (server.items.length || server.ip)) {
    groups.push({ label: "Server & Hosting", items: server.items, remoteIp: server.ip });
  }
  return groups;
}
