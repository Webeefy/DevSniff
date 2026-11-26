import ipaddr from "ipaddr.js";

export interface Network {
  asn: string;
  holder: string | null;
}

const firefoxDataPermission: chrome.permissions.Permissions & { data_collection: string[] } = {
  data_collection: ["browsingActivity"],
};

export function requestNetworkLookupPermission(): Promise<boolean> {
  if ("browser_specific_settings" in chrome.runtime.getManifest()) {
    return chrome.permissions.request(firefoxDataPermission);
  }
  return Promise.resolve(true);
}

export function getPublicIp(ip: string | undefined): string | undefined {
  if (!ip || ip.includes("%") || !ipaddr.isValid(ip)) return;
  const address = ipaddr.process(ip);
  if (address.range() !== "unicast") return;
  // IPv6 global unicast currently occupies 2000::/3.
  if (address.kind() === "ipv6" && (address.toByteArray()[0] & 0xe0) !== 0x20) return;
  return address.toString();
}

async function readRipeStat(endpoint: "network-info" | "as-overview", resource: string, signal: AbortSignal) {
  const url = new URL(`https://stat.ripe.net/data/${endpoint}/data.json`);
  url.searchParams.set("resource", resource);
  url.searchParams.set("sourceapp", "devsniff");

  const response = await fetch(url, { signal, credentials: "omit", referrerPolicy: "no-referrer", redirect: "error" });
  if (!response.ok) throw new Error("RIPEstat request failed");
  const result: { status?: string; data?: Record<string, unknown> } | null = await response.json();
  if (result?.status !== "ok" || !result.data) throw new Error("Invalid RIPEstat response");
  return result.data;
}

export async function lookupNetwork(ip: string, signal: AbortSignal): Promise<Network[]> {
  const { asns } = await readRipeStat("network-info", ip, signal);
  if (!Array.isArray(asns)) throw new Error("Missing RIPEstat network data");

  const numbers = new Set(asns.map(String).filter((value) => /^[1-9]\d{0,9}$/.test(value)));
  const networks: Network[] = [];
  for (const number of numbers) {
    const asn = `AS${number}`;
    const { holder } = await readRipeStat("as-overview", asn, signal);
    networks.push({ asn, holder: typeof holder === "string" ? holder.trim() || null : null });
  }
  return networks;
}
