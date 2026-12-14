// Node 24. The offline viewer embeds the exact same pure engine as the Atlas component.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stripTypeScriptTypes } from "node:module";
import { createHash } from "node:crypto";
import {
  buildWorld,
  derive,
  discovery,
  editions,
  genome,
  renderPlate,
} from "../src/world-genome.ts";
const dir = process.argv[2];
if (!dir) throw Error("Provide an output directory");
mkdirSync(dir, { recursive: true });
const w = buildWorld(),
  hashes = {};
function save(name, data) {
  writeFileSync(join(dir, name), data);
  hashes[name] = createHash("sha256").update(data).digest("hex");
}
const code = readFileSync(
  new URL("../src/world-genome.ts", import.meta.url),
  "utf8",
);
const metadata = {
  ...genome,
  revision: w.revision,
  author: "Codex",
  review: "staging / pending",
  derived: derive(),
  landKm2: w.landKm2,
  oceanKm2: w.oceanKm2,
  cellKm2: w.cellKm2,
  places: w.places,
  sourceSHA256: createHash("sha256").update(code).digest("hex"),
  layout:
    "South to north, west to east. Equal increments of sin(latitude) and longitude. Height in m. Masks use 1 for charted land and 0 otherwise.",
};
save("world.json", JSON.stringify(metadata, null, 2));
save("height-metres.json", JSON.stringify(Array.from(w.metres)));
for (const observer of ["verithal", "ivo"])
  for (const era of ["hush", "recovery"]) {
    const mask = discovery(w, observer, era);
    save(
      observer + "-" + era + ".u8",
      Uint8Array.from(w.rank, (_, i) => Number(mask.visible(i))),
    );
  }
for (const edition of editions)
  save(edition.replace(" ", "-") + ".svg", renderPlate(w, { edition }));
save(
  "Equirectangular.svg",
  renderPlate(w, { edition: "Planetary", flat: true }),
);
save(
  "Atlas.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cosmographia · Arcanea · Codex 0.2</title>
<style>body{background:#09121d;color:#eef4ed;font:16px Geist,"Segoe UI",sans-serif;max-width:1200px;margin:auto;padding:16px}nav,label{display:flex;align-items:center;gap:12px;flex-wrap:wrap}select,button{background:#112838;color:inherit;font:inherit;padding:9px;border:1px solid #718a91;border-radius:4px}input{accent-color:#58ded9}main{overflow:auto}svg{display:block;width:100%;height:auto;min-width:780px}footer{color:#a3bfca}</style>
<nav aria-label="Atlas controls"><label>Edition<select id="edition">${editions.map((e) => "<option>" + e + "</option>").join("")}</select></label>
<label>Perspective<select id="observer"><option value="author">Author</option><option value="verithal">Verithal</option><option value="ivo">Ivo Solvane</option></select></label>
<label>Era<select id="era"><option value="recovery">Recovery</option><option value="hush">Hush</option></select></label>
<label>World sheet<input id="flat" type="checkbox"></label>
<label>Longitude<input id="longitude" type="range" min="-180" max="180" step="5" value="0"></label>
<label>Latitude<input id="latitude" type="range" min="-90" max="90" step="5" value="0"></label>
<button id="download">Save plate</button></nav>
<main id="plate" tabindex="0"></main>
<footer>Arcanea · Codex · 14 December 2026 · Editorial review pending. Evidence and model parameters in world.json.</footer>
<script type="module">
${stripTypeScriptTypes(code)}
const el=id=>document.getElementById(id)
const world=buildWorld()
el('edition').value='Planetary'
function draw(){
 const edition=el('edition').value, globe=['Living Worlds','Planetary'].includes(edition)
 el('longitude').disabled=el('flat').disabled=!globe
 el('latitude').disabled=!globe||el('flat').checked
 el('era').disabled=el('observer').disabled=edition==='Cosmic'
 el('plate').innerHTML=renderPlate(world,{edition,observer:el('observer').value,era:el('era').value,flat:el('flat').checked,longitude:+el('longitude').value,latitude:+el('latitude').value})
}
el('edition').oninput=()=>{el('observer').value=el('edition').value==='Living Worlds'?'verithal':'author'}
document.querySelector('nav').oninput=draw
el('download').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([el('plate').innerHTML],{type:'image/svg+xml'}))
 link.download=el('edition').value+'.svg';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
draw()
</script></html>`,
);
save("checksums.json", JSON.stringify(hashes, null, 2));
console.log(w.revision, Object.keys(hashes).length - 1, "outputs");
