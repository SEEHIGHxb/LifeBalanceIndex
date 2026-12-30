// The welcome's nine places (AGREEMENT.md section 2, WORLD-GUIDE-V2.md): the Star Dial and the eight
// regions, each with its life area, keeper, chat id (shared/progress.js) and page (null until built).
// Where each sits on the map is measured per painting (map-paintings.js); both briefs painted them to the
// layout in previews/map-layout-guide.png.
// The order is the Tab order on the map: the Star Dial, then the app's own order of the areas.
export const PLACES = [
  { id: "star-dial", name: "The Star Dial", area: null, keeper: "Lumi", chat: "opening", page: "../place.html?place=star-dial" },
  { id: "market", name: "The Market", area: "Finance", keeper: "Lumi", chat: "finance", page: "../place.html?place=market" },
  { id: "highlands", name: "The Highlands", area: "Physical", keeper: "Kao", chat: "physical", page: "../place.html?place=highlands" },
  { id: "still-water", name: "The Still Water", area: "Mental", keeper: "Nim", chat: "mental", page: "../place.html?place=still-water" },
  { id: "commons", name: "The Commons", area: "Relationships", keeper: "Aun", chat: "relationships", page: "../place.html?place=commons" },
  { id: "workshop", name: "The Workshop", area: "Personal Goals", keeper: "Fah", chat: "personalGoals", page: "../place.html?place=workshop" },
  { id: "crossroads", name: "The Crossroads", area: "Social Contribution", keeper: "Pun", chat: "socialContribution", page: "../place.html?place=crossroads" },
  { id: "wildwood", name: "The Wildwood", area: "Environment", keeper: "Ton", chat: "environment", page: "../place.html?place=wildwood" },
  { id: "lookout", name: "The Lookout", area: "Humanity's Future", keeper: "Tawan", chat: "humanityFuture", page: "../place.html?place=lookout" }
];
// The six regions' pages (2026-11-28) stand on a stand-in until their paintings come (brief 21):
// place.html with region-page.js, reading each region's data from places/regions.js.

// A finished place's answers as a list, each to be changed on its own (upright/phone.js).
export const answersPage = (chat) => new URL(`../welcome.html?at=${chat}&screen=answers`, import.meta.url).href;
