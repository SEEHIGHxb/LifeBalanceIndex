// What the keepers say on a phone, around the questions (owner, 2026-12-24: "feel like they are talking with the user
// without it interrupting the answers"). Every line is [English, Thai], one or two short sentences in the way they speak.
// hello: beside the place's first question. between: beside the first question of a later set, by the set's key.
// heard: said back once the place is done, by the character the answers draw (shared/stars/characters.js, in its order):
// only what the visitor told them, never a grade. thought: a line of their own to take along. call: what the visitor calls
// them. pace: how quickly they move (1 is Lumi's).
// The same line comes whatever is answered until the place is done: a keeper who looks pleased by some answers would
// change the next ones.
export const TALK = {
  opening: {
    hello: ["Hello, I'm Lumi. May I get to know you first?", "สวัสดีค่ะ ลูมิเองค่ะ ขอรู้จักคุณก่อนนะคะ"],
    heard: ["Thank you! Now I know you a little.", "ขอบคุณค่ะ ทีนี้ลูมิก็รู้จักคุณขึ้นมาหน่อยแล้ว"],
    thought: ["Eight places are waiting for you. Finish a talk there, and its star lights up here.", "มีแปดที่รอคุณอยู่นะคะ คุยจบที่ไหน ดาวของที่นั่นก็จะสว่างขึ้นตรงนี้"],
    reply: ["Let's go", "ไปกันเลย"]
  },
  finance: {
    hello: ["Hello! This little stall is mine.", "สวัสดีค่ะ แผงเล็ก ๆ นี้ของลูมิเองค่ะ"],
    between: { cfpb: ["Thank you. Now, how it feels.", "ขอบคุณค่ะ ทีนี้ขอถามเรื่องความรู้สึกบ้างนะคะ"] },
    heard: [
      ["It sounds like you have a steady hand on your money.", "ฟังดูเหมือนคุณถือเงินไว้ได้มั่นคงดีเลยนะคะ"],
      ["Money comes in, but it doesn't quite feel settled yet, does it?", "เงินเข้ามาดีนะคะ แต่ใจยังไม่ค่อยนิ่งกับมันเท่าไหร่ ใช่มั้ยคะ"],
      ["You seem to know what enough looks like.", "คุณดูรู้ดีเลยนะคะ ว่าแค่ไหนคือพอ"],
      ["It may be a little tight right now, and you're still building it up, bit by bit.", "ช่วงนี้อาจจะตึงมืออยู่บ้าง แต่คุณก็ค่อย ๆ สร้างมันขึ้นมานะคะ"]
    ],
    thought: ["Money is like a lantern. What matters is where you carry it.", "เงินก็เหมือนโคมไฟค่ะ สำคัญที่เราจะถือไปทางไหน"]
  },
  physical: {
    pace: 0.82,
    hello: ["Morning! I'm Kao. There are no wrong answers here.", "อรุณสวัสดิ์ครับ ผมก้าวเอง ที่นี่ไม่มีคำตอบผิดนะ"],
    between: {
      daily: ["Thanks! Now tell me about your days.", "ขอบคุณครับ ทีนี้เล่าให้ฟังหน่อย วันของคุณเป็นยังไง"],
      activity: ["Okay, now how you move.", "โอเคครับ ทีนี้มาดูเรื่องขยับตัวกัน"],
      jss: ["Last bit: your sleep. Rest is training too.", "ช่วงสุดท้ายแล้วครับ เรื่องนอน การพักก็คือการซ้อมนะ"]
    },
    heard: [
      ["You move, and you rest. That's a nice rhythm.", "ขยับก็ขยับ พักก็พัก จังหวะคุณดีเลยนะครับ"],
      ["You move a lot! Your nights sound a little short, though.", "คุณขยับเยอะเลยนะครับ แต่คืนของคุณดูจะสั้นไปหน่อย"],
      ["You rest well. That's half of training already.", "คุณพักได้ดีเลย แค่นี้ก็ครึ่งหนึ่งของการซ้อมแล้วครับ"],
      ["Sounds like your body is a bit tired lately. We'll go easy.", "ช่วงนี้ร่างกายคุณคงเหนื่อยอยู่ ค่อย ๆ ไปนะครับ"]
    ],
    thought: ["Walk slowly, and you still get over the mountain.", "เดินช้า ๆ ก็ข้ามเขาได้เหมือนกันครับ"]
  },
  mental: {
    pace: 1.2,
    hello: ["Oh, hello. Sit down if you like. I'm Nim.", "สวัสดีค่ะ นั่งก่อนก็ได้นะคะ นิ่มเองค่ะ"],
    between: { who5: ["Thank you. Whatever it is, it's okay.", "ขอบคุณนะคะ ไม่ว่าจะเป็นแบบไหน ก็ไม่เป็นไรเลย"] },
    heard: [
      ["It sounds fairly calm in there. I'm glad.", "ฟังแล้วข้างในคุณดูสงบดีนะคะ ดีใจด้วยค่ะ"],
      ["You're rowing against the current, and you still notice good things.", "คุณพายทวนน้ำอยู่ แต่ก็ยังเห็นเรื่องดี ๆ นะคะ"],
      ["Nothing too heavy, but the colours have faded a little, haven't they?", "ไม่ได้มีอะไรหนักมาก แต่สีสันจางลงไปหน่อย ใช่มั้ยคะ"],
      ["You've been carrying a lot. Thank you for telling me. You don't have to carry it alone.", "คุณแบกไว้เยอะเลยนะคะ ขอบคุณที่เล่าให้ฟัง ไม่ต้องแบกไว้คนเดียวนะ"]
    ],
    thought: ["Still water isn't empty. It's only resting.", "น้ำนิ่ง ๆ ไม่ได้ว่างเปล่านะคะ มันแค่กำลังพัก"]
  },
  relationships: {
    pace: 1.25, call: ["Aun", "ยายอุ่น"],
    hello: ["There you are! Come, sit by the fire.", "มาแล้วเหรอจ๊ะ มานั่งข้างเตาไฟกับยายก่อน"],
    between: {
      ucla: ["Thank you, dear. Take your time with these.", "ขอบใจจ้ะหลาน ข้อต่อไปค่อย ๆ ตอบก็ได้นะ"],
      ras: ["And now, about your partner.", "ทีนี้เรื่องคนรักของหลานบ้างนะจ๊ะ"]
    },
    heard: [
      ["You have a full table, dear, and company that feels close.", "โต๊ะของหลานคนเต็มเลยนะ แถมยังอุ่นใจกันด้วย"],
      ["There are many people around you, and still it gets lonely sometimes, doesn't it?", "คนรอบตัวหลานเยอะนะ แต่บางทีก็ยังเหงาอยู่ ใช่มั้ยจ๊ะ"],
      ["Not so many people, but warm ones.", "คนไม่เยอะ แต่อบอุ่นดีนะหลาน"],
      ["It's been a little quiet lately, hasn't it? There's always a seat for you here.", "ช่วงนี้คงเงียบ ๆ หน่อยนะหลาน ตรงนี้มีที่ให้นั่งเสมอจ้ะ"]
    ],
    thought: ["Come a little closer. The fire feels warmer already.", "ขยับเข้ามาอีกนิดสิ ไฟก็อุ่นขึ้นแล้วเห็นมั้ย"]
  },
  personalGoals: {
    pace: 0.88,
    hello: ["You made it up here! I'm Fah.", "ขึ้นมาถึงจนได้! ฟ้าเองค่ะ"],
    between: {
      citacc: ["Got it. Every map starts somewhere.", "โอเคค่ะ แผนที่ทุกแผ่นก็เริ่มจากจุดเดียว"],
      citlearn: ["That's on the map now.", "จดลงแผนที่แล้วค่ะ"],
      grit: ["We're nearly at the top.", "ใกล้ถึงยอดแล้วนะคะ"],
      learning: ["Last one!", "ข้อสุดท้ายแล้วค่ะ!"]
    },
    heard: [
      ["You learn things, and you finish them. Want to help with my map?", "เรียนก็เรียน ทำก็ทำจนเสร็จ มาช่วยฟ้าทำแผนที่มั้ยคะ"],
      ["When you start something, you see it through.", "คุณเริ่มอะไรแล้วก็ทำจนจบเลยนะคะ"],
      ["You're curious about so many things. I know that feeling!", "คุณสนใจอะไรเยอะเลย ฟ้าเข้าใจความรู้สึกนั้นเลยค่ะ"],
      ["Some ideas are still waiting their turn. There's no rush.", "ยังมีไอเดียรอคิวอยู่ใช่มั้ยคะ ไม่ต้องรีบนะ"]
    ],
    thought: ["Nobody draws the whole map on the first day.", "ไม่มีใครวาดแผนที่เสร็จตั้งแต่วันแรกหรอกค่ะ"]
  },
  socialContribution: {
    pace: 0.9,
    hello: ["Hello, hello! I'm Pun. At this well, we share everything.", "สวัสดีค่ะ! ปั้นเองค่ะ ที่บ่อนี้เราแบ่งกันทุกอย่างเลย"],
    between: { giving: ["Thank you! Two numbers, and we're done.", "ขอบคุณค่ะ! เหลือตัวเลขอีกสองข้อก็เสร็จแล้ว"] },
    heard: [
      ["You give, and your heart comes with it.", "คุณให้ แล้วก็ให้ด้วยใจเลยนะคะ"],
      ["You just keep giving, steadily.", "คุณให้มาเรื่อย ๆ สม่ำเสมอเลยนะคะ"],
      ["You'd like to help, I can hear it. The right moment will come.", "ใจคุณอยากช่วยอยู่แล้ว เดี๋ยวจังหวะก็มาเองค่ะ"],
      ["You're on your own road just now. That's all right.", "ตอนนี้คุณกำลังเดินทางของตัวเองอยู่ ไม่เป็นไรเลยค่ะ"]
    ],
    thought: ["Help one person, and it's as if you helped everyone.", "ช่วยหนึ่งคน ก็เหมือนได้ช่วยทุกคนนะคะ"]
  },
  environment: {
    pace: 1.2,
    hello: ["...Hi. I'm Ton. I look after the wood.", "...หวัดดีครับ ผมต้น ดูแลป่านี้อยู่"],
    between: { plastics: ["Last one.", "ข้อสุดท้ายครับ"] },
    heard: [
      ["You walk lightly. I think the wood likes you.", "คุณเดินเบาดีนะครับ ป่าคงชอบ"],
      ["You care. The city just keeps handing you plastic.", "คุณใส่ใจนะ แค่เมืองมันยื่นพลาสติกให้ไม่หยุด"],
      ["Not much plastic. That's a good start.", "พลาสติกน้อยนะครับ เริ่มต้นดีแล้ว"],
      ["You've just reached the edge of the wood. Come on in.", "เพิ่งมาถึงชายป่าเอง เข้ามาก่อนสิครับ"]
    ],
    thought: ["A little, every day. That's how a forest grows.", "ทีละนิด ทุกวัน ป่าก็โตแบบนี้แหละครับ"]
  },
  humanityFuture: {
    pace: 1.2, call: ["Tawan", "ลุงตะวัน"],
    hello: ["Welcome. I'm Tawan. You can see a long way from here.", "ยินดีต้อนรับครับ ผมตะวัน จากตรงนี้มองไปได้ไกลเลย"],
    between: {
      money: ["Now two numbers, the kind you'd tell the Market.", "ต่อไปตัวเลขสองตัวครับ แบบที่ปกติจะบอกที่ตลาด"],
      learning: ["And the last one, about learning.", "ข้อสุดท้ายแล้วครับ เรื่องการเรียนรู้"]
    },
    heard: [
      ["You look ready for any weather.", "คุณเตรียมตัวพร้อมรับทุกสภาพอากาศเลยนะครับ"],
      ["You've put something by for later. That is looking far ahead.", "คุณเก็บไว้เผื่อวันข้างหน้าแล้ว นั่นแหละครับ การมองไกล"],
      ["You travel light, and you keep on learning.", "คุณเดินทางเบา ๆ แต่ไม่หยุดเรียนรู้เลยนะครับ"],
      ["The view is only just opening. There's time.", "ภาพข้างหน้าเพิ่งเริ่มเปิดเองครับ ยังมีเวลา"]
    ],
    thought: ["Starlight set out long ago to reach us. What you do today is on its way too.", "แสงดาวออกเดินทางมานานกว่าจะถึงเรา สิ่งที่คุณทำวันนี้ก็กำลังเดินทางอยู่เหมือนกันครับ"]
  }
};

// The line that belongs beside a question, or null: hello at the place's first, or the one its set begins with.
// all: the place's questions as they are asked; q: the one asked now. A set's key is what its ids begin with.
const setOf = (q) => q.id.replace(/-\d+$/, "");
export function lineAt(chat, all, q) {
  const at = all.indexOf(q);
  if (at === 0) return TALK[chat].hello;
  return setOf(all[at - 1]) === setOf(q) ? null : TALK[chat].between?.[setOf(q)] ?? null;
}

// What the keeper says when the place is done, line by line. c: the character or null. Where the free helplines are shown
// (c.helplines) the keeper only says what they heard: no saying to go with it.
export function goodbye(chat, c) {
  const { heard, thought } = TALK[chat];
  if (!Array.isArray(heard[0])) return [heard, thought];
  return [c && heard[c.index], !c?.helplines && thought].filter(Boolean);
}
