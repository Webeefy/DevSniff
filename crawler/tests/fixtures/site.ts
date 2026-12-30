import type { Reader } from "../../src/network.ts";
export const fixtureOrigin = "http://fixture.test";
export const readFixture: Reader = async (url) => {
  if (url.origin !== fixtureOrigin) throw new Error("Offline fixture");
  const headers: Record<string, string> = { "content-type": "text/html" };
  let body = "";
  let status = 200;
  if (url.pathname === "/robots.txt") body = "User-agent: *\nDisallow: /private";
  else if (url.pathname === "/") {
    status = 302;
    headers.location = "/app?secret=redacted";
    headers.server = "nginx";
  } else if (url.pathname === "/app") {
    headers.server = "Caddy";
    body = `<meta name="generator" content="WordPress 6.9"><div id="app"></div>
 <script>setTimeout(()=>{const el=document.querySelector("#app");el.__vue_app__={_container:el,version:"3.5.13"}},500)</script>`;
  } else if (url.pathname === "/blocked") status = 403;
  else if (url.pathname === "/bounce") {
    status = 302;
    headers.location = "/private";
  } else if (url.pathname === "/partial")
    body = '<script src="/private/script.js"></script><p>Home</p>';
  else if (url.pathname === "/login") body = "<input type=password>";
  else if (url.pathname === "/empty") body = "<p>WordPress Vue React</p>";
  else throw new Error("Unexpected request");
  return { headers, status, body: Buffer.from(body) };
};
