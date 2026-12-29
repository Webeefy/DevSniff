export const serverTechnologies = {
  express: { name: "Express", icon: "express" },
  php: { name: "PHP", icon: "php" },
  aspnet: { name: "ASP.NET", icon: "dotnet" },
  nginx: { name: "nginx", icon: "nginx" },
  apache: { name: "Apache", icon: "apache" },
  "microsoft-iis": { name: "Microsoft IIS", icon: "microsoft" },
  litespeed: { name: "LiteSpeed", icon: "litespeed" },
  caddy: { name: "Caddy", icon: "caddy" },
  envoy: { name: "Envoy", icon: "envoyproxy" },
  cloudflare: { name: "Cloudflare", icon: "cloudflare" },
  vercel: { name: "Vercel", icon: "vercel" },
  netlify: { name: "Netlify", icon: "netlify" },
  cloudfront: { name: "Amazon CloudFront", icon: "cloudfront" },
} as const;

export type ServerTechnology = keyof typeof serverTechnologies;
