import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Run with Node 24 and librsvg from the repository root.
for (const name of ["logo", "logo-angular", "logo-vue", "logo-react", "logo-wordpress"]) {
  const svg = readFileSync(`public/${name}.svg`, "utf8");
  const minimal = svg
    .replaceAll("#50674d", "#64625f")
    .replaceAll("#233529", "#252525")
    .replaceAll("#c9ef9c", "#f5f1e4");

  function render(source: string, file: string, size: number, padding = 0) {
    const side = String(size - 2 * padding);
    execFileSync(
      "rsvg-convert",
      [
        "--width",
        side,
        "--height",
        side,
        "--page-width",
        String(size),
        "--page-height",
        String(size),
        "--left",
        String(padding),
        "--top",
        String(padding),
        "--output",
        `public/${file}.png`,
      ],
      { input: source },
    );
  }

  for (const size of [16, 32]) {
    render(svg, `${name}-${size}`, size);
    render(minimal, `${name}-minimal-${size}`, size);
  }
  if (name === "logo") {
    render(svg, name, 48);
    render(svg, "logo-128", 128, 16);
  }
}
