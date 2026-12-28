import js from "@eslint/js";
import { defineConfigWithVueTs, vueTsConfigs } from "@vue/eslint-config-typescript";
import { globalIgnores } from "eslint/config";
import skipFormatting from "eslint-config-prettier/flat";
import vue from "eslint-plugin-vue";
import vueA11y from "eslint-plugin-vuejs-accessibility";
import globals from "globals";

export default defineConfigWithVueTs(
  globalIgnores(["site/.nuxt/", "site/.output/", "dist*/", "release/", ".wrangler/", ".wxt/"]),
  js.configs.recommended,
  vue.configs["flat/recommended"],
  vueTsConfigs.recommended,
  vueA11y.configs["flat/recommended"],
  {
    files: ["src/**/*.{js,ts,vue}", "site/**/*.{js,ts,vue}"],
    languageOptions: { globals: { ...globals.browser, chrome: "readonly" } },
  },
  {
    files: ["*.config.{js,mjs,ts}", "scripts/**/*.{js,mjs,ts}"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["**/*.vue"],
    rules: {
      "vue/block-order": ["error", { order: ["script", "template", "style"] }],
      "vue/component-api-style": ["error", ["script-setup"]],
      "vuejs-accessibility/label-has-for": ["error", { required: { some: ["nesting", "id"] } }],
    },
  },
  {
    files: ["site/app/pages/**/*.vue", "site/app/layouts/default.vue"],
    rules: { "vue/multi-word-component-names": "off" },
  },
  skipFormatting,
);
