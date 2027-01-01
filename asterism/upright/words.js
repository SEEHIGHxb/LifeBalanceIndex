// The upright version's own words, English to Thai; the rest are the places' and the app's (words/th.js).
// | in a pair or a Thai line: where Thai may break.
import { bare, keepWords } from "../shared/thai-words.js";

// The Thai of the places and the app, asked for only by a page in Thai.
let TH = {};
export const loadWords = async (lang) => { if (lang === "th") ({ TH } = await import("../words/th.js")); };

const WORDS = {
  "Start here": "เริ่มที่นี่", "Carry on": "ทำต่อ", "Swipe up for more": "ปัดขึ้น ดูที่อื่น", "No account needed": "ไม่ต้องมีบัญชี",
  "See all eight": "ดูทั้งแปดที่", "Next": "ถัดไป", "Back": "ย้อนกลับ", "Next: {name}": "ไปต่อที่ {name}",
  "Where first?": "ไปที่ไหนก่อนดี", "Eight places": "แปดสถานที่", "Your eight stars": "ดาวทั้งแปดดวงของคุณ", "See your eight stars": "ดูดาวทั้งแปดดวง",
  "Pause motion": "หยุดภาพเคลื่อนไหว", "Play motion": "เล่นภาพเคลื่อนไหว", "Last: five about you": "อีกห้าข้อ เกี่ยวกับตัวคุณ",
  "Eight parts of your life": "แปดด้านของชีวิตคุณ", "{n} of 8 stars": "ดาว {n} จาก 8 ดวง", "{name} is lit": "ดาวแห่ง{name}|สว่างแล้ว",
  "Change my answers": "แก้คำตอบ", "Your answers": "คำตอบของคุณ", "Tap one to change it.": "แตะข้อที่อยากแก้ แก้ทีละข้อได้เลย", "Save": "บันทึก", "Done": "เสร็จแล้ว",
  "These were answered again later, so they stay as they are.": "มีการตอบใหม่ทีหลังแล้ว ข้อเหล่านี้จึงแก้ไม่ได้", "That change could not be saved. Please try again.": "บันทึกไม่สำเร็จ ลองใหม่อีกครั้งนะ", "Thank you, {name}": "ขอบคุณนะ {name}",
  "You end up with a card like this": "ตอบครบ|ได้การ์ดกลุ่มดาวแบบนี้", "A sample card": "การ์ดตัวอย่าง", "First question": "เริ่มข้อแรก",
  "A sample card: a constellation, its name and two strongest areas": "การ์ดตัวอย่าง มีกลุ่มดาว ชื่อ และสองด้านที่เด่นที่สุด",
  "Answer one place at a time. Take a break and pick it up again.": "ตอบทีละที่ พักได้ กลับมาทำต่อจากข้อเดิม",
  "About 80 short questions in nine places": "คำถามสั้น ๆ ราว 80 ข้อ ในเก้าสถานที่",
  "Your answers stay on this device. No account needed.": "คำตอบเก็บไว้ในเครื่องนี้ ไม่ต้องมีบัญชี",
  "about {n} h": "ประมาณ {n} ชม.", "about {amount} baht": "ประมาณ {amount} บาท", "about {n} h a month": "ประมาณเดือนละ {n} ชม.",
  "Tap to light your star": "แตะเพื่อจุดดาวของคุณ", "Choose your first place": "เลือกที่แรกที่อยากไป"
};
export const ENDING = { hook: ["Look up. All eight stars are lit.", "มองขึ้นไปสิ|ดาวสว่างครบ|ทั้งแปดดวงแล้ว"],
  line: ["This is your life right now. Come back whenever it changes.", "นี่คือชีวิตช่วงนี้ของคุณ|อยากดูอีกเมื่อไหร่|ก็แวะมาได้เสมอ"] };

// lang(): the page's language now. who: the keeper who says it (some lines are kept under their name).
export const translator = (lang) => (s, vars = {}, who = "") => (lang() === "th" ? keepWords(WORDS[s] ?? TH[`${who}|${s}`] ?? TH[s] ?? s) : s).replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
export const phrases = (s) => s.split("|").map((part) => `<span class="phrase">${part}</span>`).join(" ");
// A sentence. Thai: a short phrase stays in one piece (a browser may split a word) and a number stays with its words; a
// long phrase breaks as the browser does, but never inside ตัวคุณ.
const SHORT = 24;
export const sentence = (s, lang) => (lang !== "th" ? s : s.replace(/ (?=[\dๆ])|(?<=\d) /g, "\u00a0").replaceAll("ตัวคุณ", "ตัว\u2060คุณ").split(" ")
  .map((part) => (bare(part).length <= SHORT ? `<span class="phrase">${part}</span>` : part)).join(" "));
