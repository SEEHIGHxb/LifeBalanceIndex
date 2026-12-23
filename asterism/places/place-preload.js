// The next place's pictures, fetched while the visitor points at it on the map (quality round 3: each place brings
// 8 to 10 MB, and the way there was a blank page). They wait in the browser's own cache; a place that cannot be
// fetched ahead simply loads when it opens.
import { REGIONS } from "./regions.js";

const asked = new Set();
const fetchImage = (href) => { new Image().src = href; };

export async function preloadPlace(id) {
  const region = REGIONS[id];
  if (!region?.world || asked.has(id)) return;
  asked.add(id);
  const url = new URL(region.world, import.meta.url);
  const { WORLD: world } = await import(url.href);
  const base = new URL(world.kit, new URL("../", url));
  const response = await fetch(new URL("kit.json", base));
  if (!response.ok) throw new Error(`The kit's notes did not load (${response.status})`);
  const kit = await response.json();
  const named = JSON.stringify(world);
  const files = Object.entries(kit.pieces).filter(([name]) => named.includes(`"${name}"`)).map(([, piece]) => piece.file);
  [...files, kit.far.file, ...[world.plate, world.groundPlate].filter(Boolean)].forEach((file) => fetchImage(new URL(file, base).href));
}
