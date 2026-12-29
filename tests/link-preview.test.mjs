// What a chat app or a social page shows for a link to Asterism. People land on asterism/welcome.html and copy that
// address, so both pages have to say the same.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const tags = (page) => [...read(page).toString().matchAll(/<meta (?:property|name)="((?:og|twitter):[^"]+)" content="([^"]*)"/g)].map(([, name, content]) => `${name}=${content}`);

// Width and height as the JPEG's own frame header gives them.
function jpegSize(bytes) {
  for (let i = 2; i < bytes.length;) {
    const marker = bytes[i + 1];
    if (marker >= 0xc0 && marker <= 0xc2) return [bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5)];
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  return null;
}

test("the app and its first page describe the same link", () => {
  assert.ok(tags("index.html").length >= 9);
  assert.deepEqual(tags("asterism/welcome.html"), tags("index.html"));
});

test("the picture a link shows is in the app, at the size the page says", () => {
  const said = Object.fromEntries(tags("index.html").map(tag => tag.split(/=(.*)/s)));
  const [wide, high] = jpegSize(read(new URL(said["og:image"]).pathname.slice(1)));
  assert.deepEqual([wide, high], [Number(said["og:image:width"]), Number(said["og:image:height"])]);
});
