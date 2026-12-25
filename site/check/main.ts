import type { CheckResult } from "./types";

const form = document.querySelector<HTMLFormElement>(".checker-form")!;
const input = document.querySelector<HTMLInputElement>("#website-url")!;
const button = form.querySelector<HTMLButtonElement>("button")!;
const status = document.querySelector<HTMLElement>("#checker-status")!;
const results = document.querySelector<HTMLElement>(".checker-results")!;
const scannedUrl = document.querySelector<HTMLElement>(".checker-url")!;
const matches = document.querySelector<HTMLUListElement>(".checker-matches")!;

function websiteUrl(value: string): URL | undefined {
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`);
    if (/^https?:$/.test(url.protocol) && !url.username && !url.password) {
      url.hash = "";
      return url;
    }
  } catch {
    // Invalid input is handled by the form.
  }
}

input.addEventListener("input", () => input.setCustomValidity(""));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (button.disabled) return;

  const url = websiteUrl(input.value.trim());
  if (!url) {
    input.setCustomValidity("Enter a website URL such as example.com.");
    input.reportValidity();
    return;
  }

  button.disabled = true;
  status.textContent = "Checking website…";
  results.hidden = true;
  matches.replaceChildren();

  try {
    const response = await fetch("/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: url.href }),
      signal: AbortSignal.timeout(10_000),
    });
    const data: CheckResult = await response.json();
    if ("error" in data) {
      status.textContent = data.error;
      return;
    }
    if (!response.ok) throw new Error("Check failed");

    const count = data.technologies.length;
    status.textContent = count
      ? `Found ${count} ${count === 1 ? "technology" : "technologies"}.`
      : "No supported technologies found in the HTML or headers.";
    scannedUrl.textContent = data.url;
    for (const { name, version, source } of data.technologies) {
      const row = document.createElement("li");
      const title = document.createElement("strong");
      const evidence = document.createElement("span");
      title.textContent = version ? `${name} ${version}` : name;
      evidence.textContent = source;
      row.append(title, evidence);
      matches.append(row);
    }
    results.hidden = false;
  } catch (error) {
    status.textContent = error instanceof DOMException && error.name === "TimeoutError"
      ? "The check timed out. Try again."
      : "The checker could not complete the request. Try again.";
  } finally {
    button.disabled = false;
  }
});

button.disabled = false;
