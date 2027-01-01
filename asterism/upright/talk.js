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
    hello: ["Hello, I'm Lumi. May I get to know you first?", "สวัสดีค่ะ ชื่อลูมินะคะ ขอรู้จักคุณก่อนสักห้าข้อได้ไหมคะ"],
    heard: ["Thank you! Now I know you a little.", "ขอบคุณนะคะ ได้รู้จักกันมากขึ้นแล้ว"],
    thought: ["Eight places are waiting for you. Finish a talk there, and its star lights up here.", "มีอีกแปดที่ให้แวะค่ะ อยากไปที่ไหนก่อนก็เลือกได้เลย คุยจบแต่ละที่ ดาวจะสว่างขึ้นทีละดวง"],
    reply: ["Let's go", "ไปกันเลย"]
  },
  finance: {
    hello: ["Hello! This little stall is mine.", "ยินดีต้อนรับสู่ตลาดค่ะ แผงนี้ของลูมิเอง"],
    between: { cfpb: ["Thank you. Now, how it feels.", "ขอบคุณค่ะ ทีนี้ขอถามว่าเรื่องเงินทำให้รู้สึกยังไงบ้างนะคะ"] },
    heard: [
      ["It sounds like you have a steady hand on your money.", "ฟังดูแล้ว ช่วงนี้คุณจัดการเรื่องเงินได้ดีเลยนะคะ"],
      ["Money comes in, but it doesn't quite feel settled yet, does it?", "รายได้เข้ามาดีนะคะ แต่ดูเหมือนยังมีเรื่องเงินให้กังวลอยู่บ้าง"],
      ["You seem to know what enough looks like.", "ฟังดูแล้ว คุณรู้ว่าแค่ไหนถึงจะพอสำหรับตัวเองนะคะ"],
      ["Money may be a little tight right now. Thank you for telling me.", "ช่วงนี้เงินอาจจะตึงมือหน่อย ขอบคุณที่เล่าให้ลูมิฟังนะคะ"]
    ],
    thought: ["Money is like a lantern. What matters is where you carry it.", "เงินก็เหมือนโคมไฟค่ะ สำคัญที่ว่าเราถือไปส่องตรงไหน"]
  },
  physical: {
    pace: 0.82,
    hello: ["Morning! I'm Kao. There are no wrong answers here.", "สวัสดีครับ ผมชื่อก้าว ที่นี่ตอบตามจริงได้เลยครับ"],
    between: {
      daily: ["Thanks! Now think of one of your usual days.", "ขอบคุณครับ ทีนี้ลองนึกถึงวันปกติของคุณสักวันนะครับ"],
      activity: ["Okay, now how you move.", "โอเคครับ ต่อไปเรื่องขยับตัวบ้าง"],
      jss: ["Last bit: how you slept this past month.", "ชุดสุดท้ายแล้วครับ ขอถามเรื่องนอนในเดือนที่ผ่านมา"]
    },
    heard: [
      ["You move, and you rest. That's a nice rhythm.", "ได้ทั้งขยับตัว ได้ทั้งพัก จังหวะกำลังดีเลยครับ"],
      ["You move a lot! Your nights sound a little short, though.", "คุณขยับตัวเยอะเลยครับ แต่ดูเหมือนจะได้นอนน้อยไปหน่อย"],
      ["You give sleep its time. Moving more can come bit by bit.", "คุณให้เวลากับการนอนดีเลยครับ เรื่องขยับตัวค่อย ๆ เพิ่มก็ได้"],
      ["Sounds like your body is a bit tired lately. We'll go easy.", "ช่วงนี้ร่างกายคงเหนื่อยอยู่นะครับ ค่อย ๆ ไปด้วยกันครับ"]
    ],
    thought: ["Walk slowly, and you still get over the mountain.", "เดินช้า ๆ ก็ข้ามเขาได้เหมือนกันครับ"]
  },
  mental: {
    pace: 1.2,
    hello: ["Oh, hello. Sit down if you like. I'm Nim.", "สวัสดีค่ะ ชื่อนิ่มนะคะ นั่งพักริมสระก่อนก็ได้ค่ะ"],
    between: { who5: ["Thank you for telling me. For the next ones, think of just the past two weeks.", "ขอบคุณที่เล่าให้นิ่มฟังนะคะ ต่อไปนึกถึงแค่สองสัปดาห์ที่ผ่านมาค่ะ"] },
    heard: [
      ["It sounds fairly calm in there. I'm glad.", "ฟังดูแล้ว ช่วงนี้ใจค่อนข้างสงบนะคะ ดีใจด้วยค่ะ"],
      ["You're rowing against the current, and you still notice good things.", "ดูเหมือนมีเรื่องให้เครียดอยู่ แต่ก็ยังมีช่วงที่สบายใจนะคะ"],
      ["Maybe there has been a little less to smile about lately. Thank you for telling me.", "ช่วงนี้อาจจะยิ้มได้น้อยลงหน่อย ขอบคุณที่เล่าให้นิ่มฟังนะคะ"],
      ["You've been carrying a lot. Thank you for telling me. You don't have to carry it alone.", "ช่วงนี้คงหนักอยู่นะคะ ขอบคุณที่เล่าให้นิ่มฟัง ไม่ต้องแบกไว้คนเดียวนะคะ"]
    ],
    thought: ["If you're not ready to go yet, sit by the water with me a little longer.", "ถ้ายังไม่อยากไปไหน นั่งริมสระกับนิ่มอีกสักพักก็ได้นะคะ"]
  },
  relationships: {
    pace: 1.25, call: ["Aun", "ยายอุ่น"],
    hello: ["There you are! Come, sit by the fire.", "มาแล้วเหรอจ๊ะ มานั่งข้างเตาไฟกับยายก่อน"],
    between: {
      ucla: ["Thank you, dear. Take your time with these.", "ขอบใจจ้ะหลาน ข้อต่อไปค่อย ๆ ตอบก็ได้นะ"],
      ras: ["And now, about your partner.", "ทีนี้เรื่องคนรักของหลานบ้างนะจ๊ะ"]
    },
    heard: [
      ["You have a full table, dear, and company that feels close.", "หลานมีคนให้พึ่งให้คุยหลายคนเลย ยายฟังแล้วอุ่นใจจ้ะ"],
      ["There are many people around you, and still it gets lonely sometimes, doesn't it?", "คนรอบตัวหลานเยอะนะ แต่บางทีก็ยังเหงาอยู่ ใช่มั้ยจ๊ะ"],
      ["Not so many people, but warm ones.", "คนไม่เยอะ แต่อบอุ่นดีนะหลาน"],
      ["It's been a little quiet lately, hasn't it? There's always a seat for you here.", "ช่วงนี้คงเงียบ ๆ หน่อยนะหลาน ตรงนี้มีที่ให้นั่งเสมอจ้ะ"]
    ],
    thought: ["Come a little closer. The fire feels warmer already.", "ขยับมานั่งใกล้ ๆ ยายสิจ๊ะ ตรงนี้อุ่นดี"]
  },
  personalGoals: {
    pace: 0.88,
    hello: ["You made it up here! I'm Fah.", "มาถึงโรงช่างแล้ว! ฟ้าเองค่ะ"],
    between: {
      citacc: ["Got it. Now think of your own goals.", "โอเคค่ะ ต่อไปลองนึกถึงเป้าหมายของตัวเองนะคะ"],
      citlearn: ["Noted! Now, the things you learn.", "จดแล้วค่ะ ทีนี้เรื่องที่ได้เรียนรู้บ้าง"],
      learning: ["Nearly done. Last one!", "ใกล้เสร็จแล้วค่ะ เหลืออีกข้อเดียว!"]
    },
    heard: [
      ["You learn things, and you finish them. Want to help with my map?", "ได้เรียนรู้เรื่องใหม่ แถมทำที่ตั้งใจไว้ได้ด้วย มาช่วยฟ้าทำแผนที่มั้ยคะ"],
      ["A lot of your goals are moving along.", "เป้าหมายของคุณคืบหน้าไปหลายอย่างเลยนะคะ"],
      ["You're curious about so many things. I know that feeling!", "มีเรื่องอยากเรียนรู้หลายอย่างเลยนะคะ ฟ้าก็เป็นค่ะ"],
      ["Some ideas are still waiting their turn. There's no rush.", "ถ้ามีเรื่องที่อยากลอง เก็บไว้ค่อย ๆ ทำก็ได้นะคะ ไม่ต้องรีบ"]
    ],
    thought: ["Nobody draws the whole map on the first day.", "ไม่มีใครวาดแผนที่เสร็จตั้งแต่วันแรกหรอกค่ะ"]
  },
  socialContribution: {
    pace: 0.9,
    hello: ["Hello, hello! I'm Pun. Anyone passing can draw water at this well.", "สวัสดีค่ะ ปันเองค่ะ บ่อนี้ใครผ่านมาก็แวะตักน้ำได้เลยนะคะ"],
    between: { giving: ["Thank you! Two left. Just pick the closest answer.", "ขอบคุณค่ะ! เหลืออีกสองข้อ เลือกคำตอบที่ใกล้เคียงที่สุดได้เลย"] },
    heard: [
      ["You give, and your heart comes with it.", "คุณช่วยคนอื่นหลายแบบเลยนะคะ ปันฟังแล้วชื่นใจ"],
      ["You just keep giving, steadily.", "คุณแบ่งเงินหรือเวลาไปช่วยคนอื่นอยู่เรื่อย ๆ เลยนะคะ"],
      ["You often help the people around you. That already counts.", "คุณช่วยคนรอบตัวอยู่บ่อย ๆ เลยนะคะ แค่นี้ก็มีความหมายแล้วค่ะ"],
      ["You're on your own road just now. That's all right.", "ขอบคุณที่เล่าให้ฟังนะคะ แต่ละช่วงเราช่วยคนอื่นได้ไม่เท่ากัน ไม่เป็นไรเลยค่ะ"]
    ],
    thought: ["Sometimes just pointing the way is all a lost person needs.", "บางทีแค่บอกทาง คนที่กำลังหลงก็ไปต่อได้แล้วนะคะ"]
  },
  environment: {
    pace: 1.2,
    hello: ["...Hi. I'm Ton. I look after the wood.", "...หวัดดีครับ ผมต้น ดูแลป่านี้อยู่"],
    between: { plastics: ["Last one.", "ข้อสุดท้ายครับ"] },
    heard: [
      ["You walk lightly. I think the wood likes you.", "คุณช่วยลดขยะอยู่หลายทางเลยนะครับ ป่าคงชอบ"],
      ["You care about a lot of it. Plastic is the part that keeps turning up.", "คุณใส่ใจหลายเรื่องเลยครับ เหลือแค่พลาสติกที่ยังเจออยู่ทุกวัน"],
      ["Not much plastic. That's a good start.", "วันหนึ่งใช้พลาสติกไม่กี่ชิ้นเอง เริ่มต้นดีแล้วครับ"],
      ["You've just reached the edge of the wood. Come on in.", "เพิ่งมาถึงชายป่าเอง เข้ามาก่อนสิครับ"]
    ],
    thought: ["A little, every day. That's how a forest grows.", "ทีละนิด ทุกวัน ป่าก็โตแบบนี้แหละครับ"]
  },
  humanityFuture: {
    pace: 1.2, call: ["Tawan", "ลุงตะวัน"],
    hello: ["Welcome. I'm Tawan. You can see a long way from here.", "ยินดีต้อนรับครับ ผมตะวัน จากตรงนี้มองไปได้ไกลเลย"],
    between: {
      money: ["Now two numbers: what you earn and what you save in a month.", "ต่อไปขอถามรายได้กับเงินที่ออมในแต่ละเดือนนะครับ"],
      learning: ["And the last one, about learning.", "ข้อสุดท้ายแล้วครับ เรื่องการเรียนรู้"]
    },
    heard: [
      ["You save, and you keep learning. You're getting ready well.", "ทั้งเก็บเงินไว้ ทั้งเรียนรู้เรื่องใหม่ ๆ เตรียมตัวไว้ดีเลยครับ"],
      ["You've put something by for later. That is looking far ahead.", "คุณแบ่งเงินเก็บไว้เผื่อวันข้างหน้าแล้ว มองไกลดีนะครับ"],
      ["You keep finding time to learn new things.", "คุณยังหาเวลาเรียนรู้เรื่องใหม่ ๆ อยู่เรื่อย ๆ เลยนะครับ"],
      ["The view is only just opening. There's time.", "ภาพข้างหน้ายังไม่ชัดก็ไม่เป็นไรครับ ยังมีเวลา"]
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
