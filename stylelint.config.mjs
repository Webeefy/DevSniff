export default {
  extends: [
    "stylelint-config-standard-scss",
    "stylelint-config-standard-vue/scss",
    "stylelint-config-html/html",
  ],
  ignoreFiles: [
    "site/.nuxt/**",
    "site/.output/**",
    "site/dist/**",
    "dist*/**",
    "release/**",
    ".wrangler/**",
    ".wxt/**",
  ],
  rules: {
    // Oxfmt handles whitespace.
    "at-rule-empty-line-before": null,
    "custom-property-empty-line-before": null,
    "declaration-empty-line-before": null,
    "rule-empty-line-before": null,
    // Keep min/max queries compatible with older browsers on the public site.
    "media-feature-range-notation": "prefix",
    "value-keyword-case": [
      "lower",
      { ignoreKeywords: ["Avenir", "Consolas", "SFMono-Regular", "currentColor"] },
    ],
  },
};
