// Checks that every town in play.html has Google Street View on its streets.
// Usage: node tools/check-towns.mjs [packKey]      (Node 18+)
//
// It runs the same lookup the game does: a few random spots around each town, keeping only official
// Google imagery, and checks that the address Google returns is in that town.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const html = readFileSync(fileURLToPath(new URL("../play.html", import.meta.url)), "utf8");
const start = html.indexOf("const PACKS = ");
const end = html.indexOf("\n};", start);
if (start < 0 || end < 0) throw new Error("Couldn't find the PACKS table in play.html");
const PACKS = new Function(html.slice(start, end + 3) + "\nreturn PACKS;")();

const SV_SEARCH = "https://maps.googleapis.com/$rpc/google.internal.maps.mapsjs.v1.MapsJsInternalService/SingleImageSearch";
async function searchPano(lat, lng, radius) {
  const body = [["apiv3"], [[null, null, lat, lng], radius], [null, ["en", "US"], null, null, null, null, null, null, [2], null, [[[2, true, 2]]]], [[1, 2, 3, 4, 8, 6]]];
  const res = await fetch(SV_SEARCH, { method: "POST", headers: { "content-type": "application/json+protobuf", "x-user-agent": "grpc-web-javascript/0.1" }, body: JSON.stringify(body) });
  const d = await res.json();
  try { return (d[1][3][2] || []).map((a) => a[0]); } catch { return null; }
}
const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/\bmount\b/g, "mt").replace(/\bsaint\b/g, "st").replace(/[^a-z0-9]+/g, " ").trim();
const offset = (lat, lng, m) => {
  const a = Math.random() * 2 * Math.PI, r = Math.sqrt(Math.random()) * m;
  return [lat + (r * Math.cos(a)) / 111320, lng + (r * Math.sin(a)) / (111320 * Math.cos((lat * Math.PI) / 180))];
};

const only = process.argv[2];
let problems = 0;
for (const [key, pack] of Object.entries(PACKS)) {
  if (only && key !== only) continue;
  console.log(`\n${pack.title} (${key})`);
  for (const [name, region, lat, lng, aliases = []] of pack.towns) {
    let hits = 0, sample = "";
    for (let i = 0; i < 4; i++) {
      const [la, ln] = i ? offset(lat, lng, pack.spread) : [lat, lng];
      const addr = await searchPano(la, ln, i ? 350 : 800);
      if (!addr) continue;
      sample = addr.join(", ");
      const hay = " " + norm(addr.join(" ")) + " ";
      if ([name, ...aliases].some((n) => hay.includes(" " + norm(n) + " "))) hits++;
    }
    const ok = hits >= 2;
    if (!ok) problems++;
    console.log(`  ${ok ? "ok  " : "FAIL"} ${hits}/4  ${name}, ${region}${sample ? "   e.g. " + sample : "   (no Street View found)"}`);
  }
}
console.log(problems ? `\n${problems} town(s) need a look: fix the coordinates or add an alias (the 5th value) that matches Google's address.` : "\nAll towns look good.");
process.exitCode = problems ? 1 : 0;
