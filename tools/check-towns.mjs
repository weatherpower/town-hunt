// Checks that every town and railroad spot in play.html has Google Street View.
// Usage: node tools/check-towns.mjs [packKey]      (Node 18+)
//
// Towns: it runs the same lookup the game does (a few random spots around each town, official Google imagery only)
// and checks that the address Google returns is in that town.
// Railroad spots: it checks there is a panorama within 120 m of the spot (the game falls back to 400 m) and shows
// the address, so you can see it landed in the right town.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const html = readFileSync(fileURLToPath(new URL("../play.html", import.meta.url)), "utf8");
function table(name) {
  const start = html.indexOf(`const ${name} = `);
  const end = html.indexOf("\n};", start);
  if (start < 0 || end < 0) throw new Error(`Couldn't find the ${name} table in play.html`);
  return new Function(html.slice(start, end + 3) + `\nreturn ${name};`)();
}
const PACKS = table("PACKS"), RAIL_PACKS = table("RAIL_PACKS");

const SV_SEARCH = "https://maps.googleapis.com/$rpc/google.internal.maps.mapsjs.v1.MapsJsInternalService/SingleImageSearch";
async function searchPano(lat, lng, radius) {
  const body = [["apiv3"], [[null, null, lat, lng], radius], [null, ["en", "US"], null, null, null, null, null, null, [2], null, [[[2, true, 2]]]], [[1, 2, 3, 4, 8, 6]]];
  const res = await fetch(SV_SEARCH, { method: "POST", headers: { "content-type": "application/json+protobuf", "x-user-agent": "grpc-web-javascript/0.1" }, body: JSON.stringify(body) });
  const d = await res.json();
  try { const loc = d[1][5][0][1]; return { lat: loc[0][2], lng: loc[0][3], address: (d[1][3][2] || []).map((a) => a[0]) }; } catch { return null; }
}
const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/\bmount\b/g, "mt").replace(/\bsaint\b/g, "st").replace(/[^a-z0-9]+/g, " ").trim();
const offset = (lat, lng, m) => {
  const a = Math.random() * 2 * Math.PI, r = Math.sqrt(Math.random()) * m;
  return [lat + (r * Math.cos(a)) / 111320, lng + (r * Math.sin(a)) / (111320 * Math.cos((lat * Math.PI) / 180))];
};
const meters = (a, b) => {
  const R = 6371000, r = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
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
      const p = await searchPano(la, ln, i ? 350 : 800);
      if (!p) continue;
      sample = p.address.join(", ");
      const hay = " " + norm(p.address.join(" ")) + " ";
      if ([name, ...aliases].some((n) => hay.includes(" " + norm(n) + " "))) hits++;
    }
    const ok = hits >= 2;
    if (!ok) problems++;
    console.log(`  ${ok ? "ok  " : "FAIL"} ${hits}/4  ${name}, ${region}${sample ? "   e.g. " + sample : "   (no Street View found)"}`);
  }
}
for (const [key, pack] of Object.entries(RAIL_PACKS)) {
  if (only && key !== only) continue;
  console.log(`\n${pack.title} (${key})`);
  for (const [rr, name, region, lat, lng] of pack.spots) {
    const p = (await searchPano(lat, lng, 120)) || (await searchPano(lat, lng, 400));
    const ok = !!p;
    if (!ok) problems++;
    const dist = p ? `${Math.round(meters({ lat, lng }, p))} m away` : "no Street View within 400 m";
    console.log(`  ${ok ? "ok  " : "FAIL"} ${rr.padEnd(5)} ${`${name}, ${region}`.padEnd(24)} ${dist}${p ? "   " + p.address.join(", ") : ""}`);
  }
}
console.log(problems ? `\n${problems} place(s) need a look: fix the coordinates, or for towns add an alias (the 5th value) that matches Google's address.` : "\nAll good.");
process.exitCode = problems ? 1 : 0;
