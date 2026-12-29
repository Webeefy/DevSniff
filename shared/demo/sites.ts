import angular from "../../public/logo-angular.svg?url";
import react from "../../public/logo-react.svg?url";
import vue from "../../public/logo-vue.svg?url";
import wordpress from "../../public/logo-wordpress.svg?url";
import type { PopupScan } from "../popup/types";
import { forma } from "./forma";

export const defaultSite = { title: "Forma", mark: "F", logo: react, scan: forma };

export const sites = [
  defaultSite,
  {
    title: "Objects",
    mark: "O",
    logo: vue,
    scan: {
      domain: "objects.example",
      url: "https://objects.example/shop/loop",
      groups: [
        {
          name: "Frameworks",
          rows: [
            { name: "Vue", icon: "vuedotjs", value: "v3.5.13", style: "exact" },
            { name: "Nuxt", icon: "nuxt", value: "v3.16.2", style: "exact" },
          ],
        },
        { name: "E-commerce", rows: [{ name: "Shopify", icon: "shopify", value: null }] },
        {
          name: "Server & Hosting",
          rows: [
            { name: "Vercel", icon: "vercel", value: "X-Vercel-Id" },
            { name: "Connection IP", icon: "network", value: "192.0.2.2" },
          ],
        },
      ],
    },
  },
  {
    title: "Journal",
    mark: "J",
    logo: wordpress,
    scan: {
      domain: "journal.example",
      url: "https://journal.example/travel/the-quiet-coast/",
      groups: [
        {
          name: "Libraries",
          rows: [{ name: "jQuery", icon: "jquery", value: "v3.7.1", style: "exact" }],
        },
        {
          name: "CMS",
          rows: [{ name: "WordPress", icon: "wordpress", value: "v6.8.1", style: "exact" }],
        },
        {
          name: "Server & Hosting",
          rows: [
            { name: "PHP", icon: "php", value: "X-Powered-By" },
            { name: "Apache", icon: "apache", value: "Server" },
            { name: "Connection IP", icon: "network", value: "192.0.2.3" },
          ],
        },
      ],
    },
  },
  {
    title: "Metric",
    mark: "▟",
    logo: angular,
    scan: {
      domain: "metric.example",
      url: "https://metric.example/overview",
      groups: [
        {
          name: "Frameworks",
          rows: [{ name: "Angular", icon: "angular", value: "v19.2.4", style: "exact" }],
        },
        {
          name: "Libraries",
          rows: [{ name: "Bootstrap", icon: "bootstrap", value: "v5.3.3", style: "exact" }],
        },
        {
          name: "Server & Hosting",
          rows: [
            { name: "nginx", icon: "nginx", value: "Server" },
            { name: "Connection IP", icon: "network", value: "192.0.2.4" },
          ],
        },
      ],
    },
  },
] satisfies { title: string; mark: string; logo: string; scan: PopupScan }[];
