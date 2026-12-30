// thai-words.js - where Thai may not be cut. Thai has no spaces, so the browser finds the words with a dictionary, and
// it cuts through a word the dictionary lacks: ดาวอัลแตร์ broke as "ดา / วอัลแตร์" (the owner's phone, 30 December 2026).
//
// | inside a word: the browser would cut here, and must not. / : the one place it may. A word also ends its neighbours,
// so that they are not cut wrongly either. Names from other languages are the usual case: add new ones here.
const WORDS = `
  อัล|แตร์ เว|กา เฮ|อร์|คิว|ลีส คา|โน|ปัส คา|เพล|ลา ออ|ร์|ฟิ|อัส เพ|อร์|ซิ|อุส ซิ|ริ|อุส ไค|รอน ส|ไป|กา เบญจ|กิ|ติ ลุม|พิ|นี ลู|มิ
  ส|เก็ตช์ ไอ|เดีย เปอร์|เซ็น|ไทล์ ฟรี|แลน|ซ์ สะ|มา|ริ|ตัน|ส์ ส|คี|มา เด|ไซล์ แอ|โร|บิก พาร์|ต|ไทม์ ฮาร์|มอ|นิก ฮาร์|วาร์|ด โปร|เจ|กต์ แด|ช|บอร์ด
  คาร์|ป อัล|ปา|กา คอน|ดอร์ ไถ/จอ อัป|โหลด อัป|สกิล อัป|เดต เช็ค|อิน สตรี|ค แชต
  กระ|จาย|ตัว กระ|จาย กระ|โดด อภิ|มาน ประ|คับ|ประ|คอง สำ|รอง ข้อ|มูล เฉ|ลี่|ย บรร|จุ|ภัณฑ์ คลาด|เคลื่อน เท่า|ไหร่ ที|ละ เดือน|ละ คน|ละ สาร|ทุกข์
  ทับ|ซ้อน ลิ้น|ชัก แนว|โน้ม ขี้|เกียจ ปีน|ป่าย เห|รอ เมื่อ|วาน ไม่|รู้|จัก น่าน|น้ำ ต็|อก สม|เหตุ|สม|ผล อรุณ|สวัสดิ์ หน้า|ที่
  น้อย/หรือ ตั้งตา/รอ ได้ผล/กว่า/การ จาก/ลู|มิ เรต/ราคา ไป/ยอด แล้ว/กลับ เป็น/กล่อง รายได้/ที่ โสด/กระ|จาย
`.trim().split(/\s+/);

const JOIN = "\u2060", BREAK = "\u200b";   // the word joiner and the zero-width space: neither is seen
const plain = (word) => word.replace(/[|/]/g, "");
const SET = new Map(WORDS.map((word) => [plain(word), word.replaceAll("|", JOIN).replaceAll("/", BREAK)]));
const ANY = new RegExp([...SET.keys()].sort((a, b) => b.length - a.length).join("|"), "g");
const letter = (c) => /[\u0e01-\u0e45\u0e47-\u0e4e]/.test(c ?? "");   // not the repeat sign, which stays with its word

export const keepWords = (text) => text.replace(ANY, (word, at) => (letter(text[at - 1]) ? BREAK : "") + SET.get(word) + (letter(text[at + word.length]) ? BREAK : ""));
export const keepAll = (dictionary) => Object.fromEntries(Object.entries(dictionary).map(([key, text]) => [key, keepWords(text)]));
export const bare = (text) => text.replace(/[\u2060\u200b]/g, "");
// For a canvas, which breaks no lines itself: the text as runs, a kept word whole and the rest for a dictionary to cut.
export const wordRuns = (text) => text.split(BREAK).flatMap((part) => part.split(/([\u0e00-\u0e7f]+(?:\u2060[\u0e00-\u0e7f]+)+)/)).filter(Boolean)
  .map((run) => ({ text: bare(run), whole: run.includes(JOIN) }));
