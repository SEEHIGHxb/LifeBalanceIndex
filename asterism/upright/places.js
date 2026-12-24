// The upright version's eight places (owner, 2026-12-23: "most people will play this one on the phone"). Each stands
// on the place's own painting, cut tall: at, where the tall cut is centred (share of the painting's width); foot, where
// the keeper stands (share of the cut's width and height); deep, the panel's colour (the region's own, dark enough for
// white words); key, its star. kit: its own upright scene, in pieces (pieces.js; the others are to come), and stand, where
// the keeper stands in it (share of its width and height) and how tall (per cent of its height). hook: the question that opens the place, English and Thai (| where its Thai may break).
// The first page: Lumi among the low stars (hill.js), who asks the five opening questions. page: its wide place.
export const HILL = { id: "hill", page: "star-dial", chat: "opening", name: "Lumi", keeper: "Lumi", face: "c1-lumi-dial-1", deep: "#262c63", key: "#ffd86b",
  hook: ["How is your life, really?", "จริง ๆ แล้ว|ชีวิตเป็นอย่างไรบ้าง"],
  line: ["Eight stars, one for each part of your life. Answer a few questions, and light them.", "ดาวแปดดวง|ดวงละด้านของชีวิต|ตอบคำถามสั้น ๆ|แล้วจุดให้สว่าง"] };

export const TALL = [
  { id: "market", chat: "finance", name: "The Market", area: "Finance", keeper: "Lumi", puppet: "lumi", face: "c1-lumi-1",
    kit: "market", stand: [0.36, 0.875, 41], at: 0.45, foot: [0.66, 0.8], deep: "#7a4a12", key: "#f0b93f",
    hook: ["Does this month's pay reach the end of the month?", "เงินเดือนนี้|อยู่ถึงสิ้นเดือนไหม"] },
  { id: "highlands", chat: "physical", name: "The Highlands", area: "Physical", keeper: "Kao", puppet: "physical", face: "k-physical-warm",
    kit: "highlands", stand: [0.3, 0.91, 39], at: 0.245, foot: [0.62, 0.84], deep: "#0f5a52", key: "#4fd0bd",
    hook: ["When did you last sleep really well?", "หลับเต็มอิ่ม|ครั้งล่าสุดเมื่อไรนะ"] },
  { id: "still-water", chat: "mental", name: "The Still Water", area: "Mental", keeper: "Nim", puppet: "nim", face: "k-mental-warm",
    kit: "still-water", stand: [0.73, 0.905, 42], at: 0.66, foot: [0.6, 0.8], deep: "#27477f", key: "#8fb8f2",
    hook: ["How has your mind been lately?", "ช่วงนี้|ใจเป็นอย่างไรบ้าง"] },
  { id: "commons", chat: "relationships", name: "The Commons", area: "Relationships", keeper: "Aun", puppet: "relationships", face: "k-relationships-warm",
    kit: "commons", stand: [0.66, 0.905, 39], at: 0.25, foot: [0.24, 0.88], deep: "#8e2f50", key: "#f58bab",
    hook: ["Who would you call at two in the morning?", "ถ้าตีสองต้องโทรหา|ใครสักคน จะโทรหาใคร"] },
  { id: "workshop", chat: "personalGoals", name: "The Workshop", area: "Personal Goals", keeper: "Fah", puppet: "personalGoals", face: "k-personalGoals-warm",
    kit: "workshop", stand: [0.66, 0.915, 35], at: 0.38, foot: [0.62, 0.82], deep: "#8a4310", key: "#ffa24d",
    hook: ["What have you learned this month?", "เดือนนี้|ได้เรียนรู้อะไรใหม่บ้าง"] },
  { id: "crossroads", chat: "socialContribution", name: "The Crossroads", area: "Social Contribution", keeper: "Pun", puppet: "socialContribution", face: "k-socialContribution-warm",
    kit: "crossroads", stand: [0.34, 0.9, 41], at: 0.32, foot: [0.3, 0.86], deep: "#55389a", key: "#b99cf5",
    hook: ["Who was the last person you helped?", "คนล่าสุด|ที่คุณได้ช่วย คือใคร"] },
  { id: "wildwood", chat: "environment", name: "The Wildwood", area: "Environment", keeper: "Ton", puppet: "environment", face: "k-environment-warm",
    kit: "wildwood", stand: [0.55, 0.905, 36], at: 0.335, foot: [0.7, 0.8], deep: "#17573a", key: "#62cf8f",
    hook: ["What do you leave behind in one day?", "วันหนึ่งวัน|เราทิ้งอะไรไว้บ้าง"] },
  { id: "lookout", chat: "humanityFuture", name: "The Lookout", area: "Humanity's Future", keeper: "Tawan", puppet: "humanityFuture", face: "k-humanityFuture-warm",
    kit: "lookout", stand: [0.42, 0.91, 41], at: 0.72, foot: [0.34, 0.82], deep: "#2d3483", key: "#98a2ff",
    hook: ["What should the world be like in fifty years?", "อีกห้าสิบปี|อยากให้โลกเป็นแบบไหน"] }
];
