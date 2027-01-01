# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Two version numbers, on purpose

- **`APP_VERSION`** (`version.js`, currently `205`) is a monotonic **cache-bust
  counter**, not semver. It appears in the `?v=N` query on every versioned
  asset and in the service worker's `CACHE_NAME`. Bump it on *any* release that
  changes a shipped file. `tests/consistency.test.mjs` fails CI if the sites
  disagree.
- **`package.json` `version`** is semver for the project as a whole. The
  package is `private` and never published, so this is documentation only.

They are deliberately independent: a one-character CSS fix needs a cache bust
but not a minor version.

## [Unreleased]

## [2.125.0] - 2027-01-01 · v205

### Added
- Before the first question: a sample card, and a note that places can be answered one at a time.
- A device set to Thai starts in Thai.

### Changed
- Plainer Thai and English in the notes, keepers' lines, results, methodology, privacy and backup texts.
- A comparison names what it compares and with whom. Social contribution is no longer ranked.
- Health checks follow the person's age, and a BMI under 18.5 no longer counts as meeting the range.
- Income reaches full marks at the 35% tax band, 5,000,000 THB a year.
- The four grit questions, never scored, are only in the longer section.

### Fixed
- The same answers always give the same score, and BMI bands have no gaps.
- Erase also clears unfinished answers and chats.

## [2.124.1] - 2026-12-30 · v204

### Fixed
- Thai names and long words stay whole at the end of a line, on every page and on the share card.

## [2.124.0] - 2026-12-30 · v203

### Added
- One answer can be changed on its own, during the journey or after it, from a list of a place's answers. Only the scores that use it move.

### Changed
- Overview opens on your constellation, with its name and a share button on the first screen. Your star and the Balance Index are one row below it, and the star's shape is chosen on its own page.
- "This week" is now "Small steps" (ทำทีละนิด).
- Questions that share the same choices keep them in one order. The first question of the set puts its best answer on top. Scores do not change.
- Relatives and friends are highlighted in their questions, and every number question says its period.
- The eight stars at the end are no longer joined by lines.

### Removed
- Slow breathing is put away until it is redesigned. What was saved is kept.

### Fixed
- On a laptop, six answers no longer cover what the guide says.
- On a computer, the paintings on the first page move again.

## [2.123.0] - 2026-12-30 · v202

### Changed
- Five guides use the things around them in new drawings. Pun feeds the donkey and looks into the well, Fah hammers on the anvil, Lumi dips a hand in the fountain, and Aun leaves a cup on the table.

### Fixed
- The donkey at the Crossroads has four legs.
- Ton, Kao, Aun, Nim and Lumi stand where their hands meet what they use, and the lemon Lumi weighs stays in the pan.
- An animal or a guide no longer looks squashed for a moment while its next picture loads.
- On phones narrower than 381 px, the questionnaire no longer runs past the right edge of the screen.

## [2.122.0] - 2026-12-30 · v201

### Added
- A link to Asterism now shows a picture in chat apps and on social pages: a constellation over the Mirror Lake, with Lumi on the jetty.

### Changed
- The card you share is your own constellation over the lake, in one design. A ticket under it tells the constellation's story and how your sky is lit, and below its tear line stand your two strongest areas with their characters, each with its own star pattern. The question "Which constellation are you?" stands on the water under the ticket, and Thai headings are set in Mitr. It took the place of the light and dark cards with three shapes and scores or characters. It carries no score, name or date, and is offered once all eight regions have a character. A character whose line names a weakness has a kinder one on the card.
- Survey figures brought up to date: the average wage (Labour Force Survey, third quarter of 2026: 15,947 baht a month), BMI of 25 or more (National Health Examination Survey 7, 2024-25: 45.0%), physical activity (2023 surveillance, adults: 70% meet the guideline; NHES 7 says 57%, and the page says so), and loneliness in England (Community and Engagement Survey 2025/26).
- Pun at the Crossroads has a new look: an apron, a tied-up ponytail and a basket of bread to share, in every pose and in the chat.
- On your star's page, the light and dark choice is called Background.

### Fixed
- The extra frame round some of the places' pictures is gone.
- Every keeper faces right, as Lumi does. Pun's Thai name is ปัน.

### Removed
- `story-card.js`, the earlier share card's drawing.

## [2.121.0] - 2026-12-29 · v200

### Added
- The long table, a fourth mini app on This week: Aun sets one bowl for each person you spent time with. It keeps only who they are to you (family, friend, work or school, someone else), never a name, and no score reads it. Closing the week asks whether the bowls are right.
- The 1,000-baht roll in the savings jar has its own painting.

### Fixed
- The swing in the Commons is whole: a strip of its seat stayed still while it moved.
- The mini apps' measures are kept for use offline with their code.

## [2.120.0] - 2026-12-28 · v199

### Added
- The menu names the aspect beside each place, and an import offers a backup of your data first.
- Each aspect page has one "Where to start", said by the place's keeper, and its trend is a line of up to eight weeks.

### Changed
- Methodology folds each aspect, and In-depth is a list that opens one section at a time: both pages are far shorter.
- In the week's days, today is the filled one. "Change goal" and "Remove" say what they do. Some pages open with a shorter scene on phones.

### Removed
- The grade letter on aspect pages, "Your effort so far", and the version history inside Methodology and the ranking notes.

### Fixed
- The ring's hint no longer covers "Your constellation", the phone bar has no gap, and the footer no longer jumps while a page loads.

## [2.119.0] - 2026-12-26 · v198

### Added
- All 28 figures of the night sky are painted: animals, people and things in pale starlight, each behind its own eight stars. A painting loads when its figure first comes into view, so the page opens as fast as before.

### Changed
- The stars of a figure stand on the parts of its painting they belong to: a horn, a paw, the tip of a wing. Your own figure keeps its name, its colours and its order of stars.

## [2.118.0] - 2026-12-26 · v197

### Added
- "This week": one page in place of Goals and the Weekly Review. Three mini apps live in their places: six slow breaths with Nim, a walk with Kao, a savings jar with Lumi. What you do there is counted for you, and each lights its star when its goal is reached.
- The night sky: the 28 figures a constellation can be, with yours lit in your own eight colours, each star as large as its score. Drag to look around, touch a figure to bring it near, or use the arrows. It opens from your constellation on Overview and from the menu. Nobody else's data is in it.
- Closing the week says your numbers instead of asking for them. You say yes or put them right, then keep each goal, or make it easier or a bit harder.

### Changed
- A new opening: Lumi waits on a jetty at the Mirror Lake, in clothes made for it, under eight cut-glass stars that show in the water. Overview and the night sky stand at the same lake.
- The Crossroads on a phone is a real crossroads now: four roads that meet at a signpost. The Highlands have steps up to the hut, and the flowers at the front of the Commons stand in pots.
- The three mini apps are painted: Nim's lantern and lotuses, Kao's walk with an arrival, Lumi's jar and rolls of notes.
- Calmer keepers: one small nod after an answer, one wave a visit. The reply at a goodbye is a button that shows the star it lights.
- Livelier places: petals, leaves, seeds, water rings and lantern glow, and the wide paintings move on a computer too.
- Overview keeps to your star and the eight aspects. Where to start, your goals and your effort are on This week.
- Pledges are called goals, and are moved on a line on the page. The old addresses still work.
- New readers start with a goal of 150 minutes of movement a week in place of three days of exercise. Goals you already have stay as they are.

### Removed
- Side by Side, the comparison with someone else. People you saved there stay in your data.

## [2.117.0] - 2026-12-25 · v196

### Added
- The keepers talk with you. On a phone each one stands beside the question, blinks, leans, nods when you answer and says a few words now and then, never in the way of the next answer. When a place is finished its keeper sits down for a short goodbye: something about what you said, and a line to take with you.
- The app's own pages have the places in them. Every area has its painted star, its scene and its keeper: at the top of its page, on Overview's rows, beside the journey's questions, on the Weekly Review, the Re-assessment and the in-depth assessment, and on the pledges.

### Changed
- Every page of the app is redrawn to match the places: a painted scene at the top, warm paper, rounded white cards, Fredoka for headings and Nunito for text (Sarabun for Thai, in both). What each page says, and the order it says it in, are the same.
- Overview opens on the hill, with your scores as a star map and the Balance Index beside it. An aspect page shows all its parts at once, as cards, where a computer used to have tabs.
- The character on an aspect page is drawn as its own star pattern, the same one the places draw, and the area's keeper gives the tip.
- The share picture, your star's page, the menu, the privacy page and the 404 page follow the same look.
- Reduced motion, the in-app motion switch and the pause button stop the scenes as well.
- The offline worker keeps the painted stars, small scenes and keepers with the places' own pictures, and no longer the old art.

### Removed
- The photographs of the eight regions, the round emblems and the sprite sheet, with the code that drew the old night sky and mark (`views/night-sky.js`, `views/asterism-mark.js`, `views/sheets.js`), and the typefaces only they used: Anton, Inter, Source Serif 4 and Maitree.

## [2.116.0] - 2026-12-24 · v195

### Added
- Asterism opens on a new first page: Lumi on a hill under eight unlit stars, one for each area. On a computer the eight places stand beside it as strips, and "Start here" leads into painted places you can look around in, one for each area, each with a keeper who asks the journey's own questions in a chat. A keeper lists the answer that scores best on top, and so do the app's own questionnaires on a phone (on a computer they still run low to high, left to right). An answer is worth the same either way. Finish a place and its star lights in the night sky; finish all of them and the Overview opens.
- On a phone, a tablet or a small window the same story is played upright on the first page itself: eight tall scenes to swipe through, one question to a screen with its answers under the thumb, a star lit over the hill for each place, and the pattern they make at the end. Each place keeps a page of what was said there, and answers can be changed until all eight are done.
- The places and the journey share one set of answers. What a keeper is told is already filled in on the form, what the form is told shows in the chat, and either way can finish the journey. "The direct way" on every place leads to the app's own pages.
- The first page keeps Restore from a backup and Privacy & Data, under the list of the eight places (on a computer, under Lumi's hill).
- `asterism/` holds the places (see its README). Its pictures have an offline copy of their own (`ART_CACHE` in `sw.js`), stored as places are visited and kept across releases that do not change them.

- A line to drag for every number asked, in the keepers' chats and in the app's own forms (the journey and the Weekly Review). Each is one small row: the question, its line, and a box with the number, which can be typed over. Income climbs in steps that grow with the amount, and savings end at the income and say what share of it they are. Nothing is filled in until the reader touches it.
- Overview asks for a name once the journey is done, and shows it from then on. Left empty, nothing waits for it.

### Changed
- The journey and Lumi no longer ask for a name on the way in; Lumi's opening questions are five.
- A keeper asks how many days and how many minutes you move with the line, in place of a list of set answers.
- The big trees in the painted places move leaf by leaf: each handful hangs from its own twig and has its own weight, where a whole tree used to sway as one.
- Start over, Erase and Restore also clear what the keepers were told.
- The offline worker's registration and the check for a newer release moved from `app.js` to `release.js`, which the places use too.

### Removed
- The long Living Atlas welcome (`views/landing.js`, `css/welcome.css`), with its eight regions, sample picture and questions. The journey's form stays at `#/journey`.

### Fixed
- Exercise, learning, giving and plastics told to a keeper opened blank on the app's form, so they were asked twice. They are now painted, picked and counted there.

## [2.115.2] - 2026-10-04 · v192

### Fixed
- The Weekly Review's step list showed The Highlands twice, the second with a dot where its emblem should be. Both Body screens now wear the emblem and name their part: The Highlands · Activity, and The Highlands · Sleep and nutrition (Thai draft for the second awaits the owner's review).
- Thai on Overview: the constellation's name sets in bold Sarabun with room for its marks (Anton has no Thai), the subtitle upright in Maitree instead of a slanted fake italic, and the labels lose their tracking. The share card draws a Thai name and subtitle upright too.

### Changed
- The constellation code moved from the top of Overview into note 3, beside how it is worked out (the owner): the name says it now. The share card keeps it, small.

## [2.115.1] - 2026-10-03 · v191

### Changed
- Thai constellation names use กลุ่มดาว throughout, not ราศี (the owner): Taurus กลุ่มดาววัว, Libra กลุ่มดาวคันชั่ง, Gemini กลุ่มดาวคนคู่, Aquarius กลุ่มดาวคนแบกหม้อน้ำ.

## [2.115.0] - 2026-10-03 · v190

### Added
- Every constellation has a name, and every word of it comes from your scores (the owner). The name is a figure already in the sky, from your two strongest regions: 28 pairs, from Greek, Arabic, Chinese, Egyptian and Thai star lore (Pleiades, Polaris, Orion's Belt...). Under it, "The {word} {thing}": the word reads the gap between your highest and lowest region (Steady, Rising, Bright, Bold), the thing is your character in your strongest region (32 things, one per character). Overview shows the name and subtitle above the code; note 3 tells the story of each part; the share card's Character face carries the name, the subtitle and the code. The code stays the unique one.
- Thai drafts for the 28 names, their lines, the words, the things and the story lines, awaiting the owner's review.

## [2.114.1] - 2026-10-03 · v189

### Fixed
- 0 hours of sleep counts as an answer everywhere, not only for the character (the owner): it scores on the short-night rung of the sleep score and shows the sleep guideline as not met, where it used to drop out as "no duration recorded" and "add your typical sleep hours". Only a blank answer counts as none.

## [2.114.0] - 2026-10-03 · v188

### Changed
- Goals and the Year review wear the asterism on their tops too, in place of the gilt star; a tap draws a new one. On Goals, adding or removing a pledge keeps the same asterism, still, instead of drawing it in again.
- Thai approved by the owner: "Showing" (กำลังแสดง) and "Drawn as" (วาดเป็น) on the share card.

## [2.113.0] - 2026-10-03 · v187

### Changed
- The Landing's mark (the owner's pick "A · Join the dots"): the gilt star, which read too close to the site it was modelled on, is now an asterism. Eight small stars, one per region in its colour, pop in one by one and a gold thread joins them into a constellation, a new one on every visit and on every tap. Reduced motion shows it finished.
- Section labels such as (WHY) are 15px instead of 11px, with wider tracking, on the stage pages, the journey and the phone region chapters (16px in Thai).
- Sources in the notes are no longer browser-blue underlined links: each is a row in ink between hairlines, its bracketed detail on a grey line under the name, with an arrow for a page that opens elsewhere. The underline comes back on hover.

## [2.112.0] - 2026-10-03 · v186

### Changed
- Region pages on a phone, calmer (the owner's pick "B"): the sections no longer pin and slide up over each other. Under the photograph they read straight down as one sheet, in numbered chapters (01 Your character, 02 What it's made of, 03 Where to start), with a hairline between, and each chapter fades up once as it first comes into view. Reduced motion shows them still.
- What it's made of shows every part as a row, its name and score on one line and the meter under them, instead of tabs that scrolled sideways. Where to start is a list, each step marked by a short rule in the region's colour, instead of a sideways rail.
- Type set for reading: the chapter's number and the character's name lead, titles next, the reading last; headings balanced and paragraphs set without a lone last word.
- Laptops are unchanged.

## [2.111.0] - 2026-10-03 · v185

### Changed
- Share your star on a laptop: what the card shows runs up its left edge like a book's spine ("Showing · Balance Index" or "Your constellation"), and the shape it is drawn as stands as a big outlined word under the shapes ("Drawn as · Asterism"). Both follow the card as it turns and the shape as it changes.
- On a phone Share leads: the big filled pill, with Save image a small round outline beside it. Without Share, Save fills the row.

### Thai
- Approved by the owner: "Tap to flip" → แตะเพื่อพลิก.
- New drafts for the owner's review: "Showing" → กำลังแสดง, "Drawn as" → วาดเป็น.

## [2.110.0] - 2026-10-03 · v184

### Changed
- Share your star, quieter: only what can't be done on the card stays beside it. The Score · Character switch and the Light · Dark labels are gone (tap the card to turn it over; swipe or tap the card behind to swap), and two dots under the card show there is a second card and which is in front.
- The shapes are three unlabelled icons, muted until chosen; Save image and Share are pills, Save filled and Share outlined, at the foot of the side.
- Phone: a small title, the card in the middle, its dots, the shapes, then Save image with a round Share icon beside it. Still one screen.

## [2.109.0] - 2026-10-03 · v183

### Changed
- Share your star: the card turns over. A tap on the front card (or Enter, or the new Score · Character switch under the stack) flips it edge-on and brings it round showing the other choice; a "Tap to flip" hint sits in the card's empty foot.
- The two ways out are a matching pair of bars: Save image filled, Share outlined with its share icon. Close is now the × in the corner, so no two controls look alike.
- On a phone the whole sheet fits one screen: the card is sized from the height left over, both switches share one row (in Thai too), the shape sits on one row, and Save and Share sit side by side.

### Thai
- New draft for the owner's review: "Tap to flip" → แตะเพื่อพลิก.

## [2.108.0] - 2026-10-03 · v182

### Changed
- Share your star: Light and Dark are two cards in a stack instead of buttons (the owner picked it from two prototypes). The other card is tucked behind with its edge showing; swipe the front card, tap the one behind, or use the arrow keys or the Light · Dark labels to swap. Once the poster has assembled, the front card steps aside once to show there is another.
- The shape choices are the star, radar and asterism symbols, as on the dial, with the chosen one's name under them.
- The card no longer carries your name or the date, and the star is bigger in the room they left.
- The line under the star follows what the labels show: Score shows the Balance Index; Character shows your constellation code under a YOUR CONSTELLATION heading, and no Balance Index. Until every region has a character it shows a dash.
- A region with no character shows a dash under Character, on the card and on Your star, rather than its score, which read as if it were the character.
- The line about Instagram is gone from the share sheet (the owner: unnecessary).

### Fixed
- The Highlands had no character, and the constellation stayed one short, for anyone who answered 0 hours of sleep: 0 was read as no answer. It counts now (Runs on little rest).

## [2.107.0] - 2026-10-03 · v181

### Changed
- Your star's ring is Saturn's on the way to Your star and back (the owner: it was "a bit lifeless", and all of it sat in front of the star). Its far half passes behind the star and its near half in front, fading into each other across the middle; the far half is dimmer and a glint rides the near edge. It trails the star a little, wobbles as it circles, swings level as the star lands, and a pulse runs round it as the marker taps down.
- The asterism's ring is quieter, so the constellation leads: nothing shows on it while the line joins your stars, then its ticks light as faint stars in one wave from the marker and settle into ticks with the sky. Going back it simply fades.

## [2.106.0] - 2026-10-03 · v180

### Changed
- The dial's ring moves with your star on the way to Your star and back (the owner: the static ring was "really off"; picked from four prototypes).
- Star: the ring flies with the star tipped over in orbit round it, like the ring of a celestial globe, and swings level as the star lands. Going back it tips up again and lands level on Home's ring.
- Radar: as the grid grows, a beam sweeps round once and leaves the ring behind it; the symbols pop on, then the marker. Going back the beam erases it, and a quick sweep draws it again on Home.
- Asterism: while the line joins your stars, the ring's ticks come on as stars twinkling round it, then cool into ticks as the sky settles. Going back they spark and go out.

### Fixed
- Since v179 the star flew from Home and landed back about a quarter too big (Home measured the whole dial, the page only the star). Both ends measure the star now.

## [2.105.0] - 2026-10-02 · v179

### Changed
- The star / radar / asterism switch is a dial (the owner: the bar of buttons was "too much of button"). A ring with the three symbols sits round the figure on Home, Your star and Side by Side; turn it like a compass bezel, a third of a turn per view. It goes round both ways, so past the asterism the star comes straight back. The rays follow the hand and the layers cross over at halfway; a flick carries on to the next view; phones tick at each one.
- Only the ring (and the rays' outer part) turns it: the middle of the star still scrolls the page and, on Home, opens Your star.
- Under the figure, three dots replace the three buttons. They are still buttons (tap, keyboard, screen readers), and ← → on them turn the dial.
- The first ring a device shows sways once, with "Turn the ring to change the view" (Thai approved).
- The figure is a little smaller inside its ring.

## [2.104.1] - 2026-10-02 · v178

### Changed
- Thai wording of self-efficacy items 3 and 4 (the owner: the two read as the same question). Both now say "unexpected" the same way (เรื่องที่ไม่คาดคิด), so the difference sits where the English puts it: item 3 is confidence in coping (ฉันเชื่อมั่นว่าจะรับมือ…ได้ดี), item 4 is finding a way by one's own resourcefulness (ฉันคิดหาทางจัดการได้ด้วยไหวพริบของตัวเอง). English text and scoring unchanged.

## [2.104.0] - 2026-10-02 · v177

### Changed
- Social Contribution is rescored (the owner: testers who help friends, family and colleagues every week scored low, because everyday helping was 16% of the aspect). Now 40% everyday helping (friends and family, colleagues and neighbours, strangers), 30% giving money (how often + amount vs income), 30% volunteering and community (hours, community activities, civic). Someone who often helps the people around them but gives no money or hours now scores 40, up from 16.
- A new question, third in "Helping others": "How often do you help colleagues, classmates or neighbours (e.g., covering a task, lending something)?" The stored PTM sum is now out of 24; `baseline.ptmItems` records the count, and a baseline without it is read on the old 0-20 scale everywhere (the aspect bar, the benchmark, the character).
- The weekly-review and profile-edit adjustments follow the new weights (a maxed donation moves the aspect 15, not 20; maxed hours 10, not 24).
- The reference average for Social Contribution moves 32 → 41, so the Balance Index of a fixed set of scores can read a point lower.
- Half-finished drafts from earlier releases are discarded once (`DRAFT_SCHEMA` 2), since the new question shifted the later ones down a place.

### Not changed
- Scores already saved stay as they are: a save holds only the PTM total, not each answer, so it cannot be rescored without inventing answers. The new formula applies from the next journey.

## [2.103.1] - 2026-10-02 · v176

### Fixed
- Switching language keeps your place (the owner: the page jumped somewhere else). The switch now remembers the element under the top of the screen and how far into it you were, finds the same element in the redrawn page, and scrolls it back under the header; once more when the Thai font finishes loading, unless you have scrolled since. On a 15,000 px page the old scroll distance landed up to 1,600 px off; now within a few pixels.

## [2.103.0] - 2026-10-02 · v175

### Changed
- The plastic question counts each thing instead of ticking it (the owner: five cups a day counted as one). Every thing has −, a box to type in, and +; "Something else" takes what the list misses; "None of these on a usual day" is now "None". The total is still the stored `singleUsePlastics`, held to 0–100, so scoring is unchanged.
- The things are named in the plural ("Straws", "Plastic cups …"); the Thai is unchanged.
- Last week's counts come back in the review when they add up to its total; ticks saved before v175 read as one piece each.

## [2.102.0] - 2026-10-02 · v174

### Changed
- The weekly review happens on Sunday (the owner). Its week runs Sunday to Saturday: it opens on Sunday and stays open until the next Sunday. The strip shows this week, Monday to Sunday, with Sunday marked; "opens on" names the coming Sunday. Monday to Saturday keep the ISO week key, so stored reviews still match (`season.js` reviewWeekKey, `state.js`, `views/review.js`).
- The aspect pages carry no update row: no "Updated at the monthly re-assessment.", no Start Weekly Review or Start Re-assessment button there (`views/aspect.js`).
- No "*" marks a required field; every field is required and Next still blocks a blank one (`views/instrument-forms.js`, `index.css`).
- The vegetable and water questions say what the amount looks like: "1 portion is about 80 g: a cupped handful of raw leafy greens, or 3 heaped tablespoons cooked" and "1 litre is about 4 glasses. A small bottle of water is 0.6 L, a large one 1.5 L.", in the journey and the weekly review.
- The social network answers are numerals: 0, 1, 2, 3 or 4, 5 to 8, 9 or more (`surveys.js`).

### Fixed
- The page no longer re-lays out as a phone browser's toolbar hides: page boxes take svh, which stays put; only fixed overlays keep dvh (`index.css`, `css/journey.css`, `css/weekly.css`, `css/star-page.css`).
- "How you move": a finger swiping up or down over the day grid scrolls the page; a sideways drag paints, and a tap ticks a day (`views/activity-fields.js`, `css/journey.css`).

## [2.101.1] - 2026-10-02 · v173

### Changed
- The aspect pages drop "Updated by your weekly review. Reviewed this week — the next review opens next week." (the owner). A weekly region shows only the Start Weekly Review button, and only while a review is due; a section left with nothing in it is not drawn (`views/aspect.js`, `th.js`).
- Where to start on the aspect pages stands still on a laptop, its cards side by side and wrapping, as Overview's does since v172; a phone keeps the sideways rail (`css/weekly.css`).

## [2.101.0] - 2026-10-02 · v172

### Changed
- Your constellation is the code only (the owner: with 32 characters already, 16 type names were redundant and framed you as less of one). Overview shows the code large, "1 of 65,536 possible constellations" and note 3, now one line on how the code is read; the share card draws the code alone. The type names, their lines and their Thai are gone (`constellation.js`, `views/dashboard.js`, `story-card.js`, `th.js`).
- Overview's top keeps to the star, the Balance Index and the constellation: the "Strongest in … / … is asking for more" headline and its region chips are gone, to keep the top minimal (`views/dashboard.js`, `css/home.css`).
- Where to start on a laptop is three cards side by side with nothing to scroll; a phone keeps the sideways rail (`css/home.css`).

## [2.100.0] - 2026-10-02 · v171

### Added
- Your constellation: the eight characters as one code and one of 16 types (the owner: "code + 16 types", on Overview and the share card). The code is one letter per region in Overview's order (TGPE-AWRC), unique for each of the 4^8 = 65,536 combinations. The type comes from the 16 sides behind the characters in two groups, outside (10) and inside (6), each cut into four levels. Overview shows the type, code, its line and "1 of 65,536 possible constellations", with how it is worked out as note 3; short of a character in every region it counts the regions left. The card draws the type and code under the Balance Index, never the answers (`constellation.js`, `views/dashboard.js`, `story-card.js`, `css/home.css`).
- Thai for the 16 types, their lines and the note (lines and note await the owner's review).

## [2.99.0] - 2026-10-02 · v170

### Changed
- Region pages: "How you compare" is no longer a section. The gauge, the comparison and the guideline checks are one note, marked "How you compare" at the foot of "What it's made of"; an estimate, uniform answers or a grade not given yet stay open under the top line.
- Region pages on a laptop read as static cards; the sheets slide over each other on a phone only. "What it's made of" changes part on a tap, not with the scroll.
- Region pages burst nothing: no tap on the emblem, no burst when the next region opens. The next region always opens at its top.
- The "you are here" ribbon is centred in the phone header (its phone rule was a container query the header never matched).

### Fixed
- Goals on a phone: Overview's pledge rule reached the Goals page and pushed each pledge's title and Remove off the screen.

## [2.98.1] - 2026-10-01 · v169

### Removed
- `gradeBadge` (views/helpers.js), its CSS chips and four Thai strings: nothing on any page used it since the redesign; only a test did.

### Checked
- Your year on a phone shows the points as "0 / 0"; the earlier "U / 0" was a misread of a small screenshot, not a bug.
- "Pledges kept" counts every pledge met at every review; a test now holds it.

## [2.98.0] - 2026-10-01 (app version 168)

### Changed
- The region icons, the owner's choice: each is now its emblem drawn in one line (the basket with a coin and rice, the mountain with its sun and path, the lotus on water, two teacups steaming, the pot on its wheel, the signpost and lantern, the tree, the telescope). The Still Water's "Wi-Fi" ripples, The Commons' two people, The Workshop's ladder and The Lookout's star are gone. They show in the small places: thumbnails and pledge stickers.
- The bursts (the Landing, Overview's star, the region pages, the endings) fly each region as an asterism: its emblem traced in a few gilt stars joined by lines in the region's colour, a size larger than the gilt stars so the two weigh the same.

## [2.97.0] - 2026-10-01 (app version 167)

### Changed
- Re-assessment, the owner's plan: its three screens are a list down the side as in the Weekly Review, each with its region's emblem, the answered ones ticked and tappable; on a phone, a row of emblems over the bar. Answers stay one to a row.
- Finishing a re-assessment ends on the Weekly Review's dark screen (the star, what moved in each region, +40 points, Continue) instead of a message on Overview. The old message's translation went with it.
- Before one is due, the page shows how far the month has run as a bar, and the past re-assessments as cards in a sideways row (the date, the region that moved most, what moved).
- Messages that pop up (saving, importing, storage warnings) use the site's own face, dark, centred at the foot of the screen and clear of the phone's bottom bar. They used a typewriter face in a navy pill from before the redesign.
- The step list and the ending are shared modules (views/stepper.js, views/ending.js).

## [2.96.0] - 2026-10-01 (app version 166)

### Changed
- Weekly Review, the owner's plan: the screens are a list down the side, each with its region's emblem, the open one in bold and the answered ones ticked; tapping an answered one goes back to it. On a phone they are a row of emblems over the progress bar.
- Each review screen shows the pledges its answers will grade, starred if kept last week. No new text: the pledges' own titles and descriptions.
- The done page shows this week, Monday to Sunday, with today ringed and the day reviewed starred, and the Monday the next review opens. The past reviews are cards in a sideways row instead of tall rows, without "Weekly Review" on each.
- Each review screen opens at the top of the page; it used to scroll to its own top, under the header.

### Fixed
- A page opened from the menu or the bottom bar kept the last page's scroll, so the Weekly Review could open at its bottom. Every page now opens at its top.

## [2.95.1] - 2026-10-01 (app version 165)

### Changed
- Overview is a static page again (the owner, after trying v164): its sections no longer pin and slide over one another. The tip rail, the pledges on the night sky, the region chips and the folded notes stay.

## [2.95.0] - 2026-10-01 (app version 164)

### Changed
- Overview's sections are stacked sheets, as on the aspect pages: your star pins under the header and each section slides up over the last (views/sheets.js, now shared with the aspect pages). The care notice stays in the flow; reduced motion keeps the page flat.
- Where to start is a sideways rail of cards, each with its whole tip; the phone's rows cut it to one line.
- Your pledges sit on the night sky: one dark sheet, the count and each active pledge as a card, its star gilt if it was kept at the last review. On a phone the cards are a rail.
- Notes and sources is folded on a laptop too.

### Added
- On a laptop, the two regions the headline names as chips under it, each opening its page.

## [2.94.0] - 2026-10-01 (app version 163)

### Fixed
- Overview, Weekly Review, Goals and Side by Side snapped back to their top after any aspect page had been opened: the v162 pull's window listeners outlived the aspect page. They now end with the route (views/motion-mount.js onRouteEnd), and a listener finding its page gone ends them too.

### Changed
- The pull to the next region takes one ordinary swipe (180px on a phone, 260px on a laptop) instead of the sheet's full height. A fling still stops at the peek, now only armed at rest on the peek itself.
- The switch morphs: the sheet becomes the next page's top, its emblem, name and photograph flying to their places (View Transitions); the new star bursts on landing. Browsers without View Transitions keep the burst and change.
- The peek's hint sits on the right: the name, two running chevrons, then the emblem in its ring.
- Aspect emblems are circles: the top's, the next sheet's and the ribbon's.

### Added
- A ribbon in the wordmark's place once the top is covered: the region's emblem, its name and eight dots with this region's filled. A tap goes back to the top.

## [2.93.0] - 2026-10-01 (app version 162)

### Changed
- Aspect pages, laptop: the parts stepper is sized round its pinned block, which pins where it fits whole; the last part stays on screen a while before "Where to start" rises over it. The cards share one cell, so the block no longer jumps between parts.
- Aspect pages: "Notes and sources" is folded at every width, as on a phone.
- Aspect pages: the footer is gone (its links are in the menu).

### Added
- Aspect pages end on the next region's sheet, in Overview's order, the last wrapping to the first. Its edge peeks up with the emblem in a ring that nods; pulling on fills the ring, and a full ring bursts and opens the region. A fling stops at the peek, a pull let go short slides back, and a tap opens it too. Reduced motion: tap only.

## [2.92.0] - 2026-10-01 (v161)

The aspect pages under the owner's new layout rules (2026-10-01, after fastwork.com).

- **Sheets that slide** (views/aspect-sheets.js, css/weekly.css): every section is a rounded sheet; once read to its end it pins, and the next slides up over it. Rounded on phones too, now that a sheet sits behind each one. Reduced motion keeps the sheets still.
- **The parts as a stepper**: the parts are tabs with their scores, and one card shows the score, a meter and what the part is made of (the details are back; note 5 is gone). On a laptop the card follows the scroll; on a phone the tabs are sideways chips.
- **"Where to start" is a sideways rail** of cards, every suggestion in full.
- **Three sizes of type**: the reading at the top large; names and titles medium; the rest small and grey.
- **No lone last words** (index.css text-wrap: pretty; views/lone-words.js tightens what is left, letter spacing then size). None remain on the eight aspects in English or Thai at 412px or 1440px.
- **No quiet regions** (views/stage.js): The Still Water and The Commons now wipe, burst and type like the rest. The care notice and the answer groups stay still.
- Rounder emblem corners. No new Thai; "This region is kept still on purpose." was removed.

## [2.91.0] - 2026-10-01 (v160)

The aspect pages, trimmed to the owner's cut list.

- **The top is one line** (views/aspect.js): "D · 62/100 · Ahead of about 16% of Thai adults¹". The grade box and its band label are gone; the band is in note 1 and said to a screen reader. With no letter the line starts at the score.
- **The gauge keeps no figure of its own**: "16th percentile" repeated the top; its note mark sits beside the gauge.
- **Each guideline check is one line** (views/helpers.js): its name and verdict, name first on a phone. The figures behind each check are listed in the guidelines note.
- **Into notes**: the region's four characters (yours in bold), "This region is kept still on purpose.", every suggestion after the first (its title stays) and, on a phone, what each part is made of.
- At 412px: Physical 2,584 → 1,884px, Mental 2,103 → 1,722px, Relationships 1,740 → 1,436px, Finance 1,885 → 1,611px.
- No new Thai; the orphaned "{pct} percentile" entry was removed.

## [2.90.0] - 2026-10-01 (v159)

The Re-assessment, trimmed to the owner's cut list.

- Three screens, one region each (The Still Water, The Hearth, The Workshop), as the Weekly Review: "Re-assessment · 1 / 3", a progress bar on phones, Back and Next pinned above the bottom bar, "Finish" on phones. Next checks the screen it leaves; the draft remembers the screen; a failed submit shows the first screen in error.
- An answered question folds to its answer (the question on one line, the answer a button that opens it again). A tap folds at once; by keyboard it folds when focus leaves.
- The head is "Answer for the last few weeks."; what it re-scores, the 15-point cap with the review bonus, and the 40 points are a note at the page's end.
- Not yet due: the Overview button sits in the head's gutter, and is hidden on phones.
- The region's name is off the panel's top line on phones.
- Thai: v158 approved; five v159 drafts await review.

## [2.89.0] - 2026-10-01 (v158)

The Weekly Review, trimmed to the owner's cut list.

- Learning, giving, helping and plastics show only last week's answer; "Change ›" opens the full list (`views/activity-fields.js`, folded only in the review and only when there is an answer).
- On phones the exercise lengths are chips that wrap, Back and Next stay just above the bottom bar, the submit button reads "Finish", and the top line is the emblem, the count and a progress bar.
- The repeated plastic count under the list is gone on phones.
- Done page: "Start Re-assessment" is a button, the headline fits one line on phones, each past review shows the region that moved most (`biggestShift` moved to `views/news.js`, shared with Your year), and the Overview button is gone on phones.
- Thai: v157 approved; draft "Change" → "เปลี่ยน" awaits review.

## [2.88.0] - 2026-10-01 (v157)

- **Overview as a reward** (views/dashboard.js; the owner, 2026-10-01). The page now shows the effort you have put in, then invites you to explore. New: "Your effort so far", four figures that count up once (regions explored, questions answered, weekly reviews, pledges kept), counted from what the app already keeps. Removed from Overview: To do (what is due is now a gold dot on the Weekly Review link, app.js), your name, level and "Your year" (now under the name on Profile, with the backup reminder), and Recent (now on Your year). The birthday question lives on Profile and Your year as before.
- **The view switch is three symbols** (views/shape.js): a star, a radar web and joined dots, on every screen, with the names kept for screen readers. On Overview the switch and a round share icon sit under your star.
- **Aspect emblems sit on their own cream** (#F9F4E8) and fill their circle; the aspect colour stays on the bar.
- **Lumi is off for now** (app.js LUMI_ON): its header star and tips are hidden; the code stays.
- **New region pictures** (assets/regions), brighter and full-bleed, cropped to 1280x720 and kept under the 180 KB budget each.
- Thai drafts for the effort row await the owner's review; eleven Thai entries for the retired To do were removed.

## [2.87.0] - 2026-09-30 (v156)

- **Phone layout, phase 2: the Overview** (views/dashboard.js, css/home.css; the owner's cut list, 2026-09-30). List rows with a trailing action, as YouTube Music lays them out. The top: the star beside the index with a round share icon, the star/radar/asterism switch under it, and "Your year ›" at the end of your name's line. To do and "Want sharper scores?" are rows ending on a short Start or Continue button; the full label stays its accessible name. The eight aspects are list rows (a 40px emblem, the region and aspect, your character, the score and a thin bar) in place of the two-by-four tiles. Where to start and Recent are one-line rows with the kind and date in small print under the title. Section names are 18px header rows; Your pledges ends on "Goals ›". Measured at 412px: 2,532px to 2,110px. Desktop is unchanged. The v155 Thai is approved.

## [2.86.0] - 2026-09-30 (v155)

- **Phone layout, phase 1: the shared rules** (css/phone.css; the owner, 2026-09-30). One sheet, loaded last, sets the phone layout instead of shrinking the desktop's numbers: 24px between sections, page names at 28px close to the header, scores at 28px at most, 44px buttons, and a small footer without its mark. The four main pages are a bar along the bottom of a phone, each with an icon, like YouTube Music's; it steps aside on the star page and while the menu is open. Notes and sources fold into one row on a phone, "Notes and sources (N)", opened on a tap or by a note mark. Measured at 412px: Overview 4.8 screens to 2.8, Profile 5.3 to 3.0, an aspect page 3.7 to 2.0. The showpieces (the Landing, the photo bands, the Overview's star, the star page) are unchanged. The v154 Thai is approved.

## [2.85.0] - 2026-09-30 (v154)

- **The in-depth assessment trimmed** (views/assessments.js; the owner, 2026-09-30). The head is one line, "Optional. Save each section on its own."; each section is titled with its aspect alone; each questionnaire is named in the small "Questionnaire: …" line the journey uses, and the "answers carry over" line is gone. A finished section is marked Done, and its button reads Update (Save before). What the questionnaires are for, why some questions are not asked again, the points and what "verified" means are numbered notes in a new Notes and sources section at the end, with one note per section on what its questionnaires add. New Thai drafts await the owner's review.

## [2.84.0] - 2026-09-30 (v153)

- **Nothing flies now on the way into your star's page as a radar or an asterism** (views/star-shape-zoom.js; the owner, 2026-09-30). The whole radar shrinks away where it sits on Overview, the empty grid grows from nothing in the middle of the page, then the shape grows out of the centre all at once with its labels. The asterism's stars go out and its circle fades where it sits, then the black grows from nothing out of the figure's centre to fill the page before the stars are drawn. The sky's specks are a layer of their own that fades in once the black has filled the page, so they no longer crowd into a grid while it grows. Back to Overview runs each in reverse.

## [2.83.0] - 2026-09-30 (v152)

- **The radar and the asterism have their own ways into your star's page** (views/star-shape-zoom.js; the owner, 2026-09-30). The star keeps its warp. The radar folds its shape into the hub, the empty grid flies to the middle and grows over the page's ground, then the shape opens again ray by ray from the top, each label riding out on its ray. The asterism's stars go out, its sky grows from Home's figure to fill the page, then the constellation is drawn again from the top star: each star pops and a line runs to the next until the eighth closes the loop, each label lighting as its star pops, and the sky fades into the chosen card style. Back to Overview runs each one in reverse. Reduced motion, or the page opened by its address, shows the page as it is.

## [2.82.0] - 2026-09-29 (v151)

The Landing's eight aspects redesigned with the owner.

- One card per region, tinted in its wash: the photograph on top with an even margin and matching corners, the emblem overlapping its corner, and the name, aspect and line on one grid beneath. Before, each region was two cards that slid in separately and drifted up to 89 px apart (70 px past a phone's edge), with a seam between them and a square-edged colour panel.
- The cards pin under the header and stack like the pages of a travel journal, each a little lower than the last. Pure CSS; reduced motion (the device or the in-app switch) turns it into a plain list. The script slide-in is gone.
- A rail of the eight emblems follows you down the section (the left margin on desktop, across the top on a phone). The region you are in is lit in its hue; tapping one jumps to it and moves focus to its card.
- The block is centred. No new text; the v149 and v150 Thai are approved.

## [2.81.0] - 2026-09-29 (v150)

Profile trimmed with the owner's cut list.

- Plain labels, the same as onboarding: "Gender", "Where you live", "Work", "Relationship", "Monthly income after tax (baht)", "Sent to family a month (baht)", "Birthday (optional)". The page is "Profile", Identity is "About you", Data & Backup is "Your data"; the buttons read "Save" and "Reset".
- Every explanation moves to six numbered notes at the page end: what the page is for, the birthday, what region, work and relationship change, money sent to family, what the connected apps share and pre-fill, and what Reduce motion does. Only the locked-switch line stays under Reduce motion, as it explains a control that cannot be cleared.
- The weekly review uses the onboarding labels for sleep, water, vegetables and savings; onboarding asks "Relationship".
- 7 new Thai drafts await the owner's review; 5 keys carry approved Thai (a dash made a colon, or a prefix dropped).

## [2.80.0] - 2026-09-29 (v149)

Onboarding trimmed with the owner's cut list.

- Every questionnaire screen has a plain title ("How money feels", "Stress", "Looking ahead"), with the questionnaire's official name kept as a small note under it ("Questionnaire: CFPB Financial Well-Being Assessment"). The activity screen is "How you move", noted as IPAQ.
- The lines under the titles are cut to what the reader needs ("The past 2 weeks.", "A typical day."); the field labels are plain ("Where you live", "Work", "Water a day (litres)").
- The side column shows the region and its emblem only: no "Region n of 8", no theme line. The last button reads "Finish"; select boxes read "Select".
- Profile and the weekly review keep the old field labels for now, to be aligned in the Profile pass.
- 40 new Thai drafts await the owner's review.

## [2.79.0] - 2026-09-29 (v148)

Side by Side trimmed with the owner's cut list.

- The lead line ("Not a ranking. Where you differ, not who is ahead.") leaves the top and becomes a note on the eight-aspect table, together with what ▲ and ▽ mean. The count is hidden until someone is added (no "You + 0").
- The codes intro is one line, "Send your code to someone, and paste theirs below.", with what a code carries in a note; "Your Comparison Code" is "Your code".
- With no one added, the star section is gone (the codes already say what to do). Once someone is, the colour note and the page's own "Share your star" are gone (the legend shows the colours; sharing is on Overview and your star's page), and the picker shows only with two or more people.
- "{name} is above average in {aspects}, where you are not yet."
- A note mark inside a folded section opens the fold when its note links back (`bindFootnotes`).
- All Thai to date is approved, the v112 to v135 blocks included; 5 new drafts.

## [2.78.1] - 2026-09-29 (v147)

- Fixed: the Goals "+" button showed a dot after a hover. The first hover wraps a pill's label in `.pill__in` (views/magnet.js), which draws its own dot; the "no dot" rule now covers the wrapper too, and Remove's small dot stays small. `tests/moments-e2e.mjs` hovers the button and checks.
- The v146 Thai is approved.

## [2.78.0] - 2026-09-29 (v146)

The owner's review of the trimmed Goals page.

- Pledges and catalog rows drop the aspect name (the sticker already shows it) and the "+N points a week" line; a streak of two weeks or more still shows.
- Remove is a small 36px button; Add is a round "+" whose name ("Add · Sleep") is in its aria-label.
- The pledges whose suggested target rests on a published guideline cite it in their note, with a link: sleep (National Sleep Foundation, 7 to 9 hours), vegetables (WHO healthy diet) and activity volume (WHO 2020). Water's 2 L is a convention, not a guideline (see criteria.js), and the other defaults have none, so they get no note.
- The v145 Thai is approved; one new draft (the sleep note).

## [2.77.0] - 2026-09-29 (v145)

The Goals page trimmed with the owner's cut list.

- The intro is one line: "Your weekly review checks each pledge for you."
- Pledge titles drop the word "pledge" ("Sleep", "Water", ...). A pledge not yet graded shows no grading line; a graded one reads "✓ Met last week · 7.2 hours/night"; points read "+25 points a week". An empty list says "No pledges yet."
- The catalog loses its order note. Each target box is labelled by its unit ("Portions a day", "Baht a month") instead of "Weekly target (...)", and the button reads "Add".
- The WHO figures behind the vegetables and activity pledges move from brackets in the line to numbered notes at the page end. `noteBook()` moves from the aspect page to `views/helpers.js` so both pages share it.
- Giving and Volunteering stay monthly, as the owner asked.
- The v144 Thai is approved; 21 new drafts and 4 changes cut from approved Thai.

## [2.76.0] - 2026-09-29 (v144)

The weekly review trimmed with the owner's cut list.

- The intro is one line: "Last week's answers are filled in. Change only what's different." The connected-apps notice and the resume notice are one line each (the resume notice on onboarding and the in-depth page too).
- The section headings under the questions ("Activity this week", "Daily habits (weekly average)", "Monthly habits (update when they change)") are gone.
- The painted week's hint is shorter; "your last answer" and the connected-app notes take a middle dot instead of a dash.
- "Scores steady" is capitalised (Overview's record too).
- The done page: "Next review opens {date}.", "Your monthly re-assessment is due.", and an "Overview" button in place of "See Home" (the in-depth page's too). A review with no pledges shows its points alone, not "0/0 pledges met", here and on Overview (`pledgesAndPoints`).
- The v143 Thai is approved; 6 new drafts and 7 punctuation-only changes to approved Thai.

## [2.75.0] - 2026-09-29 (v143)

The owner's review of the trimmed aspect pages.

- The runway is gone, input and calculation: `runwayMonths`, `totalCommittedOutflow`, the Finance page's runway row and invitation, the in-depth page's runway form, and the Profile's savings and committed-outflow boxes. `liquidSavings` and `committedOutflow` left the defaults, sanitiser and validator. The Finance character's safety-net side reads the savings rate alone. Money sent to family stays, on the Profile and on Social Contribution.
- Notes: the marks lose their underline; the note's number is the way back, and the "↑" is gone. The character's mark ends its one-line description rather than its name.
- "Measured, Not Scored" loses its heading; the facts sit under the components, their note on the first.
- An unranked aspect has no "How you compare" section; "Not ranked" in the top carries the note, and "— on purpose" is gone.
- Guideline checks start in one column whatever the verdict's width; Where to start's tip titles are bold.
- Label separators (grade lines, component details, fact notes) use a middle dot instead of an em-dash.
- An aspect page opens at its top.
- The v142 Thai is approved; 2 new drafts; 21 orphaned entries and the methodology's runway sentence removed.

## [2.74.0] - 2026-09-29 (v142)

The aspect pages trimmed with the owner's cut list, as Overview was in v141.

- Top: the "Bottom 25%" chip is gone; the grade carries note 1 (what the aspect covers and why this grade).
- Your character: the research and the made-up disclaimer are a note on the name.
- How you compare (was Standing vs Society): the gauge and its percentile, with the range, method, definition, benchmark notes and sources as a note. The "How this is worked out" fold is gone. The guideline checks are open; their caption and sources are a note (`criteriaNote`, `sourceList` in helpers.js).
- What it's made of (was Component Breakdown): no "out of 100" under the scores (kept for screen readers); Measured, Not Scored shows each fact and value, the reasons in a note.
- Trend: hidden until there are two weeks.
- Where to start (was Suggested Focus): no component figures; "Updated by your weekly review." / "Updated at the monthly re-assessment."
- Notes and sources close the page, numbered in reading order, jumping down and back without changing the route.
- 15 orphaned Thai entries removed; 5 new drafts await the owner's review. The v141 Thai is approved.

## [2.73.0] - 2026-09-29 (v141)

### Changed
- Overview is trimmed for a first-time reader (the owner approved the cut list). The top shows the Balance Index, the one-line reading, and your name and level. The band chip, the standing sentence, the "lifting X" line, the job and region, the points and the level note are gone from it.
- Each aspect row keeps its emblem, region, score and bar, with your character on the right. The percentile sentence, band chip and grade are on the aspect page the row opens. "Average N" under each bar is replaced by one line saying what the tick is.
- Method and sources moved to a new Notes and sources section at the end of Overview, reached by footnote marks (1, 2, †) that jump down and back without changing the route. Note 1 still says the Balance Index is this app's own figure.
- Estimated scores carry a † instead of a separate paragraph and the Quick-start row. The in-depth offer is one line and its button. Where to start drops its explainer and the component numbers. The to-do reasons are a few words each.
- This year's points are on Your year only, shown whenever a year is open.

## [2.72.1] - 2026-09-29 (v140)

### Fixed
- Your star's warp now plays while the care notice is showing too (it used to open with no transition until the notice was closed). The rest of Home stays calm beside the notice: nothing types and the pledge wall does not drift.

## [2.72.0] - 2026-09-28 (v139)

### Changed
- Your star's page opens with a warp: night opens out of the star you tapped, the star spins in on an arc with gold streaks flying out of it, two rings ripple out as it lands, then the page's own ground opens from it like dawn and the regions and switches arrive. Going back runs it in reverse and closes the night onto Home's star.

### Fixed
- The entrance measured its night and effects while they were hidden, so the night covered the page at once instead of opening from the star.
- On phones the switches showed through the entrance; each switch group now fades in on its own.

## [2.71.0] - 2026-09-28 (v138)

### Changed
- The share card names each region at its own point of the star, with its score or character under it, in place of the list below. Nothing overlaps (a test now checks every line of text against every other).
- The card drops "Life Balance Index", the balance band and the "You are at or above…" sentence; the Balance Index number stays.
- "What to show" is now Score or Character, on your star's page and in the share window. Saved choices that no longer exist fall back to Score.
- Your star's page drops the name and the Balance Index line from its top.

### Fixed
- A missing backslash in the card's check for a plain score sent every score down the two-line path.

## [2.70.0] - 2026-09-28 (v137)

### Changed
- Your star's page puts the star in the middle: one slim line above it (Overview, the title, the Balance Index, Share your star) and one line of switches below it, in place of the tall side column. On a narrow laptop the band's word steps aside so the top line holds.

## [2.69.0] - 2026-09-28 (v136)

### Changed
- **Your star's page fits one screen** with no scrolling. The star takes all
  the height below the header beside a column of the heading, Balance Index,
  switches and Share. On a phone, or an upright tablet, it is one column: the
  label choices scroll sideways and Light/Dark sits beside Share. The footer
  is hidden on this page.
- **A new way in and out** (views/star-zoom.js):
  - The page's ground opens as a disc out of the tapped star.
  - The star flies in along an arc.
  - The eight region labels shoot out of the star along their rays, one after
    another clockwise from The Market.
  - The heading and switches rise in turn.
  - The Overview button plays it backwards: the labels are drawn back into
    the star, and the disc closes onto Home's star as the star arcs home.

## [2.68.0] - 2026-09-28 (v135)

### Added
- **Your star has its own page** (`#/star`, views/star-page.js). A tap on the
  star on Overview zooms it into a page where it stands big, its eight regions
  labelled round it (two columns under it on a phone). The page has the share
  window's switches: Star / Radar / Asterism, Light / Dark, and what to show.
  "Share your star" opens the share window already set to the page's choices.
  The Overview link zooms the star back into its place on Home
  (views/star-zoom.js). Reduced motion, or the care notice, opens the page
  without moving.
- **What to show** now has five choices on the page and the card: Shape only,
  Names only, Score, Character (your region character; its score where a side
  is unanswered) and Score + character.

### Changed
- Labels on the star page and the share card name the **regions** (The Market,
  The Highlands…) instead of the aspects.
- With nothing saved, the share window starts on Names only (was Shape only).
- The Home star no longer bursts; it opens the star page.
- The share window's title reads "Share your star".
- The footer wordmark on the app and the privacy page reads ASTERISM (a miss
  from the v131 rename).

## [2.67.0] - 2026-09-28

### Added
- **Star, Radar, Asterism** (v134). Your eight scores can be drawn three ways, switched under the figure on Home and Side by Side and in the share sheet: the star, the radar the app had before the redesign, and "your asterism": the radar`s points as stars on a night disc, sized by score and joined by faint lines. `chart.js shapeKite` draws every view as eight four-point kites, so a switch morphs the same polygons point by point (star to radar moves only the valleys; radar to asterism fades the fill and lights the points) while CSS fades each view`s guides (`css/shape.css`). The choice is remembered in `lifequest_shape_view` and seeds the share card, which draws a matching sticker (octagon for the radar, a disc of night for the asterism). Side by Side overlays the two shapes in the radar and asterism; the star keeps its split rays. Reduced motion and still pages switch without moving.
- The ASTERISM wordmark now leads everyone to the Landing (`#/welcome` once the journey is done), whose calls read "Open your star" and lead Home; the restore-from-backup link is only offered before the journey.

### Changed
- On the Landing, LIFE BALANCE INDEX under ASTERISM is small, spaced and grey, so the name leads.
- The share card`s wordmark reads ASTERISM over a small LIFE BALANCE INDEX (it still read LIFE BALANCE / INDEX), and the saved image is `asterism-DATE.png`.
- Thai drafts for the switch, "Open your star" and the Side by Side note await the owner review.

## [2.66.1] - 2026-09-28

### Changed
- The app now lives at **asterism.plainpoint.net** (v133). `CNAME`, the canonical and Open Graph URLs, the share card`s printed address, the README and comments follow. The old address is served by the new `SEEHIGHxb/lbi-legacy` repo (from `legacy/`), which forwards every page and hands a returning reader`s answers to `moved.js` here.

## [2.66.0] - 2026-09-28

### Changed
- The tab title is just "Asterism: Life Balance Index" (v132; the owner: "No need the content after that").

### Added
- Groundwork for the move to `asterism.plainpoint.net` (the owner chose a plainpoint.net subdomain). `moved.js`: on a first visit to the new address with nothing saved, the app frames `https://lbi.plainpoint.net/handoff.html`, which posts that address`s `lifequest_*` keys (and `lbi_reduce_motion`) to the new origin only; they are written unless the reader already began here, then the page reloads. Both addresses are the same site, so the frame sees its real storage. CSP gains `frame-src https://lbi.plainpoint.net`. Inert on every other host, so nothing changes until the domain moves.
- `legacy/`: the whole site the old address will serve from its own repository: a redirect to the same path on the new address, `handoff.html`, and a service worker that clears the old app`s cache and steps aside. Privacy page notes the one-time first-party handoff (Thai line is a draft awaiting the owner review).

## [2.65.0] - 2026-09-28

### Changed
- The app is renamed **Asterism: Life Balance Index** (v131). Header wordmark reads ASTERISM; the Landing hero reads ASTERISM over LIFE BALANCE INDEX; page titles, Open Graph tags, the manifest (short name "Asterism"), privacy, 404, README and package description follow. Thai keeps the brand in Latin: "Asterism: ดัชนีสมดุลชีวิต" (draft, awaiting the owner review). Storage keys (`lifequest_*`) and the web address are unchanged; the domain move is a separate step.

## [2.64.0] - 2026-09-28

### Changed
- New app logo (v130). The old icon still read "LQ" from the LifeQuest name. The mark is now the outlined eight-point `#star` from `sprites.svg` (its 8 rays are the 8 life aspects) on the stage pages night `#1b1b1b`, with four faint specks. `assets/logo.svg` is the source; `icon-192.png` and `icon-512.png` are rendered from it, full bleed, every tip inside the maskable safe circle.
- New `assets/favicon.svg` for browser tabs: the same star without the inner rays and specks, which vanish below ~48px, and with a heavier outline. Linked after the PNG icon in index, privacy and 404, and precached.

## [2.63.1] - 2026-09-28

### Changed
- Desktop: the first card on a page now meets the header with square top corners and no gap, and the last card meets the footer with square bottom corners (the text pages lose the dark strip above the footer). The owner: the outer corners of the first and last boxes "feel off". The night shows only between cards; the pledge sky on Home still runs under the footer.

## [2.63.0] - 2026-09-28

### Changed
- Desktop: the night sky is now the background between every card on every stage page (was a stone table). Its specks are fixed to the window, so the cards slide over a still sky. On phones the sections stay flat on the page and the pledge band keeps its own night.

### Added
- The sky moves while the reader scrolls: specks twinkle, and now and then (at most every 7 s) a shooting star crosses a gap on screen, flat along a thin seam or falling diagonally through the pledge sky. It rests 1.6 s after the last scroll, so nothing moves while someone reads (WCAG 2.2.2). Never shown with reduced motion or beside the care notice. `views/night-sky.js`.

## [2.62.0] - 2026-09-28

### Changed
- Home: the pledge sticker wall (a rounded box under a 50% black veil) is now a night sky. It is the table turned to night, not a card: a dark band with no corners of its own that runs under the rounded corners of the pledges card above and the footer below. One gilt star is lit for each pledge kept at the last weekly review, spread across the six drifting columns; the rest are dim. The caption says the same in words ("2 kept at your last review"), shown only once a review has graded the pledges.

## [2.61.4] - 2026-09-28

### Changed
- Desktop: each section is now a real card. The sheets keep their rounded corners but no longer overlap; a gap (8px or more) of a soft stone table (`#e6e2db`, was `#808080` showing only at the corners) sits between them, and every corner has the same radius. The owner chose this ("B") over flat sections.

## [2.61.3] - 2026-09-28

### Changed
- Phones: the page sections are no longer rounded sheets on a grey backdrop. The owner: the corners looked "very weird" with no line or background to explain them. They sit flat, with a hairline between sections; the white cards inside keep their corners.

## [2.61.2] - 2026-09-28

### Changed
- The warm paper of 2.61.1 read too yellow (the owner). The page is now a soft off-white `#fbfaf8`, the crisis strip `#f3f1ed`, the journey hover `#efede9`.

## [2.61.1] - 2026-09-28

### Changed
- The page background is warm paper (`#faf8f3`) instead of grey (`#f6f6f6`); the owner asked for off-white, not grey. The crisis strip moves from blue-grey to a warm tint (`#f5efe4`), the journey option hover from grey to `#efe9dd`, and the install splash follows the page.

## [2.61.0] — 2026-09-28 (APP_VERSION 122)

### Added
- **A character in every region, MBTI-style** (the owner, after testers asked
  for it: name groups of people for fun, and not straight from the grade).
  Each region reads two either/or sides from answers already given, and the
  pair picks one of four one-word characters (the owner chose the people set):
  Treasurer, Merchant, Sage and Vendor in the Market; Guide, Climber, Herder and
  Pilgrim in the Highlands; and so on, 32 in all. Each side is one part of the
  aspect cut at a published line (the income median, WHO activity, 7 hours of
  sleep, the WHO-5 and ST-5 bands, the UCLA-3 loneliness line, and others,
  named in `characters.js`), never the score, so the characters do not pile up
  in the middle the way grades do. Home shows your character beside each
  region; each aspect page has a card with the two sides, a tip, the four
  characters with yours marked, two research lines and a made-up-for-fun
  disclaimer. A region with an unanswered side shows no character. 162 Thai
  drafts await the owner's review.

## [2.60.0] — 2026-09-27 (APP_VERSION 121)

### Changed
- **The care notice is a slim strip that can be closed** (the owner: "make
  this smaller, like temporary banner that can be close"). On Home it went
  from a full screen of large numbers to about 120 px on a computer: the title,
  the self-check line, and the three numbers on one row. A close button hides
  it for the current visit only (sessionStorage); it returns on the next visit
  while the answers still cross the screening cutoff. The Mental page keeps
  the same strip without a close button, so the numbers always have a place
  that cannot be closed.

## [2.59.0] — 2026-09-27 (APP_VERSION 120)

### Changed
- **Donations, volunteering and single-use plastic are everyday answers**
  (the owner: "change these part as well", after learning and exercise in
  v118). Giving is six recognisable months, from "Nothing this month" and
  "Spare change in a donation box" to "A big gift, like sponsoring a child's
  schooling" (0, 50, 200, 500, 1,500, 5,000 baht); volunteering is six, from
  "None this month" to "Most weekends, or more" (0, 1, 3, 6, 12, 24 hours).
  Plastic is counted, not estimated: tick what a usual day brings from eight
  things (a shopping bag, a bag for food to go, a straw, a cup, a food box, a
  spoon or fork, a bottle, a wrapper), one piece each, or "None of these".
  Every scoring band has an answer that lands in it. The stored numbers and
  fields are unchanged; in the weekly review last week's answer comes back
  chosen, an off-step value as its own step and an unknown mix of plastic as
  one ticked line of its count. tests/activity-fields.test.mjs; tests/e2e.mjs
  ticks the plastic and picks a giving step.
- **The confidence badge is gone** from the results table, the aspect page
  and its parts (the owner: testers read "High" as a high score). The note
  that says defaults stood in for missing answers stays.
- **Answer boxes are two lines: the circle, then the words on one line**
  (the owner: "not too dense and too spacy"). Steps are still as wide as their
  words; the six-sentence questions (learning, giving, volunteering) sit in
  two rows of three, still lowest first, so a sentence has room.

### Needs review
- 30 new Thai strings in `th.js`, marked "v120, awaiting the owner's review".

## [2.58.0] — 2026-09-27 (APP_VERSION 119)

### Fixed
- **A return visit no longer waits on the network** (the owner: "sometime it
  took like 5-10s to load"). The service worker was network-first: every
  visit asked the network for the page and each of ~50 modules before using
  the complete copy it already held, so a weak phone signal became the wait.
  Measured with the worker installed: 2 s at one second a request, and never
  opened (20 s) on a connection that stalls. It is now cache-first from one
  release's whole copy: the same visits open in about 0.02 s, stalled or not.
  The server was never the problem (0.2-0.5 s a request; a first visit loads
  in about 0.45 s).
- New releases still arrive. After the page is up, one small request asks
  which release is live, past the worker and the CDN; a newer one installs
  in the background as a whole copy (the install is now all or nothing, so
  half a release is never served). The page moves to it at once if nobody
  has touched it yet, otherwise on the next open. localhost stays
  network-first for development. tests/return-visit.test.mjs.

### Changed
- **Answer boxes are one line on a computer** (the owner: "I don't want the
  box to be too large"). The radio sits beside its words instead of above
  them, and each step is as wide as its words need, so "Describes me
  completely" keeps one line next to "Not at all". The boxes are about half
  as tall. 62 of 67 answer rows are one line at 1440 px in both languages;
  the rest (six long WHO-5 answers, "Very much like me") wrap to two lines,
  still beside the radio. Phones keep the bottom-to-top list.

## [2.57.0] — 2026-09-27 (APP_VERSION 118)

### Changed
- **Weekly learning is one question with six everyday answers** (the owner:
  "a vague question that people doesn't measure these kind of number ... many
  user need to ask me about what they are to answer"). "How much of your week
  goes to learning something on purpose?", from "None" through "About one
  evening's worth" to "Like a part-time course, or more", each worth a set
  number of hours (0, 1, 3, 5, 8, 12) shown under its words.
- **Exercise is a painted week.** Three rows (hard, moderate, walking), each
  with examples of what counts, of seven days: tap a day or drag across
  several, and one day can hold more than one kind (the owner asked for
  "drag and paint so we can make multiple activities in a single day").
  Each painted kind then asks how long a usual session is, in steps from
  10 minutes to 2 hours or more. "None of these in my week" answers it as
  nothing.
- Both are in the journey and the weekly review. They store exactly the
  numbers the old boxes did, under the same fields, so scoring, drafts and
  backups are unchanged. In the review they start on last week's answer:
  the days painted last time come back where they were, and a value that is
  not one of the steps (an older typed answer, or Runaway's measured minutes)
  is offered as its own step, already chosen, so confirming it changes
  nothing. tests/activity-fields.test.mjs; tests/e2e.mjs paints the week and
  checks what is saved.

### Needs review
- 23 new Thai strings in `th.js`, marked "v118, awaiting the owner's review".

## [2.56.0] — 2026-09-27 (APP_VERSION 117)

### Changed
- **The answers read as a scale, lowest first** (the owner: "on the PC web
  ... order from low-high, left-right ... on the mobile phone ... from
  low-high, bottom-top"). On a computer a question's answers sit in one row of
  equal steps, the radio over its words, lowest on the left; they used to wrap
  onto a second row. On a phone they stack with the lowest at the bottom. Only
  the layout changed: the markup, tab order and screen reader still go from
  low to high.
- **The chosen answer is a soft tint of its region** (the owner: "the color is
  too dark and make the text hard to read"). It was near-black with white
  words; it is now the region's hue mixed with white, ringed in the hue, with
  the page's black ink (at least 7:1 in every region). The filled radio still
  marks it without relying on colour. tests/answer-scale.test.mjs holds all
  three.

## [2.55.0] — 2026-09-27 (APP_VERSION 116)

### Changed
- **Each screen's code loads the first time it is shown** (the owner: "load
  only the code each screen needs"). On a phone profile (4G, 150 ms round
  trip, 4x CPU, local server), a first visit's Landing is drawn 0.7 s sooner
  in English (2.59 s to 1.85 s) and in Thai (2.84 s to 2.10 s), and half the
  script is downloaded (524 KB instead of 1,064 KB, uncompressed).
  - `view-loader.js`: app.js imports the core only; each screen is fetched on
    first use. A screen already loaded draws at once, so the language button
    and the review's ending, which re-render the current screen and act on it
    straight after, are unchanged. When fetches overlap, only the last screen
    asked for is drawn. A screen that cannot load says so in a toast.
  - The Landing is preloaded with the core, and once drawn it fetches the
    journey in the background, so "Start the journey" opens at once.
  - `ui.js`, the barrel of every screen, is gone, and with it app.js's only
    `?v=` (the screens never carried one; the service worker revalidates every
    module).
  - The Thai dictionary (54 KB compressed) loads only for a Thai reader. It
    loads at the top of `i18n.js`, before any module that translates as it
    loads, and `lang-preload.js` starts it with the core for a returning Thai
    reader. The language button fetches it on first use, starting when the
    pointer or focus reaches the button.

### Fixed (found while building this, never released)
- With the dictionary loading first, app.js runs after DOMContentLoaded for a
  Thai reader, and the app did not start. It now starts at once when the page
  is already parsed, and registers the service worker the same way.
- Two quick presses of the language button while Thai was downloading both
  switched to Thai. Each press now flips the language wanted, and a switch
  lands only if it is still wanted. tests/e2e.mjs checks it.

### Needs review
- One new Thai string in `th.js`, "This page could not load. Check your
  connection and try again." (โหลดหน้านี้ไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง),
  marked "v116, awaiting the owner's review".

## [2.54.1] — 2026-09-26 (APP_VERSION 115)

### Changed
- **The first visit is faster** (the owner: "the web took a bit long to load").
  Measured on a phone profile (4G, 150 ms round trip, 4x CPU), the Landing is
  drawn about 1.3 s sooner (3.9 s to 2.6 s on a local server) and the first
  visit downloads 1.4 MB instead of 2.6 MB. Repeat visits were already fast
  (0.2–0.4 s, from the offline cache).
  - `index.html` preloads all 49 modules app.js imports, so they arrive
    together instead of one import level at a time (five levels deep), and
    preloads the first screen's two fonts (Anton and Inter).
    `tests/load-speed.test.mjs` fails if the list and the import graph drift.
  - The Landing's eight card photographs and the three-photo band are lazy
    `<img>`s instead of background images, so 1.1 MB of photographs no longer
    downloads before anyone scrolls. They look the same; none was seen on
    screen before it had loaded.
- Re-encoding the photographs was tried and dropped: 0% saved as JPEG and
  10–30% as WebP, for a visible cost on detailed pictures.

## [2.54.0] — 2026-09-26 (APP_VERSION 114)

### Added
- **The pills lean toward the pointer, as on humanmade.co.jp** (the owner's
  call). On a laptop, a pill under the pointer slides and tilts toward it and
  grows a little, its label and dot lagging a step behind; it springs home when
  the pointer leaves. This is the prototype's magnetic pills, with its tuning
  unchanged (`views/magnet.js`, bound once on `#page`).
  - It never runs on touch or under reduced motion, and never on a choice: the
    journey's answers and Side by Side's picker (the still selector) and
    disabled pills stay put.
  - The label is wrapped in `.pill__in` on the first hover, so the markup a view
    renders is unchanged and the pill keeps its exact size.

## [2.53.0] — 2026-09-26 (APP_VERSION 113)

### Changed
- **The call to begin is on the Landing's first screen** (the owner's call):
  "Start the journey" (or "Continue the journey") now sits under the star and
  LIFE BALANCE INDEX, in the dark pill. The two lower buttons stay.
  `heroMarkup` takes an optional `cta`.
- **The menu's Start opens the assessment** (the owner's call). Before the
  journey, Start led to the Landing, beside a separate "The journey". Start now
  opens `#/journey`, and the Landing's link is "About".

### Needs review
- One new Thai string in `th.js`, "About" (เกี่ยวกับ), marked "v113, awaiting
  the owner's review". "The journey" is no longer used and is removed.

## [2.52.6] — 2026-09-26 (APP_VERSION 112)

### Fixed
- **The week of the journey said "Reviewed this week."** The journey counts as
  that week's measurement, so the Weekly Review is not due until the Monday
  after, but its page said the review was done, over an empty list of past
  reviews, to someone who had never done one. With no reviews yet it now says
  "Your first review opens on {date}."

### Needs review
- One new Thai string in `th.js`, marked "v112, awaiting the owner's review".

## [2.52.5] — 2026-09-26 (APP_VERSION 111)

### Fixed
- **The journey could not be finished on `http://`.** The site answers on
  plain http as well as https, and a page there is not a secure context:
  `crypto.randomUUID` does not exist, so Complete Assessment threw and Home
  never came. Ids now come from `getRandomValues` (`secure-context.js`
  `shortId`), which every page has, and a page on plain http is moved to
  https before anything runs. Local development hosts stay on http.
- **A backup could only be restored after the whole journey.** Import lived
  on Profile alone, so after Reset Data, or in a new browser, the only way to
  a backup was thirty screens of answers it then replaced. The Landing now has
  "Restore from a backup".
- **Clearing the name in Profile saved "Guest" without a word.** It now says
  "Enter a name."
- **An empty friend code said codes start with "LQ1-".** It now says
  "Paste a friend's code first."

## [2.52.4] — 2026-09-26 (APP_VERSION 110)

### Fixed
- **A cleared Weekly Review box was saved as 0.** A blank (or letters, which
  a number box hands over as blank) became `Number("") === 0`, so clearing
  the sleep box recorded no sleep. Every review box is now required, and
  `submitWeeklyReview` skips a blank as a backstop.
- **Enter submitted the whole form.** In the journey it jumped ahead to the
  first unanswered screen with "answer every question"; in the Weekly Review
  it submitted every screen from the first. Enter in a box now presses that
  screen's Next.
- **The Re-assessment could be taken again and again,** +40 points each time,
  by opening `#/checkin` by hand. Before one is due the page now says when it
  opens and asks nothing, and `submitCheckin` refuses it.
- **The Weekly Review lost everything on a reload.** It now keeps a draft,
  for the week it was typed in, with the screen you were on.
- **The journey resumed on the wrong screen.** Its draft saved the screen
  only when something was typed; it now saves it on Next and Back too.
- **A blank pledge target silently became the default** (and an out-of-range
  one its nearest bound). Goals now says what is wrong.
- **Side by Side accepted your own code,** and re-adding a friend with the
  same scores did nothing without a word. Both now say so.
- **An emoji at the 20th character of a name was cut in half** in comparison
  codes. Names are now cut by characters, not UTF-16 units.
- **Profile took an age of 30.7 and saved 31** (the level moved with it).
  Age is whole years, in Profile and in the journey.
- **The in-depth assessment's messages sat at the bottom of the page,** out
  of sight of the section being saved, and a straight-lined section lost its
  draft before being sent back. Each section now has its own message, and
  keeps its answers until it is accepted.
- **Tap targets under 44px** on touchscreens: the footer links, the source
  folds and the skip link.

### Changed
- **The answer limits now match what each box prints beside it** (the
  owner's choice): height 100-250 cm, weight 25-300 kg, sleep 0-16 h,
  vegetables 0-15, water 0-10 L, exercise minutes 0-600, learning 0-80 h.
  They were looser in `validation.js`, so Profile accepted a height of 90.

## [2.52.3] — 2026-09-26 (APP_VERSION 109)

### Fixed
- **The language button left the questions in the old language.** The
  journey's questions, screen titles, region names and facts were built once
  when the page loaded, so pressing ไทย / EN mid-journey redrew the screens
  with the old language's text (Home and the aspect pages kept old region
  names too). They are now rebuilt on every language change (`onLangChange`
  in `i18n.js`). The switch also keeps whatever is half-typed and the
  screen you are on (`views/lang-carry.js`): before, the Weekly Review went
  back to its first screen with last week's numbers, the journey could drop
  back a screen, and unsaved Profile, runway, birthday and friend-code edits
  were cleared. Found by a tester.
- **An age outside 15-100 was saved without a word.** Since 2.52.2 turned off
  the browser's form check, nothing held the journey's age to its range, and
  150 was saved as 100. The app's own check now stops it at Next.

## [2.52.2] — 2026-09-26 (APP_VERSION 108)

### Fixed
- **Complete Assessment did nothing** at the end of the first-run journey
  when any answer had a decimal (a weight of 65.5, a height of 170.5). The
  browser's own form check rejected it, since a number box with no `step`
  takes whole numbers only, but the field was on a hidden screen, so it
  dropped the submit without a word. The journey form and the in-depth
  runway form are now `novalidate`: the app's own check, which accepts
  decimals and runs over every screen on submit, is the only judge. Found by
  a tester.

## [2.52.1] — 2026-09-26 (APP_VERSION 107)

### Changed
- **The guideline checks fold** on the aspect pages that have them (Physical,
  Mental), at the owner's request: the closed fold shows "Guideline checks"
  and one chip per verdict with its count ("Below guideline ×2"), so the
  result is visible and cannot be read as a rank; the explanation, each
  check and the sources open under it. Mental on a phone 2,510px → 2,130px,
  Physical about 2,240px.

## [2.52.0] — 2026-09-26 (APP_VERSION 106)

Shorter on phones, with the maps the owner approved on 2026-09-26: a long page
loses the reader before the bottom, and whatever is down there goes unseen.

### Changed
- **The aspect page** (phone 2,900px → 1,790px; laptop 2,500px → 1,750px, for
  The Market): the emblem and the region's name sit on the region's
  photograph at the top, instead of the emblem on its own band and the
  photograph as a strip four sections down (`plate` in `topMarkup`). Under
  the photograph: the grade, the score, where it stands with its two-word
  band, and how sure it is. Where it stands is said once; the gauge keeps
  only its exact figure. What the aspect covers, a letter grade's sentence
  and the percentile's definition join the reasoning and sources under "How
  this is worked out"; a missing grade keeps its reason open. "Measured, not
  scored" folds. The trend is one strip of the last four weeks, oldest to
  newest, and the re-measure note is one sentence.
- **Home on a phone** (3,470px → 2,860px): the eight aspects are a
  two-by-four grid of tiles (emblem, name, score on its bar, grade), all on
  one screen, instead of eight tall rows; the standing sentence stays on each
  aspect page. Where to start and Recent use a smaller icon and two lines.

### Removed
- The orphaned string "Weekly snapshot", and the aspect page's unused
  `.gauge-caption` and `.benchmark-method-line` styles.

## [2.51.0] — 2026-09-26 (APP_VERSION 105)

Goals, Side by Side and the aspect pages are compact, with the section maps
the owner approved on 2026-09-26: they are opened every week, so they read at
a glance, as Home has since 2.50.0.

### Changed
- **A short top instead of the full-screen hero** on all three: the mark
  beside the page's name (`topMarkup` in `views/stage-page.js`); a tap on
  the mark still bursts.
- **Goals** (laptop 5,130px → 1,910px; phone 7,200px → 3,010px): the top
  carries the one-line explanation and the weekly review button (the separate
  "Graded weekly" panel is gone); your pledges sit two to a line; the catalog
  is one row per pledge type you do not have yet, instead of a tall card for
  every type including the ones already added.
- **Side by Side** (laptop 6,210px → 2,590px; phone 7,090px → 2,660px): the
  top says "Not a ranking. Where you differ, not who is ahead." (the separate
  panel is gone); the shared star comes first; the eight aspects are one table
  (population average, you, then everyone in the order added) instead of eight
  cards. The comparison codes lead while no one is added, and once someone is
  they go last, folded under "Share or add a code".
- **The aspect page** (laptop 6,240px → 2,500px; phone 5,740px → 2,880px):
  the top holds the emblem, region, grade and score, where it stands, what
  the aspect covers and how sure the score is, replacing the hero, the typed
  "Standing" panel and the separate grade block. The standing section keeps
  the gauge and the grade line open; the grade's reasoning, the benchmark
  notes and the sources fold under "How this is worked out". Components are
  rows, the photograph is a strip, the trend drops its repeated icon tiles,
  and how the aspect is re-measured joins the suggested focus.
- New copy, with Thai: "How this is worked out", "Share or add a code".

### Removed
- Orphaned strings: "Standing", "{n} out of 100.", "What it measures",
  "Graded weekly".

## [2.50.1] — 2026-09-26 (APP_VERSION 104)

### Changed
- **Side by Side says "share", not "lay over".** Its section label is now
  "Ray by ray" (was "Over each other") and the picker's spoken label "Whose
  star shares yours" (was "Whose star to lay over yours"), with Thai, to match
  the split rays of 2.50.0.
- **Home's pledge wall is a strip.** One row of stickers about 200px tall on a
  laptop (was a 550px wall of eight per column), three stickers per column,
  drifting 120 prototype px instead of 420; each column starts above the strip
  by more than it drifts, so no gap opens at the top.

## [2.50.0] — 2026-09-26 (APP_VERSION 103)

Your star is symmetric, and Home is compact. Both with the owner's approval
on 2026-09-26 (star option A, and the section map below).

### Changed
- **Your star keeps one shape.** It was the radar of your scores, so its
  outline went lopsided whenever the scores were uneven. It is now always the
  same symmetric eight-point star (tips on the rim, valleys at S1's depth),
  and each ray fills in gold from the centre to its score, like a gauge. The
  geometry lives in `chart.js` (`starOutline`, `starRay`), and Home, Side by
  Side and the share card all draw from it.
- **Side by Side shares one star.** Two symmetric outlines laid over each
  other would be identical, so each ray is split down its middle: your side
  in gold, theirs in ink, with the population average dashed across every
  ray. Picking someone else slides their side of each ray to its new level.
  The note under it says so (new copy, with Thai).
- **Home is compact** (laptop 10,470px → 2,480px; phone 9,920px → 3,830px):
  - *Top*: your star beside the Balance Index, its band and standing, your
    strongest region and the one asking for more, then your name, level and
    points. It replaces the full-screen hero, the "This week" headline and the
    "You" panel, which said the index three times. A tap on the star still
    bursts the eight regions' motifs (not beside the care notice).
  - *To do*: every action in one list; once the week's review is done it ends
    with when the next opens, replacing the separate check-in panel.
  - *Your eight aspects*: one row each (emblem, region, score, a bar with the
    population average ticked, standing, grade) instead of eight tall cards;
    a row opens the aspect page, which keeps the full card. The in-depth offer
    is one row under them: it argues for more accurate scores, so it still
    comes after the scores (tests/layout.test.mjs).
  - *Where to start*, then *Recent*, in tighter rows.
  - The photo band is gone from Home; the region art stays on each aspect page.

### Removed
- Orphaned strings: "This week", "Go deeper", "This week's check-in",
  "A few questions,", "and your star moves.", "Start check-in".

## [2.49.1] — 2026-09-26 (APP_VERSION 102)

Fixes from a five-way review of the whole redesign (R1–R6): accessibility and
leftovers. Nothing looks different: a before/after screenshot comparison of
eight routes, the menu and the journey, on a phone and a laptop in both
languages, is pixel-identical.

### Fixed
- **The language button's spoken name contains the word it shows.** It was
  always "Switch language / เปลี่ยนภาษา", so a voice-control user saying "click
  ไทย" or "click EN" matched nothing. It now reads "Switch language: ไทย" or
  "เปลี่ยนภาษา: EN", and the shown word carries its own `lang`, so a screen
  reader speaks it in the right voice.
- **Field errors are read with their field.** Weekly Review, Profile and the
  pledge catalog marked a bad field invalid (or not at all) without linking the
  reason, so a screen reader said "invalid" and nothing more. A shared
  `markField` (views/instrument-forms.js) now wires and unwires the error, and
  keeps any `-note` caption the field already points at.
- **The friend-code error is announced.** Its text was written while the
  element was still hidden, which a live region does not announce.
- **Heading order.** The journey's screen titles and the ending's region name
  are `<h2>` under the header's `<h1>` (they skipped to `<h3>`), and the
  menu's "Aspects" and "You" group titles are headings, not paragraphs.

### Removed
- The bare `header {…}` rules in index.css, desktop and phone. `.site-header`
  overrode all of them but one: `justify-content: space-between`, which now
  lives on `.site-header` itself.
- A stale "Radar chart + legend" comment, and the README's radar chart, bottom
  tab bar and `ui.js`/`chart.js` descriptions.

## [2.49.0] — 2026-09-25 (APP_VERSION 101)

The redesign, sixth and last release (R6 of [docs/redesign-build-plan.md](docs/redesign-build-plan.md)):
the screens the prototype never drew, with the section-to-content map the
owner approved on 2026-09-25 ("Approve map").

### Changed

- **The Re-assessment** is a text page's head, then the journey's mission
  panels: one per aspect it re-scores (the Still Water, the Commons, the
  Workshop), the region and its emblem on the left and the questionnaires on
  the right, in the region's wash. One page and one Complete pill, as before.
- **The in-depth assessment** is the same head, then one panel per aspect,
  each with its own Save pill and, once done, an In-depth mark beside the
  region. The runway figures stay under Finance as their own form.
- Neither page moves: every panel is quiet, so the answer pills do not rise.
  The forms, ids, drafts, validation and handlers are unchanged. The
  submit-error line is the journey's sticky message.
- **Privacy** (`privacy.html`) is a text page in the frame: the wordmark, the
  labelled sections and the footer, still with no script at all. Every
  sentence of the statement is kept.
- **Every screen is full-bleed.** The old centred column and the `bleed`
  switch in `app.js` are gone.

### Removed

- About 680 lines of `index.css` that no screen used any more: the old back
  link, the onboarding card, the radar legend, the Side by Side table, the
  old dashboard grid, banners, suggestions and action cards. A screenshot of
  every redesigned page, phone and laptop, English and Thai, is pixel-identical
  before and after.
- The retired Thai strings "MONTHLY RE-ASSESSMENT" and "IN-DEPTH ASSESSMENT".

## [2.48.0] — 2026-09-25 (APP_VERSION 100)

The redesign, fifth release (R5 of [docs/redesign-build-plan.md](docs/redesign-build-plan.md)):
the rest of the map, with the section-to-content map the owner approved on
2026-09-25 ("Approve map").

### Changed

- **Side by Side** is a long page: your star, the comparison codes, then your
  star and one other person's laid over each other with the population
  average dashed behind. Picking someone slides their star into the new shape
  in the same time whoever is picked. One card per aspect lists the average,
  you, then everyone in the order they were added, each marked against the
  average; never sorted, no totals. Removing someone asks on the page first.
  A share button opens the same card as Home's.
- **The share card** is the prototype's poster: LIFE BALANCE / INDEX, your
  star as a die-cut sticker that drops in and springs flat as the sheet
  opens, and the names in two columns of four. Still drawn by the canvas, so
  Share and Save give the same image; the same three detail levels.
- **Your year**: YEAR and your level, when the year closes and the weeks
  left, this year's points, what moved and the years filed as dated lists, and
  the day your year turns at the end.
- **Profile** and **Methodology** are text pages with no motion. Profile keeps
  every field, the connected apps, the reduce-motion switch and backup,
  restore and erase. Methodology keeps its full text; two lines that pointed
  at the retired Home radar now point at Side by Side's dashed star.
- **Lumi** speaks from the header's star: a small panel with the tip for your
  lowest aspect and a link to it. It settles in and the tip types itself (a
  quiet region's tip arrives whole); Escape, a press outside, the menu or a
  new route closes it.
- New sheet: `css/more.css`. New module: `views/lumi.js`.

### Removed

- The floating Lumi bubble, its avatar, its per-route typewriter and its
  phone fold-away (`views/assistant.js`, the code in `app.js`, the CSS in
  `index.css`) and the page padding that cleared it.
- `renderRadarChart` from `chart.js`: nothing drew the on-screen radar any
  more. `chart.js` keeps the labels, the axis order and `radarPoints`.
- The old share sheet's CSS in `index.css`.

## [2.47.0] — 2026-09-25 (APP_VERSION 99)

The redesign, fourth release (R4 of [docs/redesign-build-plan.md](docs/redesign-build-plan.md)):
the weekly loop, with the section-to-content map the owner approved on
2026-09-25 (Body split into two screens).

### Changed

- **Aspect pages** are long pages on their region's wash: the emblem and
  score, the standing typed in, what the aspect measures (grade, confidence,
  guideline checks, estimate notes), the percentile gauge with its sources,
  one card per component, the region's photograph, the weekly snapshots as a
  dated list (replacing the SVG trend chart), suggested focus, and how the
  aspect is re-measured. The Still Water and The Commons, and the Mental page
  beside the care notice, stay still.
- **The Weekly Review** asks one region per screen in the journey's panel:
  The Market, The Highlands (moving, then day to day), The Workshop, The
  Crossroads and The Wildwood. The next region's photograph wipes over between
  regions; errors are checked per screen; Back keeps answers; connected-app
  pre-fills stay on their boxes. Submitting ends on one screen where every
  reviewed region bursts, listing the score shifts, pledges met and points.
  Done for the week, the past reviews are a dated list.
- **Goals**: your pledges as die-cut stickers that stick on, every pledge type
  as a card with its own target box (lowest-graded aspects first), and
  removing a pledge asks on the page instead of in a browser pop-up.
- The dated news list moved to `views/news.js`; the shared long-page styles
  (news list, score and meter, secondary pill, stickers, care notice) moved
  to `css/stage-page.css`. New sheet: `css/weekly.css`.

### Removed

- The review's reward pop-up and "Weekly review saved" toast (the ending
  replaces them), `renderTrendChart` in `chart.js`, and index.css's reduced-
  motion block, which held only the pop-up.

## [2.46.0] — 2026-09-25 (APP_VERSION 98)

The redesign, third release (R3 of [docs/redesign-build-plan.md](docs/redesign-build-plan.md)):
Home.

### Changed

- **Home replaces the Overview dashboard.** Top to bottom: the care notice
  (only past the screening cutoff, and still), your star (the radar shape of
  your scores) with the Balance Index, the strongest region and the one asking
  for more, the Balance Index band with your name, level and points, the
  to-do list (review, re-assessment, backup, birthday), the eight aspect cards
  with score, average, grade and standing, a photo band, recent reviews and
  re-assessments, where to start, your pledges as stickers, the in-depth offer
  and this week's check-in.
- The Landing and Home share one set of page sections
  (`views/stage-page.js`, `css/stage-page.css`).

### Removed

- The ring-to-radar ceremony (`views/ceremony.js`) with its Play and Skip
  buttons, the labelled radar card, and `views/moments.js`.

## [2.45.0] — 2026-09-25 (APP_VERSION 97)

The redesign, second release (R2 of [docs/redesign-build-plan.md](docs/redesign-build-plan.md)):
the Landing and the journey.

### Added

- **The Landing.** Anyone who has not onboarded sees it at every route: the
  lockup (move the pointer and it follows; tap the star and it bursts), the
  mission line typing in, how it works, the eight regions as cards, a photo
  band and a call to start. The call reads "Continue the journey" when a draft
  exists. The journey itself lives at `#/journey`.
- **The progress star** in the nav pill fills one point per region completed
  and reads "n / 8".

### Changed

- **Every journey question sits in the mission panel**: the region's emblem
  and count on the left, the question typing in on the right, on the region's
  own wash. Answers are pills that rise in when their item opens; pressing
  one moves every option the same way.
- **The chapter ending** wipes the region's photograph up, then bursts its
  stars and motifs from the emblem. Quiet regions (and reduced motion) skip
  both.
- The motion budget is now "the motion modules ≤ 20 KB gzipped" (owner
  decision); they measure about 15 KB.

### Removed

- Tug-the-ring and the journey ring (`views/tug.js`, `views/journey-ring.js`),
  the glint titles, the Lumi caret, the dealt recap cards and the full-screen
  region light-up.

## [2.44.0] — 2026-09-25 (APP_VERSION 96)

The redesign, first release (R1 of [docs/redesign-build-plan.md](docs/redesign-build-plan.md)):
the frame of the approved prototype around the screens the app has today.

### Changed

- **A burger menu replaces the bottom tab bar.** It opens a dark panel from
  the left while the page slides aside, and every line starts as small gilt
  stars that turn into letters, all finishing together. It reaches Overview,
  the Weekly Review, Goals, Side by Side, the eight regions' aspect pages,
  Profile, Your year, Methodology and Privacy & Data. While it is open the page
  behind is inert; Escape closes it and hands focus back to the button.
  Reduced motion (the device setting or the in-app switch) shows the letters
  and the menu at once. Before onboarding it offers only the journey and
  Privacy, since every other route would re-render the journey.
- **The header** is the Anton wordmark (LIFE BALANCE INDEX in both languages,
  with the translated name for screen readers), the language button, and on a
  wide screen the quick links to the four main screens. Profile moved from the
  header into the menu. The header stays at the top while the page scrolls.
- **The footer** is a white card with the star over the stacked wordmark, the
  Privacy, Methodology and Source links, and "Stored only in this browser".
- **The Anton font is bundled** (18.6 KB, Latin only, SIL Open Font License,
  `assets/fonts/OFL-Anton.txt`) and precached, so nothing loads off-origin.
- The frame's styles live in their own sheet, `css/frame.css`.

### Removed

- The tab bar, its icons and the icons' hop (`hopTabIcon`): the first of the
  Phase 3-4 moments retired screen by screen, as the plan decided.

### Tests

- The browser flows navigate through the menu. A new e2e flow checks the
  menu: inert page, stars that all land, whole Thai graphemes, Escape and
  focus, and the reduced-motion path. The phone check now asserts that the
  menu button stays in reach on a long page, where it asserted the tab bar did.

## [2.43.0] — 2026-09-24 (APP_VERSION 95)

Phase 4 of the interactive-web plan, third release: the share card as the
map. With it, Phase 4's three releases are all in.

### Changed

- **The shared card's shape is the Lumi Star.** The reader's shape on the
  story card is drawn as the score-stretched star (symbols.md S1), in gold:
  each point reaches exactly where the chart puts that score, so the grid
  still reads true and the card cannot disagree with the dashboard, and the
  valleys between the points share one base. A valley never reaches past the
  points beside it, so a very low score cannot fold the star inside out.
- **The preview assembles the map.** When the share sheet opens, the star's
  points grow out in radar order and then the names and scores arrive (about
  1 s). Only the preview moves; the image that is shared or saved is always the
  finished card, and a toggle pressed mid-way shows the finished card at once.
  With reduced motion the preview is simply the finished card.
- The legend's "Your scores" swatch is the star's gold line.

## [2.42.0] — 2026-09-24 (APP_VERSION 94)

Phase 4 of the interactive-web plan, second release: the final ceremony.

### Added

- **The ring unfolds into the radar.** The first time the dashboard is seen
  after the journey, the Aspect Radar plays once as it comes on screen: a ring
  stands where the journey's ring was, the reader's shape takes over from it,
  each region grows to its score in radar order while the grid blooms to full
  size, and one burst of stars ends it. It takes about 1.5 s, the same for
  everyone.
- **Play and Skip.** Play in the radar card's header replays it at any time;
  Skip shows while it plays and lands the radar at once. Neither is offered
  with reduced motion, where the radar is simply there.
- **Quiet beside the care notice.** When the dashboard shows the mental-health
  notice and hotlines, the radar card sits right under them, so there the
  ceremony never plays by itself and never bursts (non-negotiable 4). Play
  still works for a reader who asks for it.
- `tests/ceremony.test.mjs` (the scene against the real `chart.js` radar) and
  a new section of `tests/moments-e2e.mjs` (a calm reader and a reader shown
  the notice).

## [2.41.0] — 2026-09-24 (APP_VERSION 93)

Phase 4 of the interactive-web plan, first release: the art set.

### Added

- **Region emblems on every chapter ending.** Each region's illustration sits
  beside its name on a cream tile and arrives with the ending's burst. The app
  copies are 224 px WebP, 4-11 KB each (the budget is 20 KB), trimmed from the
  masters by `docs/identity/make-app-emblems.mjs`. They are sized before they
  load, so nothing shifts, and they are precached for offline use.
- **The sprite sheet**, `assets/sprites.svg` (4 KB of a 25 KB budget): the
  Lumi Star, the glint and the eight region motifs, each drawn once. The tab
  icons, the glints and the new star beside the app's name all use it.
- `tests/art-set.test.mjs` holds the asset budget: `motion.js` at most 6 KB
  gzipped, the sprites at most 25 KB and each emblem at most 20 KB. It also
  checks that the sprite's motifs match the chapters' and that every sprite
  reference exists.

## [2.40.0] — 2026-09-24 (APP_VERSION 92)

Phase 3 of the interactive-web plan, third release: tug-the-ring. With it,
Phase 3's three releases are all in.

### Added

- **Tug-the-ring.** On the first onboarding screen and on the final "every
  region lit" ending, the ring can be dragged: it follows like a rubber band
  (never more than 60 px), and past 90 px of finger travel it lets go, bursts
  eight gold glints and springs home. Let go sooner and it just goes home. A
  tap, Enter or Space bursts too.
- It is never offered on a screen with questions, and not at all with reduced
  motion, where a button that did nothing would only be in the way. Its label
  says what it is, in English and Thai.

## [2.39.0] — 2026-09-24 (APP_VERSION 91)

Phase 3 of the interactive-web plan, second release: the chapter opening.

### Added

- **The region's name is spelled in glints.** On a chapter's first screen,
  each letter appears as a small gold sparkle and then turns into itself.
  Letters are split by grapheme, so a Thai cluster such as "ที่" stays one
  letter, and each word stays on one line.
- **Lumi's star caret.** The chapter's theme line is revealed a letter at a
  time with a sparkle riding at its end; then the sparkle arcs up into the
  ring's marker, which pulses once.
- Both play only when you arrive by moving forward, and the rendered page is
  already the finished title and line. Screen readers read each text once,
  whole, from a hidden copy; the letter-by-letter copy is hidden from them.
  With reduced motion nothing moves.

## [2.38.0] — 2026-09-24 (APP_VERSION 90)

Phase 3 of the interactive-web plan, first release: the journey moments.
Everything moves toward markup that is already final, and with reduced motion
(the device setting or the Profile switch) nothing moves at all.

### Added

- **A region lights up when its chapter ends.** Its arc on the ring brightens,
  the marker settles onto the arc's end, and eight gold glints burst from the
  ring. The Still Water and The Commons are quiet zones: no burst there.
- **The recap is dealt as cards**, one line at a time, and the fact card turns
  over last. It plays only when you arrive by moving forward; arriving by Back
  or on a resume, the ending is simply there.
- **The neutral settle.** The ring now moves one small step per item
  answered, and its marker springs to the new place. The motion depends only
  on how many items are answered, never on which point was chosen; a browser
  check compares the lowest and highest answer frame by frame.
- **Tab icons.** Overview is the Lumi Star; Weekly Review, Goals and Side by
  Side borrow the line motifs of The Lookout, The Workshop and The Commons.
  The chosen tab's icon hops once. On phones the icon sits above the label
  and the bar is 58 px tall.
- `views/moments.js` (the scenes) and `tests/moments-e2e.mjs`, a browser check
  run in CI that drives time by hand, with motion and with reduced motion.

### Fixed

- **The chapter ending showed the region count one lower.** On the card headed
  "Region complete" the ring read 0 / 8 with its arc two-thirds full, while
  the screen before it already read 1 / 8. The ending screen now completes
  its chapter.

## [2.37.0] — 2026-09-24 (APP_VERSION 89)

Phase 2 of the interactive-web plan (`docs/interactive-web-plan.md`): the
motion foundation. Nothing in the app animates differently yet; this is the
ground Phase 3's journey moments stand on, plus one visible setting.

### Added

- **A Reduce motion switch on Profile.** It can only add reduction: with the
  device already asking for less motion the box shows checked and cannot be
  cleared, and says why. It applies at once, with no Save, and is kept per
  device (`lbi_reduce_motion`), like the language, so a restored backup does
  not carry another screen's setting. The toast, Lumi's typewriter and the
  smooth scrolls all honour it, and so does the sheet, through a
  `data-reduce-motion` attribute on `<html>`.
- **`motion.js`, the motion core.** It has an injectable clock and four ways
  to move (`loop`, `animate`, `spring`, `follow`), plus `scrub` and the house
  curve. Every one of them throws unless the caller names a reduced path. The
  spring integrates at a fixed 1/240 s step, so it lands in the same place at
  30 and 120 fps. Rewritten from the approved Phase 1 prototype with its
  review's HIGH finding fixed: abort signals now combine correctly on engines
  without `AbortSignal.any` (Safari before 17.4).
- **`views/motion-mount.js`, the lifecycle.** One mount is live at a time, and
  `renderActiveTab` ends it before drawing the next route. `runScene` renders
  the finished markup, then parks, then plays, as three separate steps.
  `writeMotionStyle` is the only style-write path for motion: it refuses
  anything but transform and opacity, and any element inside an answer group
  or the mental-health notice.
- **The seven motion guards** (`tests/motion-guards.test.mjs`) and a CI
  frame-budget check (`tests/motion-budget.mjs`): p95 frame under 34 ms at a
  4x CPU throttle, best of three. `tests/dom-stub.mjs` gained a hand-driven
  clock and a log of every style write, which also sees `style["left"]` and
  `cssText`.

## [2.36.0] — 2026-09-24 (APP_VERSION 88)

The onboarding fix queue parked since the two-sided UX review, plus three small
fixes the interactive-web plan (`docs/interactive-web-plan.md`) wants landed
before any motion work touches the same files.

### Fixed

- **A half-finished form no longer disappears on every release.** `readDraft`
  discarded any draft whose `v` differed from `APP_VERSION`, and that number
  moves on every shipped change, so a reader part-way through the 85-answer
  baseline lost it to a one-line CSS fix. Drafts are now stamped with
  `DRAFT_SCHEMA`, which is bumped only when a release changes what a saved
  answer *means* (a scale re-valued, items reordered). A new question is not a
  reason to discard: every form validates before it submits.
- **A resumed reader lands on the first screen with anything unanswered.** It
  used to be the saved step, clamped, which with drafts now surviving releases
  could put a reader past a question added since. The clamp's comment described
  a v80 draft that could no longer arrive; it now describes what it guards.
- **Chapter recaps never state answers the reader did not give.** `highCount`
  treated an unanswered item as "no", so five blanks read "Of five statements
  about money, 0 described you well." It now returns null unless every item
  was answered, and every recap drops that line. The same rule reaches the
  weekly-movement line (all six activity fields or nothing) and "No money and
  no hours" (only when both were given as zero).
- **Onboarding is navigable with a screen reader.** Next and Back move focus to
  the new screen's heading instead of dropping it to `<body>`, and the error
  line is `role="alert"` and unhidden before its text is written.
- **Lumi's typewriter keeps Thai tone marks on their consonant.** It typed with
  `charAt`, one UTF-16 unit per tick; it now types graphemes (`graphemes()` in
  `i18n.js`, `Intl.Segmenter`).
- **Full-height boxes fit phones with the toolbar showing.** Every `100vh` now
  has a `100dvh` override.

### Changed

- **Fonts: about 580 KB of duplicate files removed.** Inter and Source Serif 4
  are variable fonts, and each weight file was a byte-identical copy. They are
  now one `@font-face` per subset with a `400 700` weight range; the service
  worker precaches two font files where it cached seven.

## [2.35.0] — 2026-09-17 (APP_VERSION 87)

Four fixes from a two-sided UX review of the onboarding journey — one reviewer
briefed to argue what works, one to attack it, each required to name the weakest
part of its own case. These are the four the critic found that were mechanical
enough to fix together.

### Fixed

- **The instrument title was printed twice, and in Thai it was printed twice in
  two languages.** The engine prints the screen's `<h3>` from `screen.title`,
  and `instrumentBlock` printed the name again — but the value reaching the
  engine came from `views/journey.js` with **no `t()`**, while the block's copy
  had one. So a Thai reader met `CFPB Financial Well-Being Assessment` as the
  largest text on the page with `แบบประเมินสุขภาหะทางการเงิน (CFPB)` underneath it, on
  thirteen of the twenty-one answering screens. All fourteen Thai titles already
  existed and were good; this was one missing `t()`. The paragraph could not
  simply be deleted — `renderCheckin` stacks `instrumentBlock()` with no heading
  of its own, so there it is the only title — hence a `heading` parameter that
  defaults to true and which the journey passes false. Also recovers about 40px
  above the fold on every instrument screen.
- **Answered questions sat at roughly 2.4:1.** `.q-answered` was
  `opacity: 0.62`, which composited the option labels and the legend to about
  **half** the 4.5:1 floor the card veil next door is held to, on all eight
  region backgrounds. The `:hover` / `:focus-within` rules that restored them do
  not exist on a touchscreen, so on a phone most of the questions on a screen
  sat there permanently rather than transiently. There is no headroom to dim
  text here at all — `--color-text-secondary` already measures 4.65:1 over the
  darkest art — so the "settled" cue now rests on things that are not text: the
  chapter-hue left border, and the radio controls, which WCAG 1.4.11 holds to
  3:1 rather than 4.5:1.
- **The ring count was off by one for the whole journey and never reached
  8/8.** `Math.max(0, chapter)` used the in-progress chapter index as the count
  of chapters completed, so the ring read **0 / 8** on the screen whose card is
  headed "Region complete", and **7 / 8** on the final screen, whose recap reads
  *"Every region on the ring is lit."* For the only quantitative progress signal
  in a thirty-screen flow, reaching the end is the one thing it has to do. The
  arc now fills to the brim on the ending screen too, so the count, the arc and
  the card agree.
- **The footer Methodology link was dead during first run.** `#/methodology`
  resolves through `initializeApp`, which re-renders onboarding while
  `!onboarded`, so clicking it changed the hash and nothing else — and it is the
  link a hesitant reader reaches for before handing over eighty-five answers
  about their income and their mood. `app.js` had already caught and hidden
  `btn-profile` for exactly this reason and left this one wired. Hidden now,
  restored once onboarding finishes.

### Notes

- **Why the Methodology link is hidden rather than wired.**
  `renderMethodology` replaces `#main-view`, which is where the onboarding
  mount lives, so making the link work as-is would throw the reader out of the
  flow mid-assessment. Letting someone read the methodology **before** starting
  is worth doing and is its own change. "Privacy & Data" beside it is a static
  page and works throughout, so the trust path is not closed.
- `regionsComplete` is extracted and exported from `views/journey-ring.js` so
  the off-by-one can be tested without a DOM.
- Four new guards in `tests/journey.test.mjs`, all verified biting: dimming the
  answered fieldset again, restoring the ring count to the chapter index,
  printing the instrument title twice, dropping the `t()` around it, and
  unhiding the footer link each fail the specific test written for them and
  name the reason.
- 635 unit tests (+4).

### Still open from the same review

- The resume recap can state answers the reader never gave — resuming into a
  chapter ending with that instrument unanswered renders *"Of five statements
  about money, 0 described you well."* `highCount` cannot distinguish
  unanswered from lowest.
- `showScreen` never moves focus, so a keyboard user loses it on all 29
  advances, and `#ring-status` is byte-identical between screens inside a
  chapter, so nothing is announced.

## [2.34.0] — 2026-09-16 (APP_VERSION 86)

### Fixed

- **Every Likert scale now runs least-first.** Five of the twenty-five
  instruments painted their options most-first while the other twenty opened on
  their least end: onboarding **CFPB** ("Describes me completely" and "Always"
  on the left) and **WHO-5** ("All of the time"), and in the deep assessment
  **CFPB-10**, **Rosenberg** ("Strongly agree") and **CFC-12** ("Extremely
  characteristic of me"). All five were reordered, so the leftmost radio is the
  lowest frequency, quantity or agreement everywhere in the app. Reported
  directly: *"they are all order from high to low. In the common sense, describe
  more or always represent high frequency… we should make the it order from low
  to high."*
- **The clash that cost real data was in The Still Water.** `views/journey.js`
  asks **ST-5 and WHO-5 on consecutive screens**, and the second stem ties them
  together — *"Five more, about the same stretch of time."* ST-5 opened on
  "Rarely / Not at all" and WHO-5 on "All of the time", so a reader who had just
  answered five items where the left end meant LEAST met five more, on the same
  subject, where it meant MOST. Anyone answering by position rather than by
  reading anchors — which is most people by item forty — inverted their own
  mental-health score, and nothing downstream could detect it.
- **CFPB taught the wrong rule first.** It is the first Likert screen in the
  journey, so a reader's opening lesson was "leftmost = maximum" and then twelve
  of the remaining thirteen onboarding instruments contradicted it.

### Notes

- **No score moves.** Option values live in `{ v, l }` pairs and
  `collectInstrument` reads the VALUE of the chosen radio, so reordering the
  array changes paint order only. Every raw sum, clinical threshold, published
  norm and stored baseline is untouched, and no migration is needed. Verified by
  the whole suite passing with one literal changed.
- **This deviates from the printed form of four instruments**, deliberately. The
  official WHO-5 opens on "All of the time", the CFPB worksheet on "Describes me
  completely" and Rosenberg's original on "Strongly agree". A printed form is
  read one sheet at a time; this app asks fourteen instruments in one sitting,
  and within-app inconsistency produces mis-clicks that no norm can correct for.
  What actually makes a score comparable to its norms — anchor wording and point
  count — is unchanged and still guarded by `tests/instrument-fidelity.test.mjs`.
- **Straight-line detection is unaffected.** `isStraightLined` compares option
  POSITIONS, and every mixed-keyed instrument had all of its scales in the
  reversal set, so positions shift uniformly. Two tests carried the old
  first-option values as literals and were updated; `tests/state.test.mjs` now
  derives the pattern from the data so the next reordering cannot leave it
  stale.
- **`tests/scale-direction.test.mjs` is new** and is why this stays fixed. It
  enumerates the least anchor of every scale in both banks and fails if any
  scale opens on something else — or ENDS on a least anchor, which is the
  backwards case. Verified biting: restoring WHO-5 to its printed order fails
  three of its four tests, naming the instrument and the reason. The
  enumeration is deliberate friction, so a new instrument cannot be added
  without someone stating which end is least.
- **`CFC-12` is worth a second look.** The app administers it on five points
  where the published CFC is seven, so its scale already deviates from source
  independently of this change.
- 631 unit tests (+4: the new scale-direction file).

## [2.33.0] — 2026-09-16 (APP_VERSION 85)

### Changed

- **The region art is now the page background, not a banner inside the card.**
  Each chapter paints its illustrated scene across the whole viewport, behind
  and around the card, and the card floats on it translucent so the art reads
  through. The `region-plate` band added in v84 is gone. Requested directly:
  *"I want the images on the background not as a banner (the background should
  be instead of the banner)."*
- **The eight images were re-derived full-frame**, 1280px on the long edge at
  their native 3:2, replacing the 1024x400 band crops. A band crop used as a
  `cover` background on a 375px phone scales to 812px tall and shows only the
  middle ~18% of the width — unusably zoomed. 1.24 MB for the set, each under
  180 KB.

### Fixed

- **The header and footer had no veil over the art.** Both are transparent by
  default, so their text was landing directly on an illustrated background:
  the footer links measured **1.07:1** against the darkest tile of The Market
  where 4.5:1 is the floor for small text, and the brand in the header ran
  1.39:1 to 2.44:1. Effectively invisible. Both now take the same translucent
  white as the card. This is the trap in a full-bleed background — the card is
  the surface you think about and the page chrome is the one that breaks.

### Notes

- **Why the card veil is 0.86 and cannot be opened further.** Compositing white
  at that opacity over the darkest 1/256th tile of each of the eight images:
  `--color-navy` clears 10.0:1 and `--color-text-secondary` (the stems and
  helper lines, at small sizes) clears 4.80:1. At 0.82 the secondary ink falls
  to **4.47:1** and fails. So there is almost no headroom to show more art
  without darkening the ink, which is why it is a test rather than a comment.
- **Node has no JPEG decoder**, so each image's darkest tile is recorded in
  `assets/regions/contrast.json` with the byte size it was measured from. The
  size check is what makes the record trustworthy: replacing an image without
  re-measuring fails the suite instead of silently shipping unreadable helper
  text over a darker picture.
- The art layer is a `position: fixed` pseudo-element rather than
  `background-attachment: fixed`, which is broken or badly janky on iOS Safari.
  The region holds still while the form scrolls over it.
- The per-chapter `wash` still paints `<body>` underneath the art. That is what
  shows while the JPEG decodes and permanently for a reader who blocks images,
  so a region keeps its colour identity either way.
- **On a phone the art is atmosphere, not a picture.** The card is 91% of a
  375px viewport, so the art reads as two slivers at the edges plus a faint
  wash through the card. That is a consequence of putting text over art, not a
  bug; the desktop view is where the scenes are actually legible.
- 627 unit tests (+1 net: the veil-contrast guard and the art-is-a-background
  guard added, the plate-placement guard removed with the plate).

## [2.32.0] — 2026-09-16 (APP_VERSION 84)

### Added

- **Each chapter now opens on an illustrated plate of its region.** A wide
  painted band at the top of the arrival screen — the market, the terraced
  climb, the mirror-calm lake, the long table, the workbench, the crossroads,
  the summer wood, the lookout — above the region rule in that chapter's
  colour. Eight images, `assets/regions/*.jpg`, precached with the shell.

### Notes

- **Why a plate and not the painted page background originally asked for.**
  Measured on the real layout: the card is 77% of the viewport on a 1280px
  desktop and **91% on a 375px phone**, at 88% opacity, so a painted page
  background shows as two 16px slivers on a phone, dimmed to 12%. The plate is
  the one placement where the art is fully visible on every device — and
  because nothing is asked to sit on top of it, it sidesteps the contrast
  problem that made the page wash a pale tint rather than the saturated hue.
- **The plate is on the arrival screen only**, bound to the same flag as the
  theme line. An illustrated book prints the plate where the chapter opens, not
  again on every page of it; and at 128-190px tall on all 21 content screens it
  would push the first question below the fold on a phone. The region is still
  carried continuously by the page wash and named on every screen by the banner.
- **The art is AI-generated and two of the eight are known off-brief.** The
  Highlands came back grass-green against its declared teal `#3fa796` — a 69°
  hue drift, which leaves it 10° from The Wildwood, so two regions currently
  read as the same colour. The Lookout came back as a night scene rather than
  blue hour: mean luminance 131 against The Still Water's 211. Both are wired
  as-is to get the band tuned against real art; replacing either is a drop-in
  file swap with no code change.
- **0.73 MB for the set**, band-cropped to 1024x400 JPEG from 10.3 MB of source
  PNGs. The sources stay out of the repo. `tests/journey.test.mjs` fails if a
  chapter has no plate, if a plate file is missing, if one exceeds 200 KB, or if
  one is absent from the `sw.js` precache — that last being a defect that works
  perfectly online and shows a blank band offline.
- 626 unit tests (624 + two guards).

## [2.31.1] — 2026-09-15 (APP_VERSION 83)

### Fixed

- **Releases were not reaching anyone already using the app.** `/sw.js` is
  served through a CDN with `Cache-Control: max-age=14400`, answering
  `cf-cache-status: HIT`. The browser's service-worker update check fetched
  that cached copy, found it byte-identical to the worker it already had, and
  installed nothing — so the previous worker went on answering every request
  from its own precache while the HTML from the edge already asked for the new
  version. v82 deployed correctly (`version.js` served `82`, `views/journey.js`
  served all eight washes) and was invisible in the browser: v81 JavaScript
  under v82 HTML, for up to four hours per release.

  The service worker is now registered at `./sw.js?v=${APP_VERSION}`, which is
  a new URL on every release and so has nothing for the CDN to hit, with
  `updateViaCache: "none"` closing the browser-side half of the same hole.
  `tests/consistency.test.mjs` fails if either is reverted — the symptom of
  that regression is "the deploy did nothing", which surfaces days after the
  commit responsible.

### Notes

- **This does not fix the CDN rule.** `/sw.js` should be served `no-store`; the
  versioned query is what makes a release land while it is not. Until the rule
  changes, a browser holding the old worker needs one unstick: unregister the
  worker in devtools (Application -> Service Workers -> Unregister) and reload.
  `localStorage` is untouched by that, so no assessment data is lost.

## [2.31.0] — 2026-09-15 (APP_VERSION 82)

### Added

- **Each chapter now repaints the whole page in its own colour.** A region wash
  on `<body>`, crossfading as the reader travels, so crossing from The Market
  into The Highlands is a visible change of place. Declared per chapter as
  `wash` in `views/journey.js` beside the existing `hue`.
- **A region banner on every answering screen**: the region number, its name,
  and — on the chapter's first screen only — its theme line, over a rule in the
  chapter's colour with a code-drawn motif (coins, a ridgeline, ripples, two
  figures, a ladder, a signpost, a tree, a star over the horizon).
- **The chapter's colour on answered questions**, so the accent marks the
  reader's own progress rather than only decorating a header.

### Fixed

- `assets/lumi.png` was missing and the app 404'd on it, which failed both the
  smoke and E2E suites. Restored as a 256px placeholder derived from
  `assets/lumi_current_design/warm.png` — the 1254px source is 2.0 MB for a
  56px circular avatar in a PWA that precaches every asset.

### Notes

- **Why the page is a pale tint and not the chapter's hue.** The literal reading
  of full-bleed region colour is the page painted in the saturated hue with
  light text on it, and it fails on contrast: white on the finance gold
  `#d9a441` is 2.2:1 where small text needs 4.5:1, and three of the eight hues
  are that bright. The page takes a light tint, the ink stays navy at 7:1 or
  better on all eight, and the hue carries the rule, the motif and the answer
  states. `tests/journey.test.mjs` computes the real ratio for every wash
  against `--color-navy` parsed out of `index.css`, so a deeper wash fails the
  suite rather than the reader.
- The wash is removed on submit. Leaving it on would tint the dashboard with
  whichever chapter happened to be last.
- 623 unit tests (620 + three guards: wash contrast, motif is path data and not
  markup, exactly one arrival screen per chapter).

## [2.30.0] — 2026-09-11 (APP_VERSION 81)

### Changed

- **Onboarding is eight chapters on a ring, not six form pages.** Nothing about
  what is *asked* moved: the same 85 required inputs, the same 14 instruments
  administered at their published wording and their published five-point scales,
  the same field ids, the same submitted payload. What moved is the partition
  and the pacing.

  The old shape asked for 85 answers across 6 pages — 12, 14, 10, 12, 17 and 20,
  with the two heaviest last — and gave nothing back inside a page. The only
  feedback a reader got was `Step {n} of 6`, which advanced roughly once every
  four minutes. Three defects followed: six pages is too coarse to register as
  progress and too dense to feel quick, the load rose toward the end where
  attention is thinnest, and the reader supplied all 85 answers before the app
  said anything about any of them.

  It is now **30 screens** — 22 carrying questions, 8 chapter endings. One
  instrument, or one small group of related numbers, per screen. Within an
  instrument, items are revealed one at a time: the reader sees every question
  they have answered plus exactly one they have not.

  `views/onboarding.js` is now an engine that knows how to reveal an item,
  advance a screen and light a region; the new `views/journey.js` is the content
  it renders. The split is what will let the deep assessment and the monthly
  review adopt the same answering language without copying any of the writing.

- **The progress bar became a ring of eight regions** (`views/journey-ring.js`).
  The bar measured how much form was left. The ring measures how much world is
  lit: eight arcs in `RADAR_KEYS` order, so completing the circuit is completing
  the assessment and the shape being built is the shape the dashboard shows
  afterwards. Arc length is screens completed and never score.

  It also stops claiming what it cannot know. The bar printed "About 5 minutes
  total" on all six steps — the same sentence whether the reader was four
  seconds in or four minutes. The ring says which region they are in and how
  many of the eight are done.

### Added

- **A chapter ending after each of the eight regions**: a recap of the reader's
  own answers, and one cited fact about the world. The recaps are arithmetic on
  what the reader typed — three single-use items a day is about 1,100 a year —
  and the facts are the fourteen sources verified in v80 and inventoried in
  `docs/chapter-facts.md`, each linking out to its publisher behind a folded
  disclosure.

  **Descriptive, never evaluative, and this is load-bearing.** No ending shows a
  score, a grade, a percentile or a rank. `docs/research/usability-test-plan.md`
  already worries whether testers "answer ST-5 and UCLA-3 honestly, or begin
  optimizing their score"; a rank shown at chapter 1 would be read by someone
  about to answer chapters 2 through 8, and every number downstream of it would
  be contaminated. The verdict stays at the end, where it cannot reach back.

  Nothing is lost by the constraint. The ending that tells a reader they threw
  away roughly 1,100 pieces of plastic last year is a better beat than one that
  tells them they are in the 62nd percentile.

### Fixed

- **`classList` and `dataset` on `tests/dom-stub.mjs` nodes.** The rewrite shows
  its first screen at render time rather than only on a draft restore, which
  means the view legitimately toggles `.d-none` on thirty screens. The stub's
  nodes had no `classList`, so that read as a view bug when it was a stub gap.

### Notes

- **`geb` item 5 still credits a 25°C air-conditioning set-point** while
  Thailand's own energy authority recommends 26–27°C (`SOURCES.dedeSetpoint`).
  Recorded in v80 and still not acted on: the item is app-authored and therefore
  changeable, but it is a scoring input and moving it belongs in its own change
  with its own migration reasoning.

## [2.29.0] — 2026-09-09 (APP_VERSION 80)

### Changed

- **The runway figures left onboarding for the in-depth assessment.** v79 made
  Liquid Savings, Committed Monthly Outflow and Money You Send to Family
  optional and left all three on step 1. A tester read them there anyway and
  called the step confusing, which is the right verdict: optional made them
  skippable, not less out of place. Three questions about a household's cash
  position still arrived inside the mandatory gate, on the step whose own header
  promises the answers will be "compared against real population benchmarks",
  and none of the three is compared against anything. They are not scored, and
  round 11 declined **permanently** to rank the runway for want of a published
  distribution.

  They now sit in the **in-depth assessment** (`#/deep`), in the Finance card,
  and remain on the **Profile page** as before. Both are pages a reader chose to
  open.

  **This reverses v79's "considered and rejected".** That entry rejected the
  deep page on the grounds that it is a structure for scored questionnaires —
  radio items, aspect-scoped — and that unranked numeric fields would mean
  building a new page type into it. The objection was right about the structure
  and is answered rather than overruled: the figures are a **separate form**
  with its own save button, not items appended to an instrument. Nothing about
  them reaches `submitDeepAssessment`. They award no XP, verify no aspect, move
  no score, and cannot be blocked by an unanswered Likert item. What changed is
  the evidence — a tester found the onboarding placement confusing, and that
  outranks the tidiness of leaving them where they were.

  Two consequences worth stating:

  - **New users are never asked at onboarding**, so their coverage flags come
    back false and the Finance page shows its invitation instead of a runway
    row. That is the v79 machinery working as designed, not a regression.
  - **Existing saves are untouched.** Anyone who already entered the figures
    keeps them, their runway row, and their provided flags.

- **The boxes render blank rather than pre-filled with a zero.** On the deep
  page a stored `0` means either "I have nothing I could reach this week" or
  "nobody ever asked me", and pre-filling the second as a `0` would put a
  statement about a reader's finances into a box they never filled in — the
  same defect v79 fixed on the Finance page's runway row. A value shows only
  when the coverage map says it was actually given. Saves that predate the
  flags read as *unknown* rather than *missing* and keep their values, matching
  the `inputAnswered` convention.

## [2.28.0] — 2026-09-07 (APP_VERSION 79)

### Changed

- **Onboarding stops requiring two numbers that score nothing.** Step 1 asked
  for Liquid Savings and Committed Monthly Outflow as `required: true`, which
  put two questions about a household's cash position inside the mandatory gate
  in front of the entire app — before the reader had seen what the app does
  with a single figure they had typed.

  Neither reaches a score. Both feed `runwayMonths` and nothing else, and round
  11 declined **permanently** to rank the runway for want of a published
  distribution. Meanwhile the step's own header line promises the answers will
  be "compared against real population benchmarks", which for these two is not
  true and cannot be made true.

  They are now optional, and invited again on the **Finance page**, in the
  "Measured, Not Scored" card where the runway is actually printed and the
  reason for asking is on screen beside the ask.

  Considered and rejected: moving them into the deep assessment. `DEEP_INSTRUMENTS`
  is validated questionnaires — radio items, aspect-scoped, scored. Two unranked
  numeric fields there would mean building a new page type into a structure whose
  purpose is scoring.

- **Silence stopped being reported as a zero.** This is the part of the change
  that needed care rather than the part that was asked for. Making the fields
  optional gave `liquidSavings: 0` a second meaning: it had been "I have nothing
  I could reach this week", and it is now also "I did not answer that".
  `runwayMonths` sees 0 either way and returns 0 months, so the naive version of
  this release would have printed **"Runway: 0 months"** — a sentence about a
  reader's finances that the reader never said — to everyone who skipped the box.

  The row is now withheld unless the coverage map says both inputs were actually
  given. Both, not just the numerator: skipping the outflow box while filling in
  family support leaves a denominator that is only part of what cannot be
  skipped, and an understated denominator **overstates** the runway, which is the
  direction that tells someone they are safer than they are.

  Saves made before coverage flags were captured read as *unknown*, not as
  *missing*, and keep their row — on those releases the fields were required, so
  their owners did answer. Same convention `inputAnswered` already used.

### Fixed

- **The onboarding help text no longer points at a box that is not there.** It
  opened "The second box is what you cannot skip in a month", and `.grid-2`
  collapses to a single column below 600px — so on a phone there was no second
  box. That definition now sits in the outflow field's own `note`, where it needs
  no positional reference, and reuses the string `views/profile.js` already
  carries for the identical input.
- **It also stopped rendering as a heading.** The paragraph used `.onb-why`, the
  class each step's own header line uses, so it read as a second heading
  mid-form. It now uses `.onb-note`, which shares `.profile-note`'s declaration
  — the same role in the same kind of place.
- The third sentence (not scored, no published distribution) duplicated
  `views/methodology.js` at greater length; compressed to one clause.

### Tests

- The `family-support` drift guard was **re-anchored, not weakened**. It matched
  the deleted sentence; the copy it protects moved rather than disappeared, so
  the guard moved with it and now reads the outflow field's note. It reads the
  note specifically rather than the whole field block, because the block now
  carries a source comment that discusses family support by name — a guard over
  the block would fail on a comment while a real regression in the user-facing
  string went unnoticed.
- Seven tests added. Each was **verified to fail against the defect it
  describes** before being kept: restoring `required: true` trips the gating
  test, removing the coverage check trips three, and putting "family support"
  back in the outflow note trips the drift guard.

## [2.27.0] — 2026-09-07 (APP_VERSION 78)

Round 16 is the first release driven by a review of the app's **design** rather
than its numbers. Four reviewers looked at the creative surface from four
directions; where they agreed, they agreed that the design was arguing against
the product. An app whose whole claim is care about what it knows was setting
its one unsourced figure in the largest type it owns, and had never written a
line of CSS for the language most of its readers use.

Nothing here changes a score. Every change is about what the app shows, how
large it shows it, and in what order.

### Added — Thai typography

- **A Thai serif.** `--font-serif` read `'Source Serif 4', 'Sarabun', Georgia,
  serif`, and Source Serif 4 is subsetted to Latin — so every Thai heading
  skipped it and landed on Sarabun, the same **sans** that `--font-sans`
  resolves to. Both typographic roles were one role, and the serif/sans
  contrast this design is built on was a Latin-only feature. Maitree now ships
  alongside Sarabun (both Cadson Demak, designed to sit together), so
  Maitree:Sarabun in Thai is the pairing that Source Serif 4:Inter is in Latin.
  Because both faces are subsetted by `unicode-range`, one stack serves both
  scripts and resolves correctly inside a mixed run.
- **The first `[lang="th"]` rules in this stylesheet.** Leading goes to 1.75
  on `body` and on the twelve prose rules that declare their own, because Thai
  stacks vowels above the base consonant and tone marks above those, and at
  1.55 those marks sat in the descenders of the line above. Headings go to 1.6
  — looser than the Latin default, tighter than the Thai body. All thirteen
  rules that track for Latin are reset to `normal`, including the `-0.01em`
  that `.brand h1` was applying to the app's own name.
- **`familySupport`**, its own profile field. See below.

### Changed — the phone fold

- **The mobile card reordering now actually runs.** It had a fallback rule at
  specificity (0,2,0) and six specific rules at (0,1,0), so the fallback
  out-specified every rule it was meant to back up: all six cards resolved to
  `order: 90`, tied, and flex fell back to DOM order. The block comment
  describes fixing exactly the layout the block was still producing. Measured
  at 375×812, the radar — "the point of the app" — has moved from y=861 to
  y=376, and now sits entirely inside the first screen.
- **The in-depth assessment offer moved below the scores**, from y=376 to
  y=2842. Its sentence is "go deeper for more accurate scores", which above the
  scores is an argument about numbers the reader has not been shown yet. It is
  now the only card in its stack, so on a phone it renders at full height
  (161px) rather than demoted to the 77px compact row it got when it sat behind
  another prompt — at the foot of the page there is nothing for it to compete
  with.
- **The assistant's speech bubble folds away on a phone** after a 9s dwell that
  starts when the sentence finishes arriving, and returns on a tap. It is
  `position: fixed` and full-width there, so it sat permanently on top of
  whatever was scrolled under it — measured at y=645..734, covering the level
  badge, the points bar and the name. Widening the viewport after a fold
  un-folds it on the next tip, so a resized window cannot strand a hidden
  bubble for the rest of the session. The artwork, the character and the
  dialogue are untouched.
- The mental-health banner is deliberately **unchanged**. It renders only when
  WHO-5 or ST-5 crosses the concern threshold, and for that reader hotlines
  above the fold is the right call.

### Changed — the epistemic hierarchy

- **The Balance Index is no longer the largest type in the product.** It held
  `--text-4xl`, 2.6rem/41.6px, while the cited percentiles it is built from sat
  at 12px grey. It is this app's own harmonic mean, captioned two lines below
  as "not a published measure". Demoted to `--text-2xl`; `--text-4xl` is
  deleted, having had no other user.
- **The aspect header leads with the letter grade**, a `--text-3xl` serif glyph
  with its band label under it, and the 0-100 composite is secondary beneath.
  The letter is read off the cited percentile; the score is this app's own. The
  glyph drops the chip's fill, border and pill — a 30px filled green block
  would read as a trophy, which is the one thing a population comparison must
  not look like.
- **The percentile's indicative range is now drawn**, as a bracket under the
  gauge rail, with an `aria-valuetext` so a screen reader gets it too. The
  range says how precise the estimate is, and in text form it was the smallest
  thing in the block. The numeric line underneath is unchanged — this is an
  addition, not a replacement.

### Changed — family support is no longer filed as a bill

The committed-outflow question read *"what you cannot skip in a month — rent,
loan repayments, **family support**, bills"*. So money a reader sends to their
parents entered this model in exactly one place: inside a denominator that
shortens a runway. Social Contribution, meanwhile, scored donations to charity
and volunteering hours. For a reader practising กตัญญู, the largest transfer
they make to another household was a bill in the finance section and did not
exist at all in the section about giving.

It was never *subtracted* from a score — `runwayMonths` is reported and not
scored, and that has not changed. It was invisible.

- `familySupport` is now asked separately and is optional.
- The runway divides by `committedOutflow + familySupport`, because that money
  does not stop when income stops. **Additive with no schema bump**: a save
  written before the split keeps its runway to the baht.
- Social Contribution reports it as a **fact** — a formatted line, no bar, no
  weight, no percentile.
- It is **not** added to the Social Contribution score. Every published giving
  statistic behind that percentile measures donations to organisations and
  formal volunteering; none asks about supporting parents. Scoring it would
  move a reader up a ranking whose population was never asked the question.
  Shown, named as giving, left unranked — the same call v77 made for
  Environment.

### Corrections to the review that prompted this release

- There is **no dark mode** in this app and no gold accent; the palette is warm
  paper, burgundy and navy. The `.text-gold` token is a leftover name.
- The refusals are **not** delivered only through `title=` attributes.
  `views/aspect.js` has carried a visible "Not ranked — on purpose" card, with
  the aspect's own reason, since the refusals were introduced.
- The mental-health banner is **271px**, not 540px.

### Tests

`tests/typography.test.mjs`, `tests/layout.test.mjs` and
`tests/family-support.test.mjs` are new. Between them they pin: that the serif
and sans stacks do not resolve Thai to the same face (verified to fail against
the v77 stack); that every Thai face ships and is precached; that the order
rules out-specify their own fallback; that the app's own composite is set
smaller than a sourced figure; that family support moves no score; and that the
committed-outflow question never files family support as a bill again.

595 tests pass, up from 568.

### Fixed after independent review

The four changes above were reviewed by an agent briefed to distrust this
release's own commit messages. It found nine real defects; all are fixed here,
and the claims it disproved are corrected above rather than quietly dropped.

- **The range bracket used to paint over the fill.** `.gauge-range` was
  absolutely positioned and `.gauge-fill` was not, so per CSS painting order
  the band landed **on top of** the fill and visually truncated the reader's
  own bar at `range.low` — a ten-percentile-point understatement on every
  `estimate` benchmark, on the one page whose purpose is reading that number
  correctly. It now hangs below the rail, where it cannot occlude anything.
- **The Thai leading reached no text at all.** It was declared on `html`, and
  `body` **declares** 1.55 — a declared value beats an inherited one whatever
  the ancestor's specificity. Moved to `body`, plus the prose rules that set
  their own. The heading rule was also making things *worse*: those headings
  inherited 1.55 and the first draft set them to 1.45.
- **A dead block with a false comment.** The "chips get room for a tone mark"
  rule re-declared the `line-height: 1.5` all five selectors already had.
  Deleted, with its comment.
- **The tracking reset missed `.confidence-badge`** — it shares a declaration
  with `.component-confidence` and only the second was listed, leaving the
  trust chip tracked to a Latin eye. There were thirteen such rules, not twelve.
- **The share card still drew Thai in the sans.** `story-card.js` repeats the
  serif stack by hand (canvas cannot read a custom property) and was still on
  the pre-v78 one, so the app's only outward-facing artefact contradicted the
  release.
- **Existing users could double-count family support.** v77 told people to put
  it *inside* committed outflow; v78 showed them an empty box and said nothing.
  The Profile page now warns, in both languages, to take it out of the box
  above first. "A save keeps its runway to the baht" was true only until the
  user touched the feature the release is about.
- **Family support could not be cleared once set.** Blank means "leave
  unchanged" for every numeric profile edit, which is right for income and
  wrong for the app's first optional money field — whose own placeholder says
  "leave blank if none". Someone who stops sending money home can now say so.
- **A folded bubble stayed folded on desktop.** The gate was phone-only; the
  state was global.
- **The `aria-valuetext` bypassed `percentileLabel()`**, so a screen reader
  heard "99 percentile" where the page printed "99th percentile", and in Thai
  lost the ordinal prefix the string is written around.

Also: `.prompt-stack-trailing` was dead and is gone; a `package-lock.json`
committed by accident is untracked and ignored (CI installs Playwright with
`--no-save` on purpose); and the profile page no longer puts three fields in a
two-column grid under a caption reading "These two".

Unrelated to the four changes and pre-existing: `tests/e2e.mjs` flow 2 waited
on `#tab-dashboard`, which is the tab **button** and is in the DOM the whole
time — so it waited for nothing and raced `renderDashboard`. It failed about
one run in three on this release and on v77 alike (measured 2 of 4 on v77, 1 of
3 on HEAD), which is the kind of intermittent red that trains people to re-run
CI instead of reading it. It now waits for a card the dashboard actually
renders. Five consecutive green runs.

**Six guards were rewritten because they were fake.** Four asserted on this
release's own source formatting — one of them required a *comment* to be
present, with the `//` load-bearing — and would have passed however the code
behaved. They now drive the real mutator, render the real view, or compare
structural facts; the three new CSS guards were each verified to fail against
the defect they describe. One of them had the same class of bug as the code it
checks: a comma-only selector split silently dropped the first selector of
every commented rule, which is exactly the selector it was written to catch.

## [2.26.0] — 2026-09-05 (APP_VERSION 77)

Round 15 asks a question the first fourteen rounds never did. Every previous
round asked **"who am I comparing this user to?"** — norm sourcing. None asked
**"am I asking the question the instrument asks?"** — instrument fidelity. This
release is the first pass of answers, plus three stale constants that no test
could see.

Scores move for existing users. That is the point: each change below corrects a
measurement, and a corrected measurement is worth more than a stable number.

### Fixed — instrument fidelity

- **ST-5 now asks the DMH's questions again.** `scoring.js` scores this
  instrument against the Thai Department of Mental Health's own published
  cut-offs (≤4 / 5–7 / 8–9 / 10+). Those bands were established against the
  DMH's exact Thai wording, so an item asking something else is scored on bands
  that do not describe it. Two of the five had drifted:

  - **Item 1** asked about trouble sleeping *"because of worry"* — an added
    causal attribution the original does not make — and had **dropped
    hypersomnia** (`หรือนอนมาก`), which is half of the published item. Someone
    who oversleeps under stress scored 0 on the item written to catch exactly
    them. Restored to `มีปัญหาการนอน นอนไม่หลับหรือนอนมาก`.
  - **Item 4** appended `ท้อแท้` (dejected) to the published `รู้สึกเบื่อ เซ็ง`,
    a heavier third state. Removed.

  The English items had been authored *from* the drifted Thai, so both languages
  moved. Items 2, 3 and 5 already matched and are now pinned.

- **UCLA-3 "How often do you feel left out?" asked a different construct in
  Thai.** It rendered as `ถูกทิ้งไว้ข้างหลัง` — left *behind*, which in Thai
  reads as falling behind others in life or status. That is social comparison,
  not loneliness. The composite is placed against England Community Life Survey
  bands collected on the exclusion reading, so the mismatch reached the
  benchmark as well as the item. Now `ถูกกีดกัน ไม่ได้เป็นส่วนหนึ่งของกลุ่ม`.

- **The Relationship Assessment Scale gets its published per-item anchors.**
  Hendrick labels positions A, C and E *differently for every item*; the app
  applied one generic `Very poorly … Extremely well` set to all of them. Three
  items were unanswerable as written, in both languages: *"In general, how
  satisfied are you with your relationship?"* was answered with **"Very
  poorly"**, and *"How much do you love your partner?"* with **"Extremely
  well"**. Five anchor sets now carry Hendrick's own A/C/E labels; the
  unlabelled B and D positions are filled plainly and marked as ours. Values
  stay 1–5 ascending, so **no stored raw sum moves**.

- **"Vigorous/Moderate/Walking Minutes per Day" is now "… on Each of Those
  Days".** `criteria.js` multiplies days × minutes for the WHO 150-minute
  check, so the field always meant "minutes on a day you did it" — but the label
  read as minutes per calendar day. Someone walking 30 minutes on 3 days
  entered either 30 or 13, **a 2.3× swing straight into a guideline check**,
  and at the extremes the error reaches 7×. IPAQ's own wording is "time you
  usually spend on one of those days". A worked example now sits under the
  field.

- **The vegetable field said "Vegetable/Fruit", the criterion behind it counts
  vegetables only.** `criteria.js` builds its check on the explicit premise
  that "this app asks only about vegetables, so the check is a strict one",
  while the label invited fruit and the aspect page said "veg portions" — three
  surfaces, two different questions. Label is now "Vegetable Portions per Day"
  and defines a portion (≈80 g).

### Fixed — three stale constants no test could see

Each is a number that must agree with a number in another file. All three
survived every existing test.

- **The deep CFPB-10 swap applied the pre-v69 weight.** v69 reweighted finance
  to 0.15/0.85; `deepAssessmentScore` kept **0.4**. Completing the full 10-item
  CFPB — the app's own *Verified* confidence tier — moved the score by less than
  half of what the same instrument moves at onboarding, so **the more evidence a
  user gave, the less it counted**. Both sites now read
  `FINANCE_WELLBEING_WEIGHT`.

- **Humanity's Future deltas applied the pre-v65 weight.** v65 added the sixth
  LFIS item and moved the per-term weight from 0.25 to 0.2. Both delta sites
  kept 0.25, **overstating every post-v65 user's weekly-review and profile-edit
  shifts on this aspect by 25%**. `scoring.js` carries a comment warning about
  exactly this failure mode — "the v64 grit removal showed what happens when a
  weight chain lives as a bare literal in more than one file" — and then
  contained the bug it warned about. New `lfisWeight()` helper, mirroring the
  existing `learningWeight()`, now serves the composite and both delta sites.

- **The giving-magnitude term was dead code.** `socialContributionBenchmark`
  read a connector-only monthly-income key that has never existed on a profile,
  so `share` was always `null` and the 0.4-weighted half of stage 2 **never once
  executed for any real user** — PTM alone drove every placement. The one test
  covering it set that key in its own fixture, manufacturing the field and
  passing on a shape production never produces.

### Changed — Environment is measured, not ranked

**The Environment percentile is removed.** It returned a 2–99 scale built from
exactly one published figure: a post-ban Thai average of ~3 single-use pieces
per day. No per-person distribution of Thai plastic use is published — the code
comment said so, directly above a seven-band ladder. The bands were not derived
from the anchor either: each midpoint was reverse-engineered to reproduce the
fixed percentiles the aspect used to return (90, 78, 64, 50, 34, 20, 10), so the
numbers came first and the justification second. Anchoring a right-skewed count
variable's *mean* at the 50th percentile also assumes mean = median, which for
this variable is false.

This follows `relationships` (v41) and `humanityFuture` (v64): **measure it,
show every real number, refuse the rank.** The plastic count, the GEB reading
and which side of the ~3/day average a person falls on are all still shown. The
aspect no longer carries a letter grade.

**Physical keeps its rank, and now says what part of it is an estimate.** Its
anchor is a *prevalence* — ~71% of Thai adults meet the 600 MET-min guideline —
which is a real split of the population at a cited threshold, enough to place a
person on the correct side of it. What one prevalence cannot support is the
precision of the curve around it: below the guideline the app assumes the
inactive 29% are spread evenly from zero, and above it a linear ramp saturating
at the 95th. Neither is published. That disclosure was a code comment where no
user could read it; it is now on the card.

### Changed — Finance is graded on its score, not on income alone

**The Finance letter grade ran on income at weight 1.0.** Grades derive from
percentiles, and `financeBenchmark.percentile` is the income rank and nothing
else — so while round 10 cut income from 0.6 to 0.15 of the finance *score*, the
number users actually read still ran on income alone. The app's two finance
numbers contradicted each other by construction, and round 10's own worked
example (3,000 THB/month, no debt, no money worry) scored **73 and was graded
F**. A zero-income retiree or homemaker got the same F, by construction.

Finance now grades off its composite score, mapped through
`relativeToPopulation` so the average person sits at 50 on the same axis the
grade bands read. The income percentile is unchanged and still on the card — it
has stopped being the answer to "how is my financial life going", which is the
question a letter grade is read as answering. Every other aspect still grades on
its percentile.

| profile | score | grade before | grade now |
| --- | --- | --- | --- |
| round-10 example: 3,000 THB, no worry | 73 | **F** | **B** |
| zero income, calm (retiree, homemaker, carer) | 70 | **F** | **B** |
| 200,000 THB, worst possible CFPB | 30 | **A** | **C** |
| 60,000 THB, good CFPB | 64 | A | C |
| median 12,900 THB, mid CFPB | 49 | C | C |

**Accepted consequence: nobody under 70 can reach an A in Finance.** The score
tops out at 85 (92 at 70+) because the CFPB conversion's own maximum is 82, and
85 maps to a B. This is pinned openly rather than fixed, the same treatment v76
gave the ceiling itself — fixing it would mean rescaling a published conversion
table so a number looks rounder. It is accepted on the grounds that the A it
replaces was mostly measuring income: under the old basis *any* income at or
above ~52,900 THB graded A regardless of debt, savings or distress, because
`incomePercentile` saturates at 99 from there up.

### Fixed — a code comment that understated its own rigour

`INCOME_LOG_SIGMA` carried the note "a typical wage dispersion; this is an
estimate, not published decile data", which describes a *derived* quantity as an
assumption. A review reasonably read σ as free and proposed raising it to ~0.85
to match a mid-0.4s Gini — which would have broken the model's match to the one
genuinely published number in it. The note now shows the identity, and
`impliedIncomeMean()` plus two tests make the calibration impossible to break
silently. No distribution parameter changed: no Thai **income** Gini (as
distinct from the consumption Gini usually quoted) could be verified against a
primary source, and round 8's rule forbids citing a secondary summary for a
displayed figure. `docs/research/round-15-income-dispersion.md` records the
arithmetic, the confound and what data would settle it.

### Fixed — defects found by independent review of this release

An independent reviewer was given the diff with instructions to treat the commit
messages and code comments as advertising rather than evidence. It confirmed the
ST-5, RAS and `lfisWeight` fixes against primary sources, confirmed the
Environment demotion is handled correctly by every consumer, and confirmed no
test was weakened to pass. It also found the following, all now fixed.

- **The Finance aspect page printed a flat self-contradiction.** The grade card
  used the shared copy — "{band} of {population}, from the population comparison
  below" — so a 3,000 THB earner saw **"Grade B — Top 30% of Thai workers, from
  the population comparison below"** four lines above **"Ahead of about 1% of
  Thai workers"**. The methodology page was updated when Finance moved onto its
  score; this far more prominent surface was not.

- **`GRADE_BANDS` labels are population claims, and Finance's new axis has no
  population behind it.** "Top 10%" / "Bottom 10%" are only true of a percentile
  against a cited distribution. The Finance grade is computed against
  `AVERAGE_ASPECT_SCORES.finance` — one synthetic reference person — so the app
  was making a *stronger* population claim on an axis with **zero** published
  anchors than the one it stripped from Environment for having only one. The
  reviewer was right that the two changes applied opposite standards.

  Score-based grades now have their own vocabulary — **Strong / Above typical /
  Typical / Below typical / Weak** — with the same letters and cutoffs. Every
  grade carries a `basis` field, `percentile` is `null` whenever the basis is
  `score`, and both render sites branch on it.

- **The grade tooltip printed a score as a percentile.** `gradeBadge` read
  `grade.percentile` unconditionally, so the dashboard showed "Top 30% of people
  like you (percentile 74)" to a user whose finance percentile is 1.

- **Reporting your income lowered your Social Contribution standing.** Switching
  on the dead giving-share term inverted it on its first run: a non-donor with
  an income on file got `share = 0` and lost 40% of measured intensity, while
  the same person with no income got `share = null` and kept all of it. A
  volunteer who gives time but not money scored **90 with an income and 99
  without**. It was also a double count — not giving money already decided the
  band in stage 1. The share now applies to donors only, which is what it was
  written to do. The v77 release notes described this change as switching on a
  dead term and said nothing about the penalty, because nothing tested the
  non-donor case; it is tested now.

- **The methodology page still said Environment was ranked**, in two places: the
  provenance table row (`rank: "band"`, documented as "placed *and* ranked
  inside the band") and the two-stage paragraph naming three aspects when only
  one still qualifies. A new test cross-checks every provenance row against what
  `getAllBenchmarks` actually returns, which is the guard that would have caught
  this.

- **`PLASTIC_BANDS` was dead code under a comment claiming it was live**, and
  the replacement's cut-points silently differ from it. Deleted.

- **`t(plasticBandLabel(pieces))` was a `t(variable)` call**, which
  `tests/i18n-coverage.test.mjs` documents as invisible to the i18n guard — a
  sixth band would have shipped untranslated with the suite green. Now literal
  `t()` calls.

- **The justification for not fixing the Finance ceiling had become false.**
  `tests/finance-scale.test.mjs` argued the 85 ceiling was harmless because
  "grades are unaffected entirely, since `gradeForBenchmark` reads the income
  PERCENTILE and never the score". This release invalidated that and left it
  standing. A stale reason for not fixing something is worse than none, because
  it reads as a decision someone already made.

- **`AVERAGE_ASPECT_SCORES.finance` became grade-bearing under a ±15 test
  tolerance** — enough drift to move a grade boundary silently. Its real value
  is 49; `averages.js` documented 54 and the test expected 53, both written
  before v76 removed the savings bonus. Corrected, and finance is now pinned
  separately to ±2.

- **The IPAQ clarification note reached one of six field instances.** Moderate,
  Walking, and all three fields in the *weekly review* — where they are
  re-entered every week — had none.

- **The UCLA-3 Thai fix was itself double-barrelled.** `ถูกกีดกัน ไม่ได้เป็นส่วนหนึ่งของกลุ่ม`
  paired two states in one item — the exact defect removed from ST-5 item 4 in
  the same release — and `ถูกกีดกัน` carries an active-discrimination sense much
  stronger than "left out". Now the single clause `ไม่ได้เป็นส่วนหนึ่งของกลุ่ม`.

- **The unranked explainer gave Environment the Relationships rationale**
  ("the published norms come from the wrong population"). Environment's figure
  is Thai; its problem is the absence of a distribution.

- **Both headline "stale constant" fixes had no behavioural test** — only
  regexes over source text, which cannot tell a right weight from a wrong one.
  Real assertions added in `tests/deep-carry.test.mjs` and
  `tests/weekly.test.mjs`; the regexes are kept but demoted in their own comment
  to drift guards.

### Known, still not fixed

- **Values stored under the old "Minutes per Day" label mean something
  different from values entered under the new one**, in the same column, with no
  migration. A user who re-reads the clarified label and enters a per-session
  figure where they previously entered a weekly average will produce a real
  ~2.3× jump in MET-minutes that the app scores, awards and charts as genuine
  improvement. Accepted deliberately under this release's "change freely, note
  it" rule; noted here because nothing in the app tells the user.
- **`gradeForFinance(0)` returns F rather than "not graded"**, because
  `DEFAULT_STATE.aspects.finance` is `0` and therefore finite, while the other
  seven aspects yield `null` from a missing basis. No reachable state was found
  where a real profile still has a finance score of 0, so this is a contract
  weakness rather than a demonstrated bug.

### Added

- `docs/research/round-15-income-dispersion.md` — the first round to ask an
  instrument-fidelity question rather than a norm-sourcing one.
- `tests/instrument-fidelity.test.mjs` — the standing guard the app did not
  have. Checks administered item wording and response scales against their
  published sources, in both languages, rather than checking scoring.
- Regression pins in `tests/consistency.test.mjs` for all three stale constants
  above, written as one class of defect: a number that must agree with a number
  in another file.
- Grade tests covering round-10's worked example, the income/distress inversion,
  and the accepted Finance A ceiling.

The methodology page's grading paragraph is updated in both languages: it
claimed grades come from the percentile "never from its 0-100 score", which is
no longer true of Finance.

### Known, not fixed in this pass

- **ST-5's response anchors** still share `Sometimes` / `Often` with three other
  scales, so the DMH's `เป็นบางครั้ง` cannot be expressed verbatim. The reason
  first given here — that `i18n.js` keys on canonical English, so this needs a
  unique English key — was true but was not a blocker, and an independent review
  called it correctly: the same release did exactly that for the RAS, five times
  over, a hundred lines away in the same file. The honest reason to defer it is
  that the residual is close to cosmetic: the shipped Thai
  (`แทบไม่มี / ไม่มีเลย`, `บางครั้ง`, `บ่อยครั้ง`, `เป็นประจำ`) is already
  semantically equivalent to the DMH's. It is a wording polish, not the
  remainder of a substantive break, and it was described as the latter.
- **The Thai instrument wordings are the app's own translations**, including for
  four instruments where a published Thai version exists (WHO-5 Saipanish 2009,
  PSS-10 and RSES Wongpakaran, GSE Sukmak 2002). `round-0-thai-norms.md` has
  recorded this since the first round; no user-facing screen discloses it.
- **The income distribution rests on one published number and one free
  parameter.** Not the defect it was reported as, and a worse one. See
  `docs/research/round-15-income-dispersion.md` and the corrected note in
  `benchmarks.js`: σ is *derived*, not assumed — σ = √(2·ln(15972/12900)) =
  0.6536 — so the median/σ pair reproduces the published LFS average wage
  exactly, and raising σ to 0.85 alone would have implied a mean of 18,513
  against a published 15,972. What is actually unanchored is
  `INCOME_MEDIAN_NATIONAL = 12900`, which has no cited source anywhere in the
  repo. The rank still saturates at 99 from ~52,900 THB upward; v77 at least
  removes the letter grade from that saturation.
- **The monthly check-in adds up to +3 points for having logged reviews**
  (`state.js`), which the methodology page's "never by flat per-log bonuses"
  does not cover.

## [2.25.0] — 2026-08-26 (APP_VERSION 76)

Round 14. **Backfilled 2026-09-07** — written from the commits, not from memory.

### Removed

- **The savings bonus, on three independently sufficient grounds.** Until v75
  `calculateFinanceScore` added `savingsBonus` — `savingsRate / 20`, capped and
  divided by 10, so 0 to +10 points — on top of a composite whose weights already
  summed to exactly 1.0, then clamped the total.

  1. **It double-counted.** CFPB item 4 is "I have money left over at the end of
     the month". `savingsRate` is derived in `connections.js` as
     `(income − expenses) / income` — the money left over at the end of the
     month. The same fact, asked subjectively at weight 0.85 and measured
     objectively as a bonus outside the weighting.
  2. **The structure is unprecedented.** No validated index adds an un-normalised
     term outside its composite. Checked against FinHealth, CFPB, OECD/INFE and
     the World Bank capability frameworks; recorded as a confirmed structural
     absence rather than a gap in the searching.
  3. **The 20% divisor was never published.** It traces to the 50/30/20 rule
     (Warren & Tyagi, *All Your Worth*, 2005) — a trade paperback. Institutional
     targets are all about savings **stock**, never monthly flow. In Thailand
     median net saving across income deciles 1–6 runs 0–5%, so the full +10
     landed mostly on people already scoring high on income standing.

### Changed

- Saving moved from `components` (a scored bar) to `facts` (a reported line),
  joining runway. It is **still collected and still shown** — it sets the savings
  goal target and pre-fills the weekly review — it is simply not scored.
- Reference profile's finance score 54 → **49**. Finance ceiling 95 → **85**
  under 70 and 99 → **92** from 70 up, so **Finance can no longer reach the
  app-wide cap of 99 at any age**. Pinned openly rather than fixed: the bonus was
  what used to close that gap, with points no instrument published.
- Balance Index cost is **one point** (98 → 97), small because
  `relativeToPopulation` reads the gap to the reference average and that average
  fell by 5 in the same release.
- `RULES.finance.savings` deleted rather than rehomed — rules are looked up by
  *component* key, so it became unreachable the moment saving stopped being one.

### Not done

- **Income was not touched.** The research recommended removing `income_standing`
  too; that is round 10's own finding, and round 10 already acted on it by cutting
  the weight 0.6 → 0.15.
- **Savings stock was not scored.** The FinHealth-style liquid-stock indicator was
  examined and declined **permanently** by round 11.

### Open question this leaves

Nothing the weekly review collects moves the finance score any more. The savings
pledge still tracks the rate and pays XP, but the aspect-shift loop that existed
in v75 is gone. Restoring it needs a published normalizer for something objective
in personal finance — which rounds 10, 11 and 14 have each failed to find, three
times, for three different quantities.

## [2.24.0] — 2026-08-26 (APP_VERSION 75)

**Backfilled 2026-09-07.**

### Added

- **A half-finished form survives a reload.** Onboarding asks 64 radio groups and
  25 fields over six steps, and until now a reload, a back-swipe, or a phone call
  that killed the tab took every answer and dropped the user back on question 1.
  The answers had never been anywhere but the DOM.

  `draft.js` writes a scratch copy to its own `localStorage` key on every `input`
  and `change`, and restores it on render — wired into onboarding, the monthly
  check-in, and each deep-assessment section (one draft per aspect, so submitting
  Mental cannot discard a half-finished Finance section). Cleared on successful
  submit: from then on `state.js` is the record, and a draft would be a stale
  second copy of assessment data.

  Kept **out** of the state schema, alongside `lifequest_share_prefs` and
  `lifequest_lang`: a draft has not been validated or scored and must never
  migrate.

### Fixed

- **The subtle bug this avoids**, and the reason `applyDraft` returns what it
  restored rather than a boolean: onboarding records which instruments were
  answered by listening for `input` and `change`, and setting `.checked` from
  script fires neither. A restore that did not report its work would leave a fully
  answered assessment recorded as **unanswered**, and every aspect page would show
  "estimated" confidence over real answers.
- Same class, second instance: restoring a "Coupled" relationship by setting
  `.value` fires no `change` either, so the RAS block would stay hidden and those
  items would never be asked. `syncCoupleBlock` is extracted and called after a
  restore.
- Drafts are **discarded rather than repaired** when the app version differs (v73
  added CIT Learning; a v72 draft would fill every block but that one and look
  complete), when older than 7 days, or when unparseable.
- `draft.js` registered in the service-worker `APP_SHELL` — without it the app
  breaks offline.

## [2.23.0] — 2026-08-25 (APP_VERSION 74)

Round 13. **Backfilled 2026-09-07.**

### Fixed

- **One donation stopped being scored in two aspects.** LFIS item 3 asked "I
  support or donate to causes addressing future generations' well-being". Giving
  is already scored at 0.4 of Social Contribution through PTM item 1 and
  `monthlyDonations`, so the same act was paid again at 0.1 of Humanity's Future.

  The overlap was **conditional rather than structural**, which is worse than it
  first looks. The pension v64 removed was one fact counted twice for everybody —
  at least uniform. Here it depended on *where the money went*: a monthly gift to
  a temple scored once, an identical gift to a children's fund scored twice. The
  double payment landed precisely on the users the aspect exists to credit.

  The replacement item measures the one future-directed behaviour nothing else
  scores — restraint toward a beneficiary who does not exist yet: *"I use less of
  something now so more of it is left for the people who come after me."*

### Disproved, and recorded as such

- Item 4 ("I plan my finances with a horizon of 10 years or more") was expected to
  be a second pension and **is not**. `calculateFinanceScore` scored income, CFPB
  and the savings bonus; all five CFPB items measure *present* coping, and a
  savings rate carries no horizon at all. Nothing in the app scores planning
  horizon. Recorded because the next reader will have the same suspicion.

### Not done

- **No weights move** — not the 0.2 across the five terms, not Social
  Contribution's 0.4, not Finance. Same position, same count, same FREQ_5 scale,
  so stored `lfis` sums stay valid and need no migration. Both previous fixes in
  this class (v64, v67) moved weights; this one does not, and says so.
- Dropping the item was considered and rejected: `calculateHumanityFutureScore`
  infers the v65 maintaining term from `lfisAnswers.length >= 6`, so a five-item
  instrument would read as a pre-v65 save and silently lose it.
- The `weeklyLearningHours` reuse is confirmed as the app's largest double-count
  (~0.167 of Personal Goals and 0.1 of Humanity's Future) and **deliberately
  kept**, disclosed in three comments and on the user-facing detail line.

## [2.22.0] — 2026-08-23 (APP_VERSION 73)

**Backfilled 2026-09-07.**

### Changed

- **The "digital literacy" slider is gone.** Personal Goals' learning term was
  half weekly study hours and half a 0–100 self-rating slider with no instrument,
  no validation and no norm behind it — after v72 the only unvalidated term left
  in the aspect. Replaced by the **CIT Learning subscale** (Su, Tay & Diener 2014,
  doi:10.1111/aphw.12027), same paper and same licence as v72's Accomplishment.

  `learningScore` is now `0.5 × study hours + 0.5 × CIT Learning`, so the new
  subscale carries **one sixth** of the aspect, not a third. The behavioural half
  stays on purpose: GSE, Accomplishment and Learning are all self-appraisals, and
  study hours are the only term in the aspect a user could be wrong about in a
  checkable direction.

- **Why a sixth rather than a third**, stated rather than assumed: Su et al. name
  Learning (with Community) as the only subscales showing merely modest
  relationships to existing well-being measures, and conclude both "may be
  peripheral rather than central". Its correlation with the SWLS is .20, the
  weakest of any positively-worded subscale. That cuts both ways, and the release
  says so rather than picking a side — peripherality is why Learning cannot
  double-count against Mental the way Accomplishment (r = .82) can, and also why a
  three-question appraisal does not carry the whole term alone.

### Corrected

- Two reliability figures round 12 had recorded from secondary notes, read at
  primary source while implementing: alpha **.76–.82** across five samples, not
  .79–.82; four-month test-retest **.66**, never recorded before — the lower half
  of the instrument, against Accomplishment's .78.

## [2.21.0] — 2026-08-23 (APP_VERSION 72)

Round 12's adoption. **Backfilled 2026-09-07.**

### Added

- **Personal Goals finally contains a measure of goals.** It never had one. The
  composite becomes an equal-weighted mean of three terms —
  `(gseScore + citAccScore + learningScore) / 3` — replacing the
  `(0.4·gse + 0.3·learning) / 0.7` pair left behind when grit stopped being scored
  in v64.

  Both surviving coefficients change value (0.571 → 0.333 and 0.429 → 0.333), so
  this is a **scoring change, not an addition**: anyone who answers the new items
  sees their Personal Goals number move.

  Three items verbatim from Appendix A of Su, Tay & Diener 2014
  (doi:10.1111/aphw.12027), on the published 1–5 agreement scale. Licensed for
  standalone non-commercial use by the instrument itself: "The CIT subscales may
  be used alone or in combination with each other."

- **Equal thirds is disclosed as a choice, not a citation.** The CIT publishes no
  rule for combining its subscales; the round-12 addendum searched the paper and
  recorded the absence. What the authors did do, building a composite of this
  instrument themselves, was weight the BIT's ten facets equally with none
  privileged — a revealed practice, not a stated rule, and the methodology page
  says so in the same register v69 used for the 0.15 income weight.

### Not done

- **Not benchmarked, deliberately.** Wiese et al. 2018 had to free the intercept
  of this subscale's marker item to reach partial scalar invariance across ten
  countries — exactly the property that breaks mean comparison between cultures —
  and the only published norms are American. The component is scored and shown; it
  never gets a percentile, and there is no `benchmarks.js` entry.
- Re-asked at every monthly check-in rather than frozen at onboarding: published
  four-month test-retest is .78, stable but far from fixed, and freezing it would
  leave the aspect responding only through self-efficacy and learning — the
  situation this release exists to end.
- Old saves do not move and need no migration. A baseline with no Accomplishment
  sum keeps the pre-v72 weighting and reproduces its exact previous score;
  substituting a midpoint would fabricate an answer the user was never asked for.

## [2.20.1] — 2026-08-19 (APP_VERSION 71)

### Changed

- **The site moves to its own domain: `lbi.plainpoint.net`.** Previously served
  from `seehighxb.github.io/LifeBalanceIndex/`. GitHub keeps redirecting the old
  address, so no existing link breaks.

  The base path changes from `/LifeBalanceIndex/` to `/`, which is a non-event
  here only because every internal reference was already relative: `./app.js`,
  `./assets/...`, and a manifest whose `start_url` is `./index.html` and whose
  `scope` is `./`. Nothing internal needed touching. Six ABSOLUTE references did:

  - `index.html` — `canonical`, `og:url`, `og:image`. A canonical still naming
    the old origin would tell search engines the new domain is the copy.
  - `story-card.js` — the URL is drawn into the shared image itself, so an old
    address there is the one people would actually type.
  - `README.md` — the live link.

  Left alone deliberately: the "Source code & license" links in `index.html` and
  `privacy.html`, and the link-checker's user-agent string. Those point at the
  GitHub REPOSITORY, which has not moved.

- **`CNAME` added, and staged explicitly in `.github/workflows/ci.yml`.** This
  line is load-bearing rather than ceremonial: the deploy job builds `_site`
  from a hand-written `cp` list, not from a copy of the repo, so a `CNAME` at
  the repo root would never reach the published artifact on its own.

### Not done here — these are outside the repository

- The Cloudflare DNS record and the GitHub Pages custom-domain setting. Neither
  is a file in this project, and until both are in place this commit changes
  nothing about where the site answers.

## [2.20.0] — 2026-08-19 (APP_VERSION 70)

Part 2 of the plan v69 opened. v69 removed the term that was overruling the
measurement; v70 adds the fact the measurement was missing — and pointedly does
not score it.

### Added

- **Two new profile fields, `liquidSavings` and `committedOutflow`**, both in
  THB, both asked on onboarding step 1 next to income and savings, both editable
  afterwards on the Profile page. Additive with a default of 0, so no
  `schemaVersion` bump: an older save simply has no runway to show.

- **Runway, shown on the Finance page and scored by nothing.**
  `runwayMonths(profile)` = liquid savings ÷ committed monthly outflow. This is
  the quantity round 10 identified as the real gap: two salaries of 75,000 are
  the same number to `income` and to `savingsRate` whether or not they are
  already spoken for, and the CFPB items capture only how that difference
  *feels*. Runway is the fact underneath the feeling.

  It returns **months, not a 0–100 score**, and appears in a new `facts` list on
  the aspect bundle rather than in `components`. That separation is the point:
  every component carries a 0–100 value and renders as a bar, and a bar is a
  claim about where a number sits on a scale. No such scale is published for
  months-of-runway, so the fact carries a formatted string and **no `value` at
  all** — the aspect view reads `value` to size the bar, so its absence is what
  structurally prevents runway from ever becoming one.

  Rendered under its own **"Measured, Not Scored"** heading, with the reason on
  the row itself rather than only in the heading.

- **`docs/research/round-11-runway-normalizer.md`** — opened to answer exactly
  one question: can months-of-runway honestly become a component? Round 10's
  three relevant leads were an HTTP 403 (OECD/INFE instrument), a weighting
  absent from the report cited for it (Financial Health Network), and a
  confirmed NOT FOUND (Thai anchor). Two of those are access failures rather
  than confirmed negatives, which is why this is a round and not a decision.
  Kill criterion 3 — both confirmed NOT FOUND — closes it as a **permanent**
  negative, and that outcome is a success, not a disappointment.

### Deliberately not done

- **No weight, no normalizer, no bar.** Inventing a divisor to turn months into
  a score is precisely the mistake v69 spent a release correcting. The number is
  reported to the user; it is not ranked against anyone.

- **The Midori connector is still not wired to either field.** Its
  `liquidSavings` fact stays validated-and-unconsumed, and its `monthlyExpenses`
  is **total** spending — a different quantity from committed outflow. Silently
  equating them would put a number in the denominator the user never agreed to.
  Round 11 Q3 is the decision that unblocks it.

- **Not added to the Weekly Review.** These are slow-moving facts, not weekly
  behaviour, and the weekly review exists to re-measure scores — which these
  deliberately do not touch.

### Semantics worth knowing

- **Null is not zero.** No committed outflow on file means **no runway is
  defined**, and the row is omitted. Someone who genuinely owes nothing each
  month has an unbounded runway, and unbounded is not a quantity a line of text
  can print. This is the same null-means-omit contract `bmiScore` and
  `sleepDurationScore` already use.
- **Zero savings against a real outflow IS zero months**, and prints as such.
  "I owe 12,000 a month and have nothing put by" is a measurement; it is not the
  same fact as "I owe nothing" and must not render the same way.

### Fixed during development

- **`runwayMonths` returned `NaN` for a non-numeric `liquidSavings`**, which
  would have printed the literal string "NaN months" on the Finance page.
  `parseFloat("abc")` is NaN and NaN survives `Math.max`. Found by the test
  written for it, before it shipped; NaN now floors to zero months. The outflow
  side was already safe, because `NaN > 0` is false and returns null.

### Tests

- `tests/runway.test.mjs`, 9 tests. The load-bearing one is **`V70 CONTRACT:
  runway changes no score anywhere in the app`** — five probes spanning 1,000
  months, 0 months, an underwater balance and an undefined runway, all asserted
  to leave every aspect score and every component bar identical. If a future
  edit ever weights runway into a composite without an anchor, this fails before
  anyone's number changes.
- `the Finance page carries runway as a fact with no 0-100 value` asserts
  `value === undefined` specifically, because that absence is the mechanism, not
  a style preference.

### Score impact

**None, and this is asserted rather than claimed.** No aspect score moves, no
component bar moves, the Balance Index does not move, and
`AVERAGE_ASPECT_SCORES` is untouched — the reference profile in `averages.js`
sets only the fields the calculators read, and no calculator reads either new
field.

### Still true from v69, and still not done

- **Nobody has viewed v65–v70 with human eyes.** Browser verification continues
  to be dispatched clicks and geometric measurement; screenshots fail because
  the Browser pane is not displayed. v70 adds a new card to the Finance page and
  two new inputs to onboarding step 1, none of it seen rendered.

## [2.19.0] — 2026-08-19 (APP_VERSION 69)

### Changed

- **The finance income weight fell from 0.6 to 0.15**, and the CFPB well-being
  term rose from 0.4 to 0.85. `calculateFinanceScore` is otherwise untouched:
  same inputs, same savings bonus, same clamp.

  Round 10 (`docs/research/round-10-finance-composition.md`) set out to find the
  highest income weight any published composite uses, expecting to lower 0.6
  toward it. The verified answer was stronger than a smaller number: **no
  validated instrument scores raw income at any weight.** CFPB scores ten
  subjective items; the Financial Health Network scores eight behavioural
  indicators; Netemeyer et al. 2018 treat income explicitly as an *antecedent*
  of financial well-being rather than a part of it.

  0.15 comes from CFPB *Making Ends Meet* Wave 2, Table 3 (p.11): mean financial
  well-being runs 44.75 for households at or below $40,000/yr to 58.62 above
  $100,000 — **13.9 points across the entire US income distribution**, on the
  same 0–100 scale this app uses. A term worth about 14 points of the finished
  score is a weight near 0.15. The app's old term could move finance by 60.

  **Honest limit:** turning an observed band spread into a weight is this
  project's inference, not a published weighting, and the sample is American.
  It is an inference from a real table, which is more than 0.6 ever had, and it
  is written into the code comment so the next reader can argue with it rather
  than mistake it for a citation.

- **Methodology page rewritten for Finance** — the formula line now reads 15/85,
  and the rationale line no longer claims objective standing is weighted above
  sentiment, because it no longer is. Both strings re-translated in `th.js`.

### Consequence, recorded rather than fixed

- **Finance now tops out at 95 for anyone under 70**, where every other aspect
  still reaches 99. The CFPB conversion table's own maximum is 82 (90 from age
  70), so a flawless finance profile computes 0.15(100) + 0.85(82) + 10 = 94.7.
  Under the old weights the income term was large enough to push any age past
  the cap.

  **Measured cost: one point of Balance Index, for a person scoring 99 on all
  eight aspects at once.** Grades are unaffected entirely — `gradeForBenchmark`
  reads the income percentile, never the score — and `balanceIndex` runs on
  `relativeToPopulation`, which rescales each aspect against its own average
  precisely so aspects that cannot realistically top out are not punished.

  Not fixed, deliberately: fixing it means rescaling a published conversion
  table so a number looks rounder, which is the opposite of what round 10 was
  about. `tests/finance-scale.test.mjs` pins 95 so that any future attempt to
  change it has to be a decision rather than a drift.

- **`AVERAGE_ASPECT_SCORES.finance` moved 53 → 54.** One point is the entire
  effect on the reference profile, and the Balance Index for the standard test
  aspect set is unchanged at 46. That is the expected shape: the reference
  earns the median and answers the CFPB items at the midpoint, so it is nearly
  indifferent to which term leads. The reweight bites at the extremes.

### Tests

- `income carries 0.15 of the finance score and CFPB carries 0.85` — five probes
  asserted against `clampScore` of the published parts rather than by
  differencing finished scores, because the score is rounded and a difference of
  rounded numbers is not the rounded difference.
- `THE REGRESSION v69: a big salary no longer outranks someone coping better` —
  the two real people this change came from: a 75,000 THB earner answering the
  CFPB items badly must now score below a 3,000 THB student answering them well.
  Under 0.6 the salary won by 16 points.
- `v69 CONSEQUENCE: finance now tops out at 95 for anyone under 70`.
- The maximal-profile ceiling test moved to an age-75 fixture, because that is
  now the only band that still reaches the clamp.

### Not done

- **No new fields.** Committed outflow and liquid savings — the two things that
  would actually distinguish a 75,000 salary that is spoken for from one that is
  not — are part 2 of this plan and are not in this release.
- **Runway is still unshippable as a score.** Round 10's kill criteria 1 and 2
  neither fired nor cleared: the OECD/INFE instrument PDF returned HTTP 403, the
  Financial Health Network weighting is absent from the report that is cited for
  it, and the Thai anchor is a confirmed NOT FOUND. Without a distribution there
  is no defensible normalizer, and picking one would repeat the mistake this
  release corrects.
- **Nobody has viewed v65–v69 with human eyes.** Browser verification continues
  to be dispatched clicks and geometric measurement; screenshots fail because
  the Browser pane is not displayed.

## [2.18.0] — 2026-08-18 (APP_VERSION 68)

### Removed
- **The long-term pension / retirement-products question**, from onboarding and
  the Profile page. v64 stopped scoring it, round 9 (v67) established it should
  never be scored, and a question whose answer reaches no score is a question
  that costs the user time and returns nothing.
- **The "Long-term security" row** on the Humanity's Future aspect page, and its
  three Thai strings. With nobody being asked, the row read 0 for every user —
  an informational field that looked like a failing one.

### Kept, deliberately
- `profile.longTermInvestments` still exists in `defaults.js`, `sanitize.js` and
  the `setProfile` mutator. The Midori connector's published `FACT_SPECS`
  contract carries `hasLongTermInvestments`, so deleting the field would break
  an external contract to save one boolean. It is now a stored fact with no UI
  and no score — the same held-for-later state as `liquidSavings`.

### Tests
- 473 pass. Three tests were rewritten rather than deleted: the two that
  asserted the row's value and confidence now assert that the flag reaches no
  component and moves no score, and the v67 unscored-component guard now sweeps
  every aspect. That last one is **vacuous today** — no `scored: false`
  component remains — and says so in the test body; it is kept because the
  filter in `getAspectSuggestions` is what stops the pattern returning.

### Not done
- Nothing was changed about Finance. The open question — whether to collect
  committed monthly outflow, liquid savings, or debt — is deferred to round 10.

## [2.17.0] — 2026-08-17 (APP_VERSION 67)

### Removed

- **The "Start long-term investing" suggestion.** It read *"Open an SSF/RMF or
  index fund with any amount"* — product-specific financial advice this app does
  not give, and it was worst for the people it actually reached. SSF and RMF are
  tax *deductions*: below the taxable threshold the benefit is zero while the
  lock-up is real (ten years for SSF, age 55 for RMF). It was also ranked
  **first** for most users, because the `security` component reads 0 for anyone
  without a pension and suggestions rank weakest-component-first — so an
  unscored, informational field was driving the app's leading recommendation.

### Changed

- Unscored components (`scored: false`) are excluded from suggestion ranking
  entirely. Advising action on something that cannot move any score is advice
  with no measurement behind it. Done as a general filter rather than by deleting
  one rule, so it cannot be reintroduced one component at a time.
- Long-term security copy: *"Not scored **here**"* implied it counted somewhere
  else. It counts nowhere, and now says so. Dropped *"yet"* from "No
  retirement/long-term investments yet" — non-ownership tracks income and job
  type far more than prudence, and "yet" told users below the tax threshold they
  were behind.

### Research

- **Round 9 closed. `longTermInvestments` will not be scored, in Finance or
  anywhere else.** All three pre-registered kill criteria fired on evidence
  verified at source: no validated wellbeing index scores asset ownership (the
  CFPB scale is ten subjective items); Thai tax-filer participation is ~70% in
  the top income quintile against 20–40% in Q1–Q4; and roughly half the workforce
  is informal and outside mandatory coverage. Finance already weights income 0.6,
  so scoring it would double-count earnings and mark informal workers down for a
  structural exclusion.
- Six defects recorded in the export, including a **reversal** of the CFPB
  technical report: it claimed CFPB confirmed measurement invariance across
  income groups; the report says differential item functioning *was found*
  (across age and survey mode) and ships four scoring rubrics because of it, and
  never tested income at all. See
  `docs/research/round-9-retirement-assets-in-finance.md`.

### Tests

- 473 pass (up from 471). Two new tests: no unscored component produces a
  suggestion, and no suggestion anywhere recommends a financial product. The two
  guards are each individually sufficient, so each masks the other —
  mutation-tested by neutering **both** at once, which fails exactly these two
  tests.

### Not done

- Whether to keep *asking* the question. It now scores nothing by decision rather
  than by omission, is still shown for information, and still feeds the Midori
  connector. That is a product call, not a research finding.

## [2.16.1] — 2026-08-15 (APP_VERSION 66)

### Fixed

- The Long-Term Future Index note on Humanity's Future listed six things the
  score contains — including "maintaining what lasts" — even when the baseline
  it described predated v65 and had only five items in it. The denominator
  already forked correctly (`15/20` vs `15/24`); the sentence beside it did
  not, so a pre-v65 reader was told their total counted an answer they were
  never asked for. The note now shortens along with the denominator and says
  plainly that the maintaining item came later and is not in the total.

### Found by

- Loading the **deployed** site with a v64-shaped save, not by a test. Every
  fixture in `tests/benchmarks.test.mjs` had the prose and the denominator
  agreeing, and every assertion read only the digits, so nothing in the suite
  ever compared the two. It does now.

### Verified

- 471 tests pass. The new fork was mutation-tested (`max >= 24` → `max >= 20`
  fails exactly one test). Biome clean across 74 files. The v65 migration
  itself was confirmed end to end on the live site: a fresh assessment writes
  `lfisItems: 6` and reads `12/24`; the same save with `lfisItems` deleted and
  `lfis` set to a five-item sum reads `10/20` and is not restated. Item 6
  renders in Thai at 375px without overflow. No console errors.

## [2.16.0] — 2026-08-15 (APP_VERSION 65)

### Added

**A maintaining item for Humanity's Future — the LFIS goes from 5 items to 6.**

Round 8 verified McAdams & de St. Aubin's taxonomy of generative action:
**creating, maintaining, offering**. Audited against it, the five LFIS items
were two offering (Q3 donating, Q5 passing skills on), one creating (Q2
legacy), and two neither (Q1 preparation, Q4 planning). **Nothing asked about
maintaining.**

v64 de-biased this instrument's *wording* — it removed "AI, data, languages"
from Q1 and "climate, pandemics, AI safety" from Q5. It did not change its
*shape*, and the shape was the actual complaint: a farmer, cook, carer or
mechanic contributes to the future continuously and scored on none of it.

New Q6: *"I maintain, repair or care for things meant to last — a home, tools,
land, animals, or something shared in my community."* FREQ_5, `def: 3`.

It names **things rather than people** deliberately. Social Contribution's
`ptm` items already cover helping people and Environment's `geb` items cover
consumption, transit and energy; repair and stewardship of physical and shared
things was scored nowhere in the app.

**One item, not several.** Two more offering items would have made the
instrument longer without making it measure more.

### Changed

- `calculateHumanityFutureScore` is now **five equal terms at 0.20** —
  skills, legacy, offering, security, maintaining — where it was four at 0.25.
- Side effect worth naming: Q3 (donating, which someone with no money cannot
  do) drops from **12.5% to 10%** of the aspect. Pinned by a test.
- `views/methodology.js`, `ASPECT_META.humanityFuture.blurb` and the benchmark
  note all restate the formula and say when the item arrived.

### Migration — the part that had a wrong answer available

`baseline.lfis` is stored as a bare sum. At five items its scale was 0-20; at
six it is **0-24** (FREQ_5 scores 0-4 per item). A number alone cannot say
which, and three things read it: the aspect bar, the benchmark note, and the
Phase 4 monthly re-assessment.

Two hazards, both handled by **recording the count rather than rescaling**:

1. **Scoring.** `qValues[5]` on a five-answer save is
   `parseInt(undefined || 0)` → `0`, which would have scored every existing
   user **zero on maintaining for a question they were never shown**. The term
   is therefore only added when its answer exists, and the weights renormalize
   over the terms present. A pre-v65 save scores byte-identically to v64.
2. **Display and trend.** `state.baseline.lfisItems` now records the item
   count. Readers use `(lfisItems || 5) * 4`, so an old baseline stays on its
   own 0-20 scale and is labelled with it.

Old sums are **not** rescaled. Multiplying a 14/20 by 1.2 would invent an
answer to a question that user was never asked — the same objection that took
the fabricated norms out of rounds 6 and 7.

### Tests

470 total, up from 464.

- `tests/scoring-integrity.test.mjs` +3: pre-v65 five-answer equivalence to
  v64 (inlined, not calling the function under test), the maintaining term's
  full 20-point range, and the donation-dilution side effect.
- `tests/aspects.test.mjs` +2 and `tests/benchmarks.test.mjs` +1: the
  denominator follows the baseline, not the live instrument.

**Why these were needed.** After the source change the suite went **464/464
green without a single edit** — every existing fixture is a five-answer array,
so all of them took the legacy path. Passing tests were evidence the migration
worked, and simultaneously evidence that none of the new behaviour was covered.

Both guards are mutation-tested. Forcing `hasMaintaining = true` fails the
v64-equivalence test; changing the `|| 5` fallback to `|| 6` fails three
denominator tests.

**One defect caught by the new tests, in my own arithmetic.** I wrote the
scale as 0-25 in the tests and in five comments. `FREQ_5` scores 0-4, so six
items max at **24**. The code (`* 4`) was right; the expectations and prose
were wrong, and the first test run said so.

### Not done

`longTermInvestments` still scores nowhere — collected, displayed, inert.
Moving it into Finance needs its own citation and therefore its own round.

## [2.15.0] — 2026-08-14 (APP_VERSION 64)

### Humanity's Future is no longer ranked, and grit no longer scores

**Two aspects change. Both changes are subtractions — nothing new was added,
and nothing was invented to replace what came out.**

#### Humanity's Future ranked income and called it contribution

Stage 1 of this aspect's percentile was a two-band split on one checkbox,
`profile.longTermInvestments`. Holding a retirement product placed you in
`[50, 92]`; not holding one placed you in `[8, 49]`. The LFIS answers then only
positioned you *inside* whichever band the checkbox had already chosen, and the
two-stage design is band-locked by construction — stage 2 can never cross a
stage-1 boundary.

A farmer who had taught three children a trade and held a village together,
with no pension, sat below every pension-holder in Thailand, and nothing they
answered could lift them out.

The citation was never fake. Thai retirement coverage (ILO/OECD) is a real
published statistic. It measures **financial security**, while this aspect is
about what a person leaves the people who come after them. A sound number
answering the wrong question still ranks the wrong thing.

The rank is **removed rather than re-based**, because there is nothing honest to
re-base it on. Round 7 searched for a Thai population distribution of purpose or
generativity and found none; both candidates its research export returned failed
verification (see below). The aspect now follows `relationships`: measured,
every real number shown, no percentile, and `unranked` carrying the reason.

| | Before | After |
|---|---|---|
| Stage-1 band | pension checkbox → `[50,92]` or `[8,49]` | none — unranked |
| Percentile | 8–92 | `null` |
| Letter grade | A–F | none |
| Provenance row | "Band placement · Thailand · workers" | "Not ranked · none published" |

#### The same pension was being counted three times

High income raised Finance; the pension raised Humanity's Future's security
term; and the pension *also* gated the percentile band above. One circumstance,
three credits — and symmetrically three penalties at the other end.

`longTermInvestments` now scores **nothing**. It is still collected and still
shown on the aspect page, labelled as not scored. Moving it into Finance is a
separate question with its own citation burden and is deliberately not answered
here.

#### Grit left the score and stayed in the app

Credé, Tynan & Harms 2017 (*JPSP* 113(3):492-511, `doi:10.1037/pspp0000102`)
meta-analysed 88 samples covering 66,807 people: grit correlates with ordinary
conscientiousness at ρ ≈ .84, its higher-order structure is not confirmed, and
it adds under half a percent of incremental variance over the Big Five.

Scoring it here meant scoring a **personality trait** as though it were a life
domain. It cannot move between yearly retests, and a low number reads as a
verdict on who someone is rather than on how their life is going.

Grit is still asked, still stored, still shown as a component bar and as a
benchmark note — labelled "not scored". The two surviving weights are the old
0.4 and 0.3 **renormalized over 0.7**, not re-picked, so this is grit's removal
and nothing else: self-efficacy's emphasis relative to learning is unchanged.

#### Two LFIS items were rewritten to stop testing for a profession

| # | Before | After |
|---|---|---|
| 1 | "…skills that will stay relevant in the future **(AI, data, languages)**" | "…skills that will still matter in ten years, **whatever work I do**" |
| 5 | "…support causes addressing global **existential risks (climate, pandemics, AI safety)**" | "**I teach or pass on skills and knowledge** to younger or less experienced people." |

Item 1's parenthetical was knowledge-work coded; soil management, culinary
technique and trade certification do not read as "AI, data, languages". Item 5
was effective-altruism adjacent and near-floor for most Thai adults. It now asks
about the "offering" facet of Eriksonian generativity — the generative act
available to someone with no money to give.

Same positions, same count, same 5-point frequency scale, so stored `lfis` sums
stay valid and **no migration is needed**.

### Scores that move

| | Before | After | Why |
|---|---|---|---|
| Reference `personalGoals` | 59 | 57 | grit left the composite |
| Reference `humanityFuture` | 44 | 50 | the reference profile holds no pension, so it had been scoring zero on half a term for a fact Finance already counts |
| Balance Index (v39 fixture) | 47 | 46 | scored relative to those two averages |

Individual users: anyone holding a pension loses that credit in Humanity's
Future and loses its percentile entirely; anyone without one gains roughly six
points of score. Personal Goals moves in whichever direction a user's grit sat
relative to their self-efficacy and learning.

### Research

`docs/research/round-7-purpose-generativity-aspects.md` asks whether these two
aspects earn dimension status at all, and adds a third ask alongside items and
Thai norms: **ASK C, dimensionality and measurement invariance** — whether the
instruments show differential item functioning across occupation and social
class.

Verified from the export, and acted on here:

- **Grit's meta-analytic verdict** (above). DOI resolves, title matches.
- **Q2 came back NOT FOUND**, matching an independent pre-search: no measurement
  invariance or DIF study exists for the Loyola Generativity Scale or the Social
  Generativity Scale across socioeconomic status, occupation or income.
- **Ryff's Purpose in Life has a real discriminant-validity problem.** Springer,
  Hauser & Freese 2006 verified at source: *"In the WLS the correlations among
  the four factors are all above 0.9"*, and *"four of the six RPWB factors are
  virtually indistinguishable."*

Rejected after verification — and the reason this release adds no new norm:

- **A claimed national TMHI-15 norm** (mean 46.85, SD 6.42, N = 7,337,
  age-banded) contradicts this project's own verified round-2 finding. The real
  figures are mean 29.71, SD 4.10 on a 0–45 range, N = 1,429, nineteen
  **north-eastern** provinces, published 2001 — and round 2 established that no
  nationally representative Thai norm exists.
- **WVS Wave 7 Thailand variables** cited for age-stratified generativity norms
  are demographic fields: Q262 is the respondent's age, Q275 is education.

## [2.14.16] — 2026-08-13 (APP_VERSION 63)

### The CAF giving rates were wrong in two ways, and some standings move down

**Social Contribution percentiles change for donors and volunteers. Most move
down. That is the correction, not a regression.**

`benchmarks.js` cited "CAF World Giving Index 2024 — Thailand (52% donated
money, 19% volunteered, 63% helped a stranger)". Checked against the report the
line itself links to, both halves were wrong.

CAF's ranking table runs `RANK / COUNTRY / INDEX SCORE / HELPED A STRANGER /
DONATED MONEY / VOLUNTEERED`. Thailand's row was read one column short, so the
helped-a-stranger rate was recorded as "donated money" and the real donated
figure was recorded as "helped a stranger" — the two were swapped. Separately,
the values came from the **2023** edition while the label and URL both said
2024, so the citation pointed at a report that does not contain them.

| Edition | Rank | Index score | Helped a stranger | Donated money | Volunteered |
|---|---|---|---|---|---|
| 2023 (2022 data) | 38 | 45 | 52% | 63% | 19% |
| **2024 (2023 data)** | **14** | **52** | **64%** | **67%** | **24%** |

The old "52% donated" was Thailand's helped-a-stranger rate.

**What moves.** Band floors are the complement of the participation rate, so the
error propagated straight into the scale:

| Band | Before | After |
|---|---|---|
| volunteers | [81, 99] | **[76, 99]** |
| donates only | [48, 80] | **[33, 75]** |
| neither | [2, 47] | **[2, 32]** |

A donor with no volunteering previously ranked above the 48th percentile and
read "inside the 52% of Thais who gave money". They now start at the 33rd and
read 67%. Nobody's behaviour changed — more Thais give than this app was
claiming, so giving distinguishes a person less than it appeared to. The
direction is unflattering and correct.

The recall window was wrong too: the empty-state string said Thais "donated last
year" where CAF asks about **the past month**.

**Why no test caught it.** `tests/benchmarks.test.mjs` asserted only that the
three bands come in the right *order*, and its baseline carries no `ptm`, so it
exercised the fallback path and never touched a band edge. Any three rates keep
that order. Two tests now pin the edges to the rates named in the citation
itself — parsed out of the label, so a rate that moves without its band, or a
band that moves without its rate, fails in CI. Verified by mutation: restoring
the old floor of 48 fails the new assertion.

**This series is finished.** CAF retired the World Giving Index after the 2024
edition and replaced it with the World Giving Report, which measures share of
income donated and volunteering hours, folds in religious giving, and excludes
friends and family from its helping item. None of those is a participation rate,
so none can carry these bands — the complement of "1.28% of income" is not a
share of the population. `benchmarks.js` now says so at the band definition, so
the next reader who notices the date does not reach for the wrong replacement.

### Research

Round 6 (`docs/research/round-6-behavioral-aspect-sources.md`) closed with four
verified defects in its export and one reversal: its central finding — that
Thailand's ISSP 2020 distributions are microdata-only — is contradicted by
GESIS's own Variable Report documentation, so that route is reopened rather than
closed. GEB-50 and the Self-Report Altruism Scale survived verification and are
the standing candidates for replacing the app-authored item sets.

## [2.14.15] — 2026-08-13 (APP_VERSION 62)

### The pledge Remove buttons reach the 24px AA floor

The last sub-24px target the sweep in 2.14.14 turned up. Three instances on
`#/quests`, measured at 1440px:

| | Before | After |
|---|---|---|
| English | 68.1 x **21** | 68.1 x **24** |
| Thai | 36.8 x **22** | 36.8 x **24** |

**Correction to 2.14.14.** That entry said the Thai button "fails on width as
well as height". It does not — 36.8px clears the 24px floor comfortably. Only
height ever failed, in both languages. The fix is the same either way, but the
claim overstated the defect and is withdrawn.

Desktop-only, as 2.14.14 said: the `@media (max-width: 640px)` layer already
floors `.btn` at 44px.

**The cause was an inline style, and that is the more interesting half.** The
button carried `style="font-size: var(--text-xs); padding: 2px 10px;"`
(`views/quests.js:36`). An inline declaration outranks every media query — the
exact trap `index.html:53-55` documents for the header buttons, which is why
`.btn-compact` exists. So no rule in the stylesheet could have reached this
button's box, and a CSS-only fix was impossible without first extracting the
attribute. It now lives in a `.pledge-remove` rule beside `.btn-compact`, and
the markup carries only classes.

`inline-flex` + centring + `min-height: 24px` rather than taller padding:
padding grows width as well, and these sit in a row beside the pledge title
where the extra width has nowhere useful to go. Width is unchanged at 68.1px
(EN) and 36.8px (TH).

**Extracting the inline style put mobile at risk, which the fix had to
neutralise.** `.btn` inside the mobile layer sets `padding: 11px 18px` — it
could never reach this button while the padding was inline, but a plain class
would have let it through and widened the control on the phone. The mobile
block now restates `padding: 2px 10px` for `.pledge-remove`. Verified: mobile
is pixel-identical to the pre-change baseline, 68.1x44 (EN) and 36.8x44 (TH),
still reaching 44px through `min-height` alone.

Also verified the control still works: with the `confirm()` at
`views/quests.js:120` accepted, clicking Remove takes `goals` from
`[water, exerciseDays, sleep]` to `[exerciseDays, sleep]`, and the re-rendered
buttons hold 24px.

A ten-route sweep of every `<a href>` and `<button>` at both widths in both
languages now returns **no sub-24px targets anywhere**. Stated as a measurement
of those ten routes, not as the app-wide "last one" claim that 2.14.11 and
2.14.12 both made and 2.14.14 had to retract.

## [2.14.14] — 2026-08-13 (APP_VERSION 61)

### The "← Overview" back link reaches the 24px AA floor

`.aspect-back` measured **21.08px** tall — the line-height of a 15px sans line,
2.9px under the floor in WCAG 2.2 SC 2.5.8 (Target Size Minimum, AA).

Two corrections to what earlier entries said about it:

- **It is on four routes, not two.** `2.14.12` described it as living on "the
  aspect and methodology pages". It is also the back link on `#/deep` and
  `#/checkin` — `views/assessments.js` renders it twice (`:24`, `:102`), and
  `views/aspect.js:48` and `views/methodology.js:160` once each.
- **It was not phone-only.** 21.08px at 375px *and* 1440px, in both languages.
  Width was never the issue: 77.1px in English, 62.5px in Thai.

`display: inline-flex` + `align-items: center` + `min-height: 24px`, matching
`.app-footer a` and `.card-link`. `inline-block` honours `min-height` but keeps
sitting on the text baseline, so the extra 3px would hang below the glyphs;
centring splits it evenly and the arrow stays optically aligned with the label.
Padding was not used — unlike the citation links there is no wrapping to
preserve, this being one short phrase that never breaks. AA (24px) not AAA
(2.5.5, 44px): the extra 23px would be dead space above a heading.

Verified at 24px across all four routes × two widths × two languages.

### Known limit — the back link was NOT the last sub-24 target

`2.14.11` and `2.14.12` both called `.aspect-back` the last one. A full sweep of
every `<a href>` and `<button>` across ten routes, run as part of this change,
proves that wrong: **`.pledge-remove` on `#/quests` is 68x21 (EN) / 37x22 (TH)**
— three instances, and the Thai one fails on width as well as height.

It is **desktop-only**: the `@media (max-width: 640px)` layer already floors
buttons at 44px, so the phone passes. `.pledge-remove` has no rule of its own in
`index.css` — it inherits `.btn`, which sets no `min-height` outside that mobile
block. Not fixed here; this change was scoped to the back link. The claim is
corrected rather than left standing, because "the last one" is exactly the kind
of statement that stops anyone from looking again.

## [2.14.13] — 2026-08-12 (APP_VERSION 60)

### Four things removed from the first-run screen

Nothing was added. Every change here deletes something that was asking for
attention it had not earned on the one screen where a new reader has no context
yet.

**1. The birthday question moved out of onboarding.**

Month and day only matter once a level-year turns — which cannot happen until
someone has used the app for months. Asking on screen one spent two fields and a
two-line explanation on a fact with no consequence for anything the reader is
about to see.

It was not rebuilt elsewhere, because both destinations already existed:

| Surface | Behaviour |
|---|---|
| `#/year` (`views/yearreview.js:163`) | Renders `askCard()` whenever `birthMonth`/`birthDay` are missing — it *asks*, it does not merely tolerate the gap |
| Profile page (`views/profile.js:193`) | Permanent editor, unchanged |

Verified end to end: complete onboarding without a birthday → `localStorage`
holds `{birthMonth: null, birthDay: null}` → the Year screen shows the ask form.
`sanitizeBirthday()` (`sanitize.js:218`) already returned nulls for absent input,
so no state or migration change was needed. The `birthMonth`/`birthDay` keys were
dropped from the onboarding payload rather than left reading a removed element —
`val()` does `getElementById(id).value`, which would have thrown on null.

**2. The "your birth year is never asked for and never stored" note is gone.**

Reported as not making sense, and that is right: **Age is collected two fields
above it.** Age plus today's date gives the birth year to within twelve months,
so the sentence offered a privacy assurance the same form had already spent. The
claim is literally true and practically hollow — the worst combination, because
it trains a reader to discount the privacy language that *is* load-bearing.

**3. The Name placeholder ("E.g., Alex") is gone.** A labelled free-text field
does not need an example. `"E.g., Alex"` was removed from `th.js` in the same
commit, or `tests/i18n-orphans.test.mjs` would fail on the unreachable key.

**4. The header Profile button is hidden until onboarding completes.**

It genuinely did nothing. `setupNavigation()` (`app.js:167`) binds its only click
listener and runs **solely** in the onboarded branch, so during first run the
button had no listener at all. Wiring it up would not have helped: `#/profile`
resolves through `initializeApp`, which re-renders onboarding while
`!state.onboarded`. It was a control that could be pressed and never answered.

The language toggle beside it stays visible — it is bound unconditionally, and a
Thai reader needs it on the very first screen.

### Known limits

### The hollow birth-year promise is now gone app-wide

The first-run removal above left the same claim on other screens. Sweeping for
it turned up **three** sites, not the two that were flagged — the dashboard
prompt had its own wording of it and had been missed:

| Site | Change |
|---|---|
| `views/profile.js:195` | Trailing "Your birth year is never asked for and never stored." dropped; the "so the app knows when your year turns" half stays — it says why the field exists |
| `views/yearreview.js:60` | Whole paragraph deleted |
| `views/dashboard.js:85` | ", never the year you were born" dropped from the prompt body |

The Year screen's paragraph went entirely rather than being trimmed: its
surviving half ("Month and day only.") only restated the two field labels
directly beneath it, and the paragraph above already explains what the question
is for.

**A spacing regression came with that deletion and was caught by measuring.**
The removed paragraph carried `margin-bottom: 14px` and was the only thing
holding the form off the prose; without it the fields sat 8px under the
sentence. The intro paragraph's margin was raised 8px to 14px, restoring the
form to where it had always been. Verified at 14px in both languages.

Three Thai entries were updated to match — each a clean truncation of the
existing translation, so no new wording was introduced. The "Month and day
only. Your birth year is never asked for and never stored." key was deleted
from `th.js` entirely, as `tests/i18n-orphans.test.mjs` requires.

### The dashboard prompt is gated on a first weekly review

Removing the birthday from onboarding exposed a second problem: `askBirthday`
was `!p.birthMonth && !p.birthdayPromptDismissed`, so **every new user met the
prompt on their first dashboard** — the question relocated by one screen rather
than deferred. It now also requires `state.reviews.length > 0`.

One completed review is the cheapest honest signal that someone came back at
all. Nothing is lost by waiting: the Profile page carries the fields the whole
time, and a level-year cannot turn inside the first week regardless.

**Both directions are pinned in `tests/e2e.mjs` flow 2**, because "deferred" and
"suppressed" fail in opposite directions and a one-sided assertion would miss
one of them:

| Assertion | Catches |
|---|---|
| Prompt absent on the first dashboard | Under-gating — the prompt firing immediately |
| Prompt present after the review lands | Over-gating — a birthday the app never asks for, and a level that silently never advances |

Both were mutation-tested rather than trusted for going green: reverting the
gate trips the first, forcing `askBirthday = false` trips the second. The check
reads the `#birthday-prompt-dismiss` button rather than matching prose, so
rewording the copy cannot silently disarm it.

`views/dashboard.js` has no unit harness — it is one of the modules covered only
by e2e — and building one for a single boolean was not worth it when the e2e
suite already drives onboarding → dashboard → weekly review in a real browser.

## [2.14.12] — 2026-08-11 (APP_VERSION 59)

### Citation links were 15px tall — 14 of them, not the one that was reported

2.14.11 listed a single methodology citation at 406x15 as outstanding. Probing
it properly found **14** sub-24px citation links on the methodology page at
1440px, plus the dashboard's own benchmark source list.

Two corrections to what the earlier entries claimed, both from measuring instead
of extrapolating:

- **The dashboard link was a false positive while collapsed.** A closed
  `<details>` puts its subtree under `content-visibility: hidden`, which stops
  it rendering but still lets descendants report a box. A filter of
  `width > 0 && visibility !== "hidden"` does not catch that. Those links only
  fail once the reader opens the disclosure — which is the moment they matter,
  so they are fixed, but the earlier "fails on the desktop dashboard" phrasing
  was measuring an unrendered subtree.
- **The phone was never the worst case.** At 375px most citations wrap to two
  lines and clear 24px by accident. Only 2 of 14 failed there against 14 of 14
  on desktop. Clearing a threshold because the text happened to wrap is not the
  same as passing it.

| | Before | After |
|---|---|---|
| Methodology citations, 1440px | **14** fail | **0** |
| Methodology citations, 375px | **2** fail | **0** |
| Dashboard sources, disclosure open | **1** fail | **0** |

**Not exempt under the inline exception.** SC 2.5.8 excuses a target "in a
sentence, or whose size is constrained by the line-height of non-target text".
`citeLinks()` emits nothing but links joined by `" · "`, and the dashboard list
is one bare `<a>` per `<li>`. There is no sentence around them to be exempt
inside of, so the exception was checked and found not to apply rather than
quietly leaned on.

**`padding-block`, not `display: inline-block`.** Vertical padding on an inline
element expands the hit area — `getBoundingClientRect` and hit-testing both
include it — while leaving line breaking untouched. inline-block would have made
each citation an unbreakable box, and the widest label here measures **560px**
against a 375px phone: that trades a 9px shortfall for horizontal overflow.
15px text box + 2x5 = 25px, inside a line-height raised to 26px so consecutive
citations tile without their hit areas overlapping.

The 26px line-height is scoped to the line boxes that hold links, not to
`.benchmark-sources` as a whole — `.benchmark-disclaimer` is a paragraph of
prose and keeps its 1.45.

**One target still fails, app-wide.** `← Overview` (`.aspect-back`) measures
**77x21** — 3px short, on the methodology and aspect pages. It is a navigation
control rather than a citation, so it is not in this fix. Two lines would close
it: `display: inline-flex; align-items: center; min-height: 24px` on
`.aspect-back` at `index.css:952`.

**Verified.** The Aspect Scores card is untouched at **726.9px** in both
languages, and the 9/9 regression probe from 2.14.9 still passes. Dashboard page
height moved 2885 → 2898, entirely from the footer (+8.3) and `Your year` (+5)
of the two preceding releases. `npx biome ci .` exit 0, `npm test` 461/461,
smoke and e2e pass.

**Files.** `index.css` (`.benchmark-sources li`,
`.component-detail.benchmark-sources`, `.benchmark-sources a`) plus the version
mirrors. No markup changed.

## [2.14.11] — 2026-08-11 (APP_VERSION 58)

### "Your year ›" was 64x19, and its size lived in an inline style

Follow-on to 2.14.10, which raised the footer links to the WCAG 2.2 SC 2.5.8
floor of 24x24 and listed this one as still outstanding.

The link measured **64x19**. The cause is worth recording separately from the
number: `views/dashboard.js:185` carried four declarations in a `style`
attribute — `display: inline-block; margin-top: 6px; font-size: var(--text-xs);
font-weight: 600`. The element was sized nowhere near the stylesheet, so no
sweep of `index.css` could have found it. The footer links were at least
*visible* as a rule to audit; this one was not.

| | Before | After |
|---|---|---|
| `Your year ›` | 64 x **19** | 64 x **24** |
| Inline `style` attribute | 4 declarations | **none** |
| Gap under `.level-note` | 6px | **6px** |

Now a `.card-link` class. `inline-flex` rather than the original
`inline-block`: an inline-block honours `min-height` but still aligns on the
text baseline, so the added height would hang below the glyphs instead of
splitting evenly around them. The 6px top margin is carried over, and the
measured gap under `.level-note` is unchanged.

**The phone is now clean.** A sweep of every `a[href]` and `button` on the
dashboard at 375px returns **no target under 24x24** — footer, aspect rows and
this link included.

**One target still fails, on desktop only.** A citation link in the methodology
copy renders at **406x15** — wide enough, 9px short on height. Untouched: it sits
inside a body-copy paragraph rather than in a control, so giving it a 24px box
is a decision about how inline citations should read, not a min-height. Out of
scope for this fix.

**Verified.** `diag-footer.mjs` at 375px and 1440px: the link is 64x24 at both,
`getAttribute("style")` returns `null`, the gap under `.level-note` is 6, and
the footer's five links stay at 24 with zero AA failures. `npx biome ci .` exit
0, `npm test` 461/461, smoke and e2e pass.

**Files.** `index.css` (new `.card-link`), `views/dashboard.js` (inline style
replaced by the class), plus the version mirrors.

## [2.14.10] — 2026-08-11 (APP_VERSION 57)

### Footer links were 19.8px tall, under the WCAG 2.2 AA target floor

Last of the three findings from the mobile design review. SC 2.5.8 (Target Size,
Minimum) asks for **24x24 CSS px**; these links were a 19.8px line box — the
height of their own text and nothing more.

Measuring it first turned up more than the review had recorded:

| Link | Before | After |
|---|---|---|
| `#footer-privacy` | 88.1 x **19.8** | 88.1 x **24** |
| `#footer-methodology` | 79.8 x **19.8** | 79.8 x **24** |
| `#footer-source` | 134.9 x **19.8** | 134.9 x **24** |
| `privacy.html` — "Life Balance Index" | 100.9 x **19.8** | 100.9 x **24** |
| `privacy.html` — "Source code & license" | 125.2 x **19.8** | 125.2 x **24** |

Two things the review missed. **`privacy.html` has its own `.app-footer`** in
static markup and was failing identically — the audit script never loaded that
page, so its two links went unreported. And the failure is **not mobile-only**:
2.5.8 governs pointer input generally, so all five failed at desktop width too.
Width was never the issue; the narrowest is "Methodology" at 79.8.

`min-height` rather than vertical padding, because padding would need
recomputing the day `--text-sm` moves, whereas a floor stays a floor — and reads
as one in the source. The links are flex items, so they blockify and the
min-height applies; `.app-footer` gains `align-items: center` so the `·`
separators, which are only as tall as their own text, stay centred against the
now-taller links instead of hanging from the top of the row.

**Left at AA on purpose.** SC 2.5.5 asks 44x44 and is AAA. A 44px floor would
add 28px to the two-row phone footer — secondary navigation, sitting directly
under a screen whose length was the entire subject of the two preceding
releases. The cost lands in the wrong place.

Footer height: **70.7 → 79** on a phone (where it wraps to two rows), **40.8 →
45** everywhere else.

**Not in scope, still outstanding.** Two other targets measure under 24 and are
untouched: the dashboard's `Your year ›` link at **64x19**
(`views/dashboard.js:185`, sized by an inline `font-size: var(--text-xs)`), and a
citation link in the methodology copy at **406x15**. Both are real 2.5.8
failures; neither is in the footer.

**Verified.** `diag-footer.mjs` across `index.html` and `privacy.html` at 375px
and 1440px: 5/5 links at 24px, **zero AA failures in all four combinations**.
`npx biome ci .` exit 0, `npm test` 461/461, smoke and e2e pass.

**Files.** `index.css` (`.app-footer`, `.app-footer a`) plus the version
mirrors. No markup changed on either page.

## [2.14.9] — 2026-08-11 (APP_VERSION 56)

### Aspect Scores was a 1174px list on a 812px phone

Second of the three findings from the same mobile design review that produced
the radar fix in 2.14.8. Measured at 375x812, every ranked row in the dashboard's
Aspect Scores card was **132.7px**, and eight aspects came to a **1174px** card —
the list alone ran longer than one and a half phone screens, and nothing beneath
it was reachable without a deliberate scroll.

Decomposing one row showed where it went:

| Part | Height | |
|---|---|---|
| head — name, grade badge, score | 23.2 | the row's actual identity |
| `.xp-bar-container` | 5.0 | |
| `.benchmark-plain-lead` | 42.9 | prose sentence + band chip, **wrapped to 2 lines** |
| `.benchmark-detail` | 39.7 | exact percentile + range + method, **wrapped to 2 lines** |

**83 of the 133 pixels were two prose paragraphs**, each wrapping to two lines in
the card's ~311px of content width. The part that identifies the aspect and
states its score was 28px of it.

There were two problems, not one. The obvious one is length. The subtler one is
**raggedness**: row height depends on where each label happens to wrap, so
English ran 133/133/133/**70** — Relationships is unranked, so it has no
`.benchmark-detail` at all and collapsed to half height — and Thai ran
**93/113/133**. Eight instances of the same thing rendered at four different
heights, which reads as disorder rather than as a scale.

Hiding the prose on phones fixes both, because what remains is fixed-height: a
two-word chip, or the one-line unranked sentence.

| | Before | After |
|---|---|---|
| Ranked row, English | 132.7 | **69.4** |
| Ranked row, Thai | 93.2 – 132.7 | **69.4** |
| Unranked row (Relationships) | 69.9 | **65.9** |
| Card, English | 1174.4 | **726.9** |
| Card, Thai | 1036.1 | **726.9** |
| Dashboard page height, English | 3333 | **2885** |

Row spread across all eight aspects went from **63px to 3.5px**, and it is now
the same 727px card in both languages rather than two different layouts.

**What is not lost.** The grade badge and the `NN/100` score both stay on the
head line, and the band chip still states the standing in words. The exact
percentile, the typical range, and the method tag move to the aspect page one
tap away — the only place they appear together with the definition that makes a
percentile mean anything. Showing a bare "68th percentile" here with its range
hidden beside it would have been the worse option, not the safer one.

**Why CSS and not a mobile render branch.** The dashboard does not re-render on
resize, so a `matchMedia` branch in JS would leave a rotated phone showing the
wrong variant until the next route change. The one JS change is a
`.benchmark-phrase` span around the existing phrase so the sheet has something
to target — no new strings, so no new `th.js` entries.

**Considered and not done:** splitting the interpolated
`"{pct} percentile · typical range {low}–{high}"` so the phone could keep the
raw percentile. It costs two new i18n keys plus a Thai translation each, to show
a number whose range would be hidden right beside it.

**Known limits.** Two, both left deliberately.

The row is three visual lines (head / bar / chip), not literally one. Folding
the chip up onto the head line would save roughly another 180px, but at 375px
that line already carries a Thai label, a confidence badge, an arrow, a grade
badge and the score — and a wrap there would restore the exact raggedness this
change removed. Not attempted without measuring it first.

The unranked row now states itself twice: `gradeBadge` renders a **NOT RANKED**
chip in the grade slot and `.benchmark-unranked-lead` repeats *"Not ranked
against a population"* about 30px below it. Both elements predate this change —
collapsing the row only stopped four lines of prose from hiding the stutter.
Suppressing the sentence would leave that row 46px against the others' 69, a
23px hitch replacing the 3.5px one; rewording it needs a new i18n key and a Thai
translation, which is the same cost this entry declined to pay for the raw
percentile. Left as-is, visible, rather than traded for a worse spread.

**Verified.** `verify-aspect-rows.mjs`, 9/9 pass: prose hidden and all 7 chips
still shown on mobile; row spread 3.5px; no horizontal overflow; the aspect
detail page keeps `lead` + `detail` + `definition` at **both** widths (the hide
is scoped to `.aspect-row`, and that page's block is rendered by the non-compact
branch); desktop dashboard prose unchanged. Desktop was checked against a
stashed baseline rather than an assumption — card **915.8 → 915.8**, heights
identical. An earlier run failed on `min > 110px`; that threshold was wrong, not
the code, since 133px was a mobile wrapping artifact and desktop rows were never
that tall. `npx biome ci .` clean, `npm test` 461/461, smoke and e2e pass.

**Files.** `views/helpers.js` (one span in the `compact` branch of
`benchmarkStanding`), `index.css` (three rules added inside the existing
`@media (max-width: 640px)` block; no existing selector touched), plus the
version mirrors.

## [2.14.8] — 2026-08-10 (APP_VERSION 55)

### The radar was the biggest thing on the phone screen and the least readable

Found during a mobile design review at 375x812. The plot measured **117px across
inside a 309px SVG — 38% of the box**, with the other 62% spent on the label
ring, and the per-vertex score numbers rendered at **9px**. The chart occupied
320px of vertical space on the longest screen in the app while being too small
to read.

The cause was a flat label allowance:
`radius = min(cx, cy) - (narrow ? 96 : 50)`. A single constant has to cover the
worst axis, so every axis paid for it. But the axes are not equivalent — a
horizontal axis reaches the full label ring while a diagonal one reaches only
0.707 of it, so a diagonal affords a much longer label at the same radius.
Which axis binds also depends on the language.

**The radius is now solved, not guessed.** Each label is measured in the font it
will actually be painted in, each axis contributes one bound, and the radius is
the smallest of them. The constants `96` and `50` are gone.

| Screen | Plot before | Plot after | Share before | Share after |
|---|---|---|---|---|
| 375px, English | 117 | **140** | 38% | 45% |
| 375px, Thai | 117 | **194** | 38% | 63% |
| 320px, Thai | 62 | **116** | 24% | 46% |
| 320px, English | 62 | 62 | 24% | 24% |
| Desktop | 260 | **292** | — | 49% |

Thai gains most because its labels are shorter — the old constant charged it the
English worst case. That asymmetry is the whole point of solving per render.

**The SVG height now follows the solved radius** instead of a fixed 320/360. The
fixed heights were cut for the old geometry and left a dead band once the plot
grew: 210px of content in a 320px box, split above and below the polygon so it
read as a layout mistake rather than as breathing room. The dashboard is
**118px shorter** on a phone.

**Score numbers 9px → 11px.** They sit at the vertices and are bounded by
nothing, so this cost no plot area.

### Two things tried and reverted, recorded so they are not retried

- **Axis labels 11px → 12px.** Reverted. The widest label is exactly what bounds
  the radius, so a 9% font increase came straight off the plot: 375px English
  fell from a 137px polygon to 111px, *below where it started*. Wider text that
  shrinks the chart is not a readability win.
- **Budgeting the label bleed to the viewport edge** rather than to the card.
  `tests/e2e.mjs` flow5 caught it immediately — three Thai labels landed 4-10px
  outside `.card`. The card is the visual boundary and the right one; a label
  crossing it reads as broken long before it reaches the screen edge.

### Known limit

At **320px in English** the chart cannot grow. `Environment` is a single
unwrappable word on the axis that reaches the full label ring, and
`Social Contribution` is 107px on a diagonal; together they consume the budget.
The plot stays at 62px there — unchanged, not regressed. What did change is that
the old code overflowed the card by roughly 1.5px at that width; the solve now
respects the boundary and shrinks instead. `MIN_RADIUS_PX` is deliberately set
below any value a real viewport produces, because clamping *up* past the
geometric bound is exactly what pushes a label out of the card.

Getting past this needs the label ring reworked — wrapping multi-word labels to
two lines *and* moving the two horizontal-axis labels above their vertex. Solved
on paper that reaches about 66% share at 375px, but it is a visual redesign with
label-collision risk, not a constant change. Not attempted here.

### Verified

Four viewports x two languages, through a completed onboarding. Every label's
drawn extent stays inside `.card` (minimum slack 6px). Zero console errors.
Biome clean, 461/461, smoke and e2e pass.

### Files

`chart.js` (radius solve, derived height, `measureLabelWidths`, gap and font
constants), plus the `APP_VERSION` 54 → 55 mirrors.

## [2.14.7] — 2026-08-10 (APP_VERSION 54)

### The 2.14.6 widening overshot: 400px of empty space per row

Reported from the desktop app immediately after 2.14.6 shipped: the assessment
now reads as mostly whitespace. It does. 2.14.6 set `.onboarding-container` to
1184px so that `cfc12`, the widest scale in the app, would keep its five
options on one line. But `cfc12` is in `DEEP_INSTRUMENTS`, and
`.onboarding-container` does not govern the screen that renders it.

`renderDeepAssessment` puts its questions in plain `.card.deep-section`
elements, which carry no `max-width` and stretch to the shell's content box —
1240 minus 2x24px of padding = **1192px**, already 8px more than `cfc12`'s
1184. The shell width alone was serving the deep assessment. Capping
`.onboarding-container` at 1184 did nothing for it and taxed the two screens
that class *does* govern.

Measured on the reported screen, at 1184px:

| | width |
|---|---|
| Container rendered at | 1184 (its cap) |
| Widest option row visible | 688 |
| Widest element on the screen wanted | 753 |

So roughly 430px of every row was dead space.

**`.onboarding-container` is now 981px** — `who5` at 897px in English, plus the
same 84px of card and fieldset chrome. Onboarding and the check-in render only
`INSTRUMENTS`, so `who5`, not the wider deep scales, is the binding case. The
deep assessment is untouched and keeps its 1192px.

The intro card at the top of the deep assessment carried
`.onboarding-container` too. Left alone it would now render 981px above a
column of 1192px question cards, so it is a plain `.card`, matching the cards
beneath it exactly.

`.app-container` stays at 1240px, but its comment was wrong about why. It now
records that `.deep-section` is the constraint, not `.onboarding-container`.

### Known limits

- `who5` fits with **zero pixels to spare**: 981 leaves the group exactly the
  897 it needs. Deliberate — slack here is dead space on every other row — but
  lengthening a `who5` label or changing the body font will wrap it.
- Below roughly a 1080px viewport the shell cannot supply 981 and `who5` wraps
  again. A limit of the layout, not a regression.
- The `max-width: 75ch` cap on `.survey-question legend` from 2.14.6 is kept.
  At 1192px the deep assessment's question prose would still run well past the
  ~75 characters where the eye loses its place on the return sweep.

### Verified

Six onboarding steps walked in both languages, plus the deep assessment reached
through a completed onboarding — the earlier probes never got to that screen,
which is how 2.14.6 shipped a number aimed at it that it never used.

| Screen | Container | Available | Widest needed | Wrapped |
|---|---|---|---|---|
| Onboarding steps 1–6, EN | 981 | 897 | 897 (`who5`, step 3) | 0 / 54 rows |
| Onboarding steps 1–6, TH | 981 | 897 | 753 | 0 / 54 rows |
| Deep assessment, EN | 1192 | 1108 | 1100 (`cfc12`) | 0 / 66 rows |
| Deep assessment, TH | 1192 | 1108 | 672 | 0 / 66 rows |

Zero console errors throughout. Biome clean, 461/461 tests pass.

### Files

`index.css` (`.app-container` comment, `.onboarding-container` 1184 → 981),
`views/assessments.js` (deep intro card drops `.onboarding-container`), plus
the `APP_VERSION` 53 → 54 mirrors.

## [2.14.6] — 2026-08-10 (APP_VERSION 53)

### Answer options wrapped onto a second line

Reported from the desktop app: the CFPB scale broke its five options across two
rows, so a question that is one choice read as two groups.

The cause was a container sized for prose, not for a Likert row.
`.onboarding-container` was `660px`, and after 84px of card and fieldset padding
the option row had 576px to work with. Measured across all 151 items in both
languages, the requirement is much larger than the reported screen suggests:

| Scale | Screen | Needs |
|---|---|---|
| `cfpb10` (the reported one) | deep assessment | 688px |
| `lsnsR`, `grit12` | deep assessment | 730–739px |
| `who5` TH | onboarding | 753px |
| `who5` EN | onboarding | 897px |
| `cfc12` EN | deep assessment | **1100px** |

English sets the requirement, not Thai — the assumption going in was the
reverse. `.onboarding-container` is now `1184px` (1100 + 84), and
`.app-container` `1120px → 1240px` (1184 + its own 2×24px padding), because the
form could not be wider than the shell holding it.

**The measure is capped separately.** At 1184px the question text would run
about 170 characters per line, well past the ~75 where the eye starts losing
its place on the return sweep. `.survey-question legend` now carries
`max-width: 75ch`: the option row gets the full width, the prose does not.

**Known limit.** Below roughly a 1290px viewport the shell can no longer supply
1184px and the widest scale wraps again. Verified: at 1440 and 1280 nothing
wraps in either language; at 1100 only `cfc12` does (12 items). Everything
else, including every onboarding scale, holds at all three widths.

### Files

`index.css`: `.app-container` max-width, `.onboarding-container` max-width, and
a `max-width` on `.survey-question legend`. No selector removed, no JS touched.

## [2.14.5] — 2026-08-08 (APP_VERSION 52)

A design-system audit turned up three things worth acting on. No visual
redesign: the point was to make the values in the sheet say what they mean.

### Sixteen font sizes inside a five-pixel range

`index.css` carried 25 distinct font sizes and the JS inline styles carried 10
more. Sixteen of them lived between `0.62rem` and `0.95rem` — roughly 10px to
15px, sixteen steps inside five pixels. That is not a scale, it is per-site
nudging, and it had no way to stop growing.

- **A ten-step scale, chosen to fit the sheet rather than replace it.** The
  three most-used values (`0.75`, `0.8`, `0.85`) keep their exact numbers, so
  about two thirds of the 164 call sites render byte-identically. Only strays
  moved, none by more than 0.8px. Ratios are ~1.06–1.11 through the UI text
  range and ~1.3 for display figures — two tiers, because a paragraph and a
  headline number are doing different jobs.
- **164 sites converted:** 112 in `index.css`, 52 across `app.js`, `chart.js`
  and nine `views/*.js`.
- **Three sizes deliberately stay literal, each now carrying the reason.**
  The mobile form-control `16px` is a behavioural guard — Safari zooms the
  viewport on any focused field under 16px, and 15.9px still zooms, so it is
  not a type choice. The birthday `3rem` sizes an emoji as artwork. The four
  sizes in `chart.js` are SVG user-space units under a `viewBox`: a rem there
  would be resolved against the root size and *then* multiplied by the
  viewBox ratio, rendering differently on a phone than on a desktop.

### Four colour tokens were named after a palette the app no longer has

`--color-obsidian` — "obsidian" — held `#eceae4`, a near-white rail fill. The
comment above it argued the names were kept because JS referenced them. The
names lost that argument: a token whose name says black and whose value is
off-white is a trap for whoever next reaches for black, and on a solo project
that is the author.

- `gold` → `accent` (`#6d2e3f`, burgundy; never was gold) · `astral` → `slate`
  (navy-slate; never was neon) · `nectar` → `success` · `obsidian` → `track`.
- **`--color-navy` and `--color-crimson` kept their names**, because `#24344d`
  and `#a23b3b` are in fact navy and crimson.
- Safe to do mechanically and safe to repeat: no call site builds a property
  name dynamically — zero hits for `getPropertyValue` and for
  `var(--…${…})` — so every one of the 24 JS references and the CSS uses is a
  literal a find-replace can see.
- `--font-accent` deleted: defined, byte-identical to `--font-serif`, never
  referenced.

### Motion that the sheet could not reach

Two gaps, same root cause — CSS was asked to govern behaviour that lives in
script.

- **No pressed state on any button.** Every button had `:hover` and nothing
  else, which is a desktop-shaped assumption: a finger produces no hover, so on
  the app's primary surface the only confirmation a tap landed was whatever the
  tap went on to do — and a slow render reads as a dead button, so people tap
  again. This is the same failure as the v51 level tooltip. `.btn:active` and
  `.tab-btn:active` now translate 1px. Deliberately *excluded* from the
  reduced-motion block: 1px over 0ms is feedback, not decoration, and
  withdrawing it would take tap confirmation away from the readers likeliest
  to need it.
- **`prefers-reduced-motion` covered 2 of 13 motion sites.** The media query
  cannot see a WAAPI `element.animate()`, cannot see a `setInterval`
  typewriter, and loses to the `behavior` option passed to `scrollIntoView`.
  So the toast flew 60px, the Lumi tip typed itself out, and all five smooth
  scrolls animated, no matter what the reader had asked their OS for.
  `views/helpers.js` gains `prefersReducedMotion()` and
  `scrollIntoViewGently()`; the toast keeps its fade and drops the travel
  (opacity is not what the setting is about — it is vestibular), the tip
  arrives complete, and the scrolls jump. The two halves now cross-reference
  each other in comments, because changing one without the other is the
  failure mode.

### Files

`index.css` (tokens, `:active`, reduced-motion note), `views/helpers.js` (two
new exports), `ui.js` (re-export), `app.js`, `chart.js`, `views/assessments.js`,
`views/onboarding.js`, and the type-scale sweep across `views/aspect.js`,
`dashboard.js`, `leaderboard.js`, `profile.js`, `quests.js`, `review.js`,
`yearreview.js`. No public function signature changed.

### Not done, and why

The audit's items 4+ — 12 genuinely dead CSS classes, 4 duplicated selector
blocks, eight untokenised shadow alphas, and "this is a mirror" comments for
`404.html` and `story-card.js` — are real but worth doing only when the file is
already open. Note for whoever gets there: a naive dead-class scan flags ~30,
and 18 of those are false positives. `.grade-*`, `.band-*`, `.confidence-*`
and `.criterion-chip-*` are built by interpolation in `views/helpers.js`
(`grade-${…}` at :113, `band-${…}` at :138 and :185). They are live. Do not let
a linter delete them.

## [2.14.4] — 2026-08-07 (APP_VERSION 51)

### The explanation was behind a hover, on an app people use with a thumb

v50 fixed the `Lv.15` / `0 points this year` confusion by attaching a `title` to
the level badge, plus `cursor: help` to advertise it and an `aria-label` carrying
the same fact to a screen reader. That covers a mouse user and a screen-reader
user. It covers nobody on a phone: `title` is a hover affordance, touch has no
hover, and this app's primary surface is a phone. The reader most likely to be
confused was the one guaranteed never to see the sentence.

- **The fact is now visible text.** `views/dashboard.js` renders a `.level-note`
  caption under the points bar reading *"Your level is your age, not points
  earned."* No interaction required, on any input device.
- **`title`, `aria-label`, and `cursor: help` are gone from the badge.** Once the
  sentence is in the reading order, an `aria-label` restating it makes a screen
  reader say it twice, and `cursor: help` points at an explanation already on
  screen.
- **`th.js` loses `"Level {n} — your level is your age, not points earned"`.** It
  existed only for the deleted `aria-label`; `tests/i18n-orphans.test.mjs` fails
  the build on any key no longer reachable from code, so removing it was required
  rather than tidy. The caption's own key stays and is translated.

Browser-verified at 1280×800 and 375×812: caption present and visible on both,
12px (the type floor set in v50), inside the same card as the badge, no spill past
the card edge, badge `title`/`aria-label` both `null` and `cursor: auto`. Thai
toggle renders *เลเวลของคุณคืออายุ ไม่ใช่คะแนนที่สะสมได้* with `documentElement.lang = "th"`.

### Added: the first user-research plan in the repo

`docs/research/usability-test-plan.md` — a 5-participant moderated usability test
in Thai, scoped to one question: whether a first-time reader forms the belief the
data supports.

The five existing `round-*.md` files are desk research sourcing the population
norms behind the percentiles. None of them is user research, and nobody outside
the author has been observed using this app. The plan names why that matters here
specifically — the product's output is numbers that must be *interpreted*, and
interpretation is the one property no test in `npm test` can check. Both v50
defects were comprehension failures caught by reading source, which is to say
caught by luck.

The plan also records what cannot be done: **retention is structurally
unmeasurable**. No backend, no analytics, `tests/smoke.mjs` fails the build on any
off-origin request, and `docs/privacy.md` promises nothing leaves the device. The
most valuable unknown in the product is unavailable without breaking its central
promise, and the plan says so rather than quietly substituting a weaker proxy.

Not run yet. Marked `Status: READY TO RUN` so it is not mistaken for findings.

## [2.14.3] — 2026-08-07 (APP_VERSION 50)

### One row, two scales, no way to tell which was the verdict

A design critique run against the live app rather than the stylesheet: the whole
product driven in a real browser at 1280x800 and 375x812, with every text node's
computed contrast measured against its resolved background. Contrast came back
with **zero AA failures on every screen** — the palette is genuinely fine. Three
things were not, plus one layout fix asked for alongside them.

**The dashboard put a grade and a raw score side by side and let the reader
guess.** `Environment  Ⓑ  20%` — the letter is derived from the percentile (86th,
hence B), the number is the raw 0-100 component score, and they sat 8px apart in
the same size and weight. `Humanity's Future  Ⓕ  0%` sat above "Ahead of about 8%
of Thai workers". The `%` was the active lie: a raw score out of 100 is not a
percentage of anything, and `%` is exactly the suffix the neighbouring percentile
would carry. Now `20/100`, with the denominator dimmed so it reads as a unit
rather than a second competing figure. Three glyphs, ambiguity gone. This is the
concrete worst case of the grade-band/balance-band juxtaposition parked in the
v2.14.0 review as "decide later".

**`Lv.15` sat directly above a bar reading `0 points this year`.** A level next
to a progress bar implies the bar fills the level. It does not — the level *is*
the user's age, which the birthday prompt says plainly further down the same
screen but nothing on the identity card did. The badge now carries a `title` and
an `aria-label` saying so, and `cursor: help` to advertise that it explains
itself. The visual design is untouched.

**The trust layer was the least legible layer.** Confidence badges at 9.92px
(`HIGH` / `PARTIAL` / `ESTIMATED`), percentile chips at 9.6px (`BOTTOM 25%`),
grade badges, the balance band, the radar caption, and four detail lines between
11.2 and 11.8px. These are the labels that tell a reader how much to believe the
number beside them — in an app whose entire pitch is cited honesty, they were the
hardest text on the page to read, and uppercase with positive tracking costs
legibility on top of the size. All eleven now sit at a 0.75rem (12px) floor.

Two of those had comments explaining why they were small, and both comments are
now rewritten rather than left to rot. `.benchmark-detail` was held at 0.72rem
because 0.75rem made the longest detail overshoot its card by 6px; the 12px floor
is worth more than the saved line, and with `.benchmark-method` already
`nowrap` the string wraps cleanly inside the card instead of spilling — verified,
not assumed. `.percentile-band` was trimmed to 0.6rem to stay on its sentence's
line; "Bottom 25%" is a verdict about the reader and too important to be the
smallest text in the app.

The 9px and 11px numerals on the radar are **deliberately left alone**. They are
SVG inside a fixed-size chart where the constraint is collision with adjacent
labels, not the CSS cascade; raising them is a chart-layout change, not a
font-size change, and it is not in this release.

**And the page shifted sideways on every navigation.** `scrollbar-gutter: stable`
on `<html>`. The centered `.app-container` moved by the scrollbar's width each
time a route swapped a tall view for a short one — the dashboard scrolls, the
Weekly Review often does not — so the header, tabs, and card grid jumped. It goes
on `<html>`, the scrolling element; `body` carries `overflow-x: hidden`, which
would suppress the gutter rather than reserve it.

Verified in the browser, not asserted: gutter computes to `stable`; the container's
left edge is identical across dashboard → review → dashboard (76px each time); no
HTML text under 12px remains on any of the five routes at either viewport; no
resized element spills past its card; no card overflows horizontally; no sideways
pan at 375px. The only sub-12px text left anywhere is the SVG chart numerals named
above.

- `index.css`: new `html { scrollbar-gutter: stable }` and
  `.aspect-row-score-max`; `font-size` raised on `.confidence-badge`,
  `.component-confidence`, `.percentile-band`, `.percentile-definition`,
  `.benchmark-detail`, `.benchmark-line`, `.component-detail`,
  `.suggestion-meta`, `.holo-badge`, `.grade-badge`, `.grade-unranked`,
  `.balance-band`, `.radar-legend-caption`; `cursor: help` on `.level-badge`.
  No selector renamed or removed.
- `views/dashboard.js`: the aspect-row figure and the level badge.
  `renderDashboard`'s signature is unchanged.
- `th.js`: two keys for the level badge.

**Not fixed, and named so it is not mistaken for done:** the duplicated
"Personal Wellbeing Assessment" between the header and the onboarding card; the
heading levels that skip (dashboard H1 → H3 → H4, review H1 → H3); Age's valid
range living in a placeholder that vanishes on the first keystroke; and the
desktop hit targets at 19-27px, which pass WCAG 2.1 (44px is AAA there) but would
miss 2.2's 24x24 AA rule if the target ever moves.

## [2.14.2] — 2026-08-07 (APP_VERSION 49)

### The forms tell a screen reader which fields are required

A WCAG 2.1 AA pass over the whole app. Most of it came back clean — the tablist
is a correct roving-tabindex implementation with Home/End, `openDialog` traps
Tab both ways and restores focus on close, both charts carry `role="img"` with
a computed label, and every text colour in the palette clears 4.5:1 with room
to spare. Four things did not.

**Requiredness reached nobody who couldn't see it.** The blank-first forms mark
a required field three ways: a red `*`, `data-required="1"`, and a CSS class.
All three are invisible to assistive technology — the asterisk is deliberately
`aria-hidden`, and `data-*` carries no semantics. There was no `aria-required`
anywhere in the app. So a screen reader user met ~20 identical-sounding fields
per onboarding step, could not tell which ones block Next, and could only find
out by tripping the validator.

The comment above `REQ_MARK` said the opposite: *"aria-hidden so a screen
reader hears 'required' from the control's own state."* There was no such
state. The comment described the design that was intended and asserted it as
the design that shipped, which is why nobody went looking. It has been rewritten
to say what is actually true, and `numberField`, `selectField`, and every
instrument question now emit `aria-required="true"`.

The instrument questions needed a role change to carry it. `aria-required` is
not global: ARIA supports it on `radiogroup` but not on the plain `group` role
a bare `<fieldset>` maps to, so the attribute alone would have been markup an
AT is free to ignore. Each question is now an explicit `role="radiogroup"`, with
`aria-labelledby` pointing back at its own legend — overriding the role can cost
the legend-derived accessible name, and losing the question text to gain the
word "required" would not be a trade.

**An invalid field stopped sounding invalid the moment you looked away.**
`validateScope` set a visible message and a red border; the error span is
`aria-live`, so it was announced once. But the callers only `scrollIntoView`,
they never focus — so a user who tabbed back to the offending field heard the
label alone, with nothing marking it wrong. `setError` now also sets
`aria-invalid="true"` and appends the error's id to `aria-describedby`, so the
state and the reason travel with the field on every later visit.
`clearScopeErrors` unwires both, stripping only the `-err` token so a field
that already points at its `-note` caption keeps it.

**Input borders were 1.34:1.** `.form-control` drew its boundary in
`--color-card-border` (`#e3ded4`) against the field's own white fill. WCAG
1.4.11 wants 3:1 for the visual boundary of a control. Card edging is
decorative and exempt, so the two cases needed two tokens rather than one
darker shared one: `--color-input-border` is `#767676`, 4.54:1 on white.

**No skip link.** Seven controls sit before `<main>` on every route. The link
is the first tab stop, `href="#main-view"` for the semantics, but the click is
intercepted — this is a hash-routed app, and letting the browser set
`location.hash = "#main-view"` would fire the router, which resolves anything
unrecognised to the dashboard. The one control meant to save a keyboard user
time would have thrown them off whatever tab they were on.

**Not fixed, and labelled honestly rather than inflated.** `prefers-reduced-motion`
still misses the toast, the typewriter, and five smooth scrolls, and desktop tap
targets are unconstrained — both are Level **AAA** in WCAG 2.1 (2.3.3 and
2.5.5), not AA. `.friend-remove:hover` is 4.28:1 and is a real AA miss, just a
one-state, one-selector one.

**One comment corrected without a code change.** The `:focus-visible` rule
justifies its gold ring with *"a navy ring vanishes on `.btn-primary`."* Gold on
navy is 1.26:1 — it would vanish just as completely. What actually saves it is
`outline-offset: 2px`, which puts the ring outside the button on the paper
background at 9.12:1; navy would have scored 12.55:1 there. The colour is
harmless, the offset is load-bearing, and the comment credited the wrong line —
so anyone tightening the ring to `outline-offset: 0` would have destroyed the
focus indicator on every primary button while being reassured it was fine.

Verified in a real browser, not only by grep: the skip link is the first tab
stop and moves focus without touching the hash; all 81 `data-required` controls
and all 57 radiogroups carry the attribute and resolve their legend; a blank
field gains `aria-invalid` plus a wired-up "Required."; correcting it clears
both with no stray token left behind. Static review is still not a screen
reader — none of this replaces an NVDA or VoiceOver session.

## [2.14.1] — 2026-08-05 (APP_VERSION 48)

### The aspect page now shows the numbers the scorer actually computed

Two component bars on the aspect pages disagreed with the score printed above
them. Both had the same cause, and it is worth writing down because the cause
outlived two attempts to fix it.

**Giving was wrong from the day it was written.** `donationVolumeFactor` maxes
out at 2% of income *or* 500 THB/month, whichever comes first. The bar only ever
implemented the 500 branch. On 8,000 THB/month, donating 200 scored 100 and
displayed 40 — and the caption underneath ("500+ maxes this") agreed with the
wrong number, so nothing on screen contradicted it. It fires for every income
under ~25,000 THB/month.

**Sleep drifted later, during a fix aimed at exactly this.** v41's finding #7
stopped an *absent* sleep duration from fabricating a floor of 50, and its note
says the change brought the scorer in line with `aspects.js`. It didn't:
`aspects.js` had no null path at all. The fabricated 50 the fix existed to
remove stayed live on the page it was removed for.

**Why the "single source of truth" refactor missed both.** Finding #13 deduped
every formula in `aspects.js` that had a *name* — `cfpbScore`, `who5Score`,
`activityScore`, and the rest. Five rows were inline arithmetic inside object
literals, with no identifier to find them by, so they survived untouched while
the file's header comment was upgraded to claim they hadn't. Three of the five
happened to still agree with the scorer. That was luck, not safety.

**The fix, therefore, is all five, not the two that broke.** `savingsHabitScore`,
`sleepDurationScore`, `sleepScore`, and `nutritionScore` are now named exports;
every component row in `aspects.js` is a call into `scoring.js`. `savingsBonus`
is derived from `savingsHabitScore` rather than restating its curve.

`tests/aspect-parity.test.mjs` pins each row to its counterpart across profiles
chosen to separate the formulas that were confused — including an income below
the 2% crossover and a missing sleep duration. It fails on a re-inlined formula.
It would have failed on 2026-07-14, the day the sleep divergence shipped.

**Visible changes.** A user with no sleep duration on file now sees a "Sleep
quality" row scored on measured quality alone, instead of a "Sleep" row diluted
toward 50 by a duration they never gave; if neither duration nor quality was
measured, the row is omitted rather than invented, matching what body
composition already did. The giving caption names both caps.

### Also in this release

**The dashboard chart speaks Thai now.** `chart.js` called `toLocaleDateString()`
with no locale on the trend axis labels and the point tooltips — the only two
date sites in the app that did. Bare, it takes the *browser's* locale rather
than the app's, so a Thai UI rendered en-US dates on the one chart the user sees
every session. Both now pass `dateLocale()` like every sibling view; the axis
label uses the short day+month form, because the full one does not fit in 9px.

**A methodology table had no row separators.** `index.css` used
`var(--color-border)` once, and that token has never been declared anywhere —
so `.provenance-table` rows fell back to no border at all. Now
`--color-card-border`, the token the other 33 sites use. A repo-wide sweep
confirms this was the only undefined custom property.

**The privacy statement overstated what a Comparison Code carries.** Both
`privacy.html` and its `docs/privacy.md` stub said codes encode "display name,
level, points, and the eight aspect scores". Level and points were deliberately
dropped in v2 — `comparison-code.js` explains that points measured tenure with
the app rather than anything about the person. The payload is `{v, n, a[8]}`.
The error was in the safe direction (claiming more leaves the device than does),
and `README.md` already had it right, but the privacy statement is the one file
that has to be exact. All three now say name and scores, and name age, level,
and points among what is never included — three, because the first pass fixed
the English card and the `docs/` stub and missed the Thai summary lower down the
same file, which carried the identical sentence. An English-only correction to a
bilingual privacy page is not a correction. The "Last updated" date moved with
the content.

## [2.14.0] — 2026-08-03 (APP_VERSION 47)

### Connected sources — Midori and Runaway can fill in the weekly review

The ask was "less manually insert, more up-to-date information". Two facts found
by reading the sibling repos decided the whole shape of the answer.

**Supabase cannot supply the ledger.** `midori-finance-app/supabase/schema.sql`
stores the entire ledger as one AES-GCM blob encrypted client-side; the server
holds ciphertext it can never read. Reading that from here would mean copying
Midori's sync key — the one secret its whole threat model is built around — into
a third app.

**And no network is needed anyway.** All three apps are on one origin
(`seehighxb.github.io`), and origin is scheme + host + port, *not* path — so they
already share `localStorage` today. Midori's *local* state is plain JSON; only the
cloud copy is encrypted.

So each source app **writes aggregate facts to a same-origin key** and this app
only ever reads:

```
Midori  ──writes──▶ localStorage["lbi_bridge_midori"]  ──reads──▶ LBI
Runaway ──writes──▶ localStorage["lbi_bridge_runaway"] ──reads──▶ LBI
```

What that buys is not convenience, it is that **nothing about this app changed**:
`default-src 'self'` untouched, no account, no OAuth, no callback page, and
`tests/smoke.mjs` still passing — and that passing test *is* the proof no
off-origin request was introduced. `privacy.html` stays true as written (it now
also documents the feature, in both languages).

The rejected alternative was Supabase-direct. It works for Runaway and is
impossible for Midori, so it buys freshness for half the data in exchange for
auth, a relaxed CSP, a broken smoke guarantee and a rewritten privacy claim.

#### Four rules the handoff obeys

1. **Facts, not scores.** Scoring lives here and gets recalibrated — v46 moved
   every finance score. A source app shipping a *score* would freeze an old
   calibration into another codebase and the two would drift with nothing to
   notice it.
2. **Every payload carries its own window**, so a number can always be dated, and
   one covering the wrong week can be refused.
3. **A version field**, so the shape can change without a silent misread.
4. **No free text and no PII.** Aggregates only. Any page on the origin can read
   these keys, and rule 4 keeps the blast radius of that fact at zero.

#### The payload is untrusted input

Any page on the origin can *write* those keys too, so nothing is taken on faith:
shape, version, source name, timestamp and every number are checked before a value
can reach a score, with own-property lookup only so a poisoned prototype resolves
to nothing. Two consequences are worth stating outright:

- **No string from a payload is ever rendered.** Failures come back as fixed
  reason codes the UI looks up in its own dictionary; dates come back as `Date`
  objects the UI formats itself; the app names come from our own constant. The XSS
  surface is not escaped — it does not exist. (`window.isoWeek` is the single
  string that survives, and only after matching `/^\d{4}-W\d{1,2}$/`.)
- **A validated number still goes through `FIELD_CONSTRAINTS`.** A bridge is not
  a way around the ranges the forms enforce.

#### Both ends must agree

The toggle here controls *reading*. Each source app has its own toggle controlling
*writing*. Exporting your finances to a shared key should be a deliberate choice at
both ends, and this app cannot make that choice on Midori's behalf.

#### Pre-fill, never auto-apply

A connected source fills the matching weekly-review boxes with a small source chip
and a caption naming the window; the user confirms or corrects, then submits
through the **existing** `validateScope` gate, so the `provided` coverage flags stay
honest — the submitted answer is still the user's answer.

This is also what solves the swimmer problem: the running bridge pre-fills vigorous
exercise, and someone who also swims *raises* the number instead of having their own
answer clobbered. Moderate and walking are never touched at all.

#### Staleness is reported, never absorbed

A run log describes one specific week and cannot stand in for another, so a Runaway
payload is used only when its ISO week equals the week being reviewed. Midori's
rolling window is flagged beyond 35 days. A payload dated *ahead* of the device
clock is surfaced rather than trusted — one of the two clocks is wrong and there is
no way to tell which. Silently scoring a stale number is precisely the
"out-of-date" failure this feature exists to remove.

#### Traps that had to be found in the source

- **`weeklyVigorousMins` is minutes PER ACTIVE DAY**, not per week. A 102-minute,
  3-day week is **34**, not 102 — same class of defect as the old plastics
  per-week/per-day mismatch, and it gets the same dedicated regression test. This
  app recomputes the figure from total minutes and active days rather than reading
  the exporter's, so the unit stays owned by the app that defines it.
- **A run with no duration** (`duration_min` is nullable) counts as an active day
  but no minutes, so `runsWithoutDuration` travels with the payload and the review
  can say the minutes may be understated instead of quietly under-reporting.
- **`monthlySavings` is a form unit, not a stored one.** The box holds baht, the
  state holds a rate (v46). The pre-fill converts using Midori's *own* measured
  income, so the amount shown is the surplus Midori actually measured — not one
  rebased on a profile income that may be months out of date.
- **Income drift is called out.** The review can set savings but not income, so if
  Midori's measured income has moved more than 10% from the profile's, a correct
  baht figure yields an incorrect rate and the user has no way to see why. The
  review now says so and points at the page that can fix it.
- **An absent flag is not a false one.** Midori omitting `hasLongTermInvestments`
  must not clear a `true` the user set themselves.

#### Scope

Roughly 4 of ~15 weekly fields automate. Sleep, water, vegetables, plastics,
learning hours, donations, volunteering and every survey instrument are not
automatable and the review keeps asking for them. **The review gets shorter; it
does not disappear.**

### Changed

- New `connections.js` — reader, validator, staleness rules and the two mappers.
  Pure by intent: no DOM, no network, and the only thing it writes is the
  preference key, so every rule is testable without a browser.
- **Connections** section on the Profile & Data page, one row per source with a
  toggle and an honest status line: off / waiting / connected / stale / dated in
  the future / unreadable. A user on a different host — or the Android WebView, or
  a future custom domain — sees an accurate empty state rather than a broken one.
- Preference in its own key `lifequest_connections`, **outside the state schema**,
  following the `lifequest_lang` and `lifequest_share_prefs` precedent. No
  migration, and it survives an erase.
- `monthlyExpenses` is now collected and stored. **Nothing consumes it yet** — it
  is the denominator of the runway measure held back to v48 pending published
  anchors. Additive with a safe default, so no schema bump.
- 67 new tests (454 total): payload rejection across every malformed shape, the
  staleness rules, the per-day unit, the field-range clamp, and a payload carrying
  `<img onerror=…>` in every string position that must not reach the DOM.

**This release changes no score.** A release that moves no number is far easier to
trust, and it isolates any surprise to the data path.

## [2.13.0] — 2026-08-01 (APP_VERSION 46)

### Finance stopped scoring by rank

**The report.** A 30,000 THB/mo income scored suspiciously high. It did — but
not for the reason it looked like. Measuring the actual curve moved the fault:

| THB/mo | old income term | new |
|---|---|---|
| 30,000 | 90 | 60 |
| 50,000 | 98 | 68 |
| 100,000 | 99 | 80 |
| 300,000 | 99 | 98 |

**Every income above roughly 70,000 scored identically.** The percentile was
not wrong — a rank *must* saturate in a long right tail, because almost
everyone genuinely is below a top earner. The defect was using a rank as a
score, and finance was the **only** aspect in the app that did: every other
aspect scores a magnitude and ranks it separately. So this removes an
inconsistency rather than introducing one.

**What replaced it.** A log-linear magnitude between two published anchors:

```
S_income = 50 + 50 × ln(income / centre) / ln(333,333 / centre)
```

- **centre** — the LFS average wage, 15,972 THB/mo (NSO via Bank of Thailand),
  scaled for Bangkok by the SES regional income ratio 39,100/29,000.
- **ceiling** — 333,333 THB/mo, where the Revenue Department's top 35% band
  begins (4,000,000 THB/yr). Thailand's own definition of a top income.

Log-linear because income is multiplicative: 16k→32k is the same stride as
100k→200k. On a linear scale everyone under 100,000 would be crushed into the
bottom few points — the same defect upside down.

The ceiling does **not** scale by region (the tax band is national law), so a
Bangkok earner starts from a higher centre and reaches the top at the same baht
figure — correctly making a given salary worth slightly less there.

**The assumption that left.** The old score inherited `INCOME_LOG_SIGMA = 0.65`,
an *assumed* wage dispersion the code already disclosed as "not published
decile data". The new scale uses two published figures and **no** assumed
spread. Sigma still exists, still drives the percentile on the Finance card and
the letter grade, and is still honestly labelled there.

**Score and rank now differ on purpose.** The card says "90th percentile of
Thai wage earners"; the score says 60. Both are true and they answer different
questions. The methodology page and the aspect page say so.

### No score reaches 100 — anywhere

`clampScore` (ceiling `SCORE_MAX = 99`) now terminates all eight aspect
calculators, the deep-verification recalibrations, every stored-score write in
`state.js`, and the Balance Index. A stance, not a rounding rule: a perfect
score reads as "nothing left to do" on an instrument built to point at the next
step.

`clamp100` deliberately stays at 100 — it normalizes sub-components that are
*inputs* to the weighted formulas, and shaving those would change the
arithmetic rather than the presentation.

### Savings is entered in baht

The form asked for a percentage, which made the user do the division — and
people who don't know their rate offhand guess it, quietly making the one
objective figure in the aspect the least reliable one.

Now: enter an amount, the app derives the rate. **No schema change** — the rate
remains the only stored value, so an income edit can never leave two savings
numbers disagreeing; the amount is re-derived for display. Onboarding and the
weekly review both changed; the aspect row shows both figures.

### Consequences

- Population average for finance re-pinned **55 → 53** (`averages.js`). The
  other seven aspects are unmoved, and `tests/criteria.test.mjs` asserts the
  whole object to prove it.
- Balance Index absorbs part of the change through the existing
  population-relative rescale.
- Breaking for existing scores, covered by the pre-publish licence.

### Known gap, deliberately not closed here

Zero income scores zero on this scale. Someone retired on savings is a real
case it cannot see, and `savingsRateFrom` returns 0 rather than dividing by
zero. The answer is a **runway** measure (liquid savings ÷ monthly expenses),
which needs a monthly-expenses field the app does not yet collect — its own
release, not a fudge to the income term.

### Tests

`tests/finance-scale.test.mjs` (16 new): anchors asserted against their
*published* values so a silent retune fails rather than moving everyone's
score; the saturation regression pinned from both sides (rank spread ≤ 2 while
score spread > 25 across 50k–300k); equal multiples give equal score steps; a
structural guard that all eight calculators return through `clampScore` and
none returns a bare `Math.round`. 387 tests, lint clean.

## [2.12.0] — 2026-07-31 (APP_VERSION 45)

### A mobile layout, instead of desktop density on a phone

The app had five ad-hoc breakpoints (768/540/600/420/480) patching individual
components, and no mobile layout. Everything below was **measured** at 375×812
with real data in both languages before anything was changed.

**What was wrong**

| Defect | Measured |
|---|---|
| `.checkin-banner` / `.deep-banner` were `display:flex; justify-content:space-between` with no mobile rule, so the button took its natural width and the prose got the remainder | a **98px** text column — about twelve characters a line — turning short sentences into 177–345px blocks |
| Up to six prompt blocks stacked before any content | **917px**, more than a full screen |
| The radar — the point of the app | started **1800px** down, 2.2 screens |
| `.nav-tabs` was `position: static` | on a 5.6-screen page, changing section meant scrolling back to the top |
| Header 124px + a 2×2 tab grid 75px | **30%** of the first screen was chrome |
| Every one of the 30 form fields was 15.2px | **iOS Safari zooms any field under 16px on focus** — every tap, then pinch back out |
| Tap targets | header buttons 25px, inline links 19px, tabs 37px, against a 44px standard |
| Type floor | down to **9.6px** for percentile bands and grade badges |
| Nested container + card padding | **98px of 375 (26%)** spent on padding, leaving a 277px column |

**What changed** — all of it inside a single `max-width: 640px` layer, so the
desktop layout is untouched (verified property-by-property after the fact).

- **Bottom tab bar.** The four tabs are fixed to the bottom of the screen, in
  thumb reach at any scroll position, with `env(safe-area-inset-bottom)` to
  clear the iPhone home indicator (`viewport-fit=cover` added for it to
  resolve). The active tab is marked with an inset top rule, because a bottom
  border would sit on the screen edge where it cannot be seen.
- **One next step.** The action prompts became a priority-ordered list — weekly
  review, monthly re-assessment, backup, birthday, in-depth — and on a phone
  only the first renders in full; the rest demote to a compact title-and-action
  row. Done in CSS, not JS, so rotating the phone cannot leave a stale layout.
  Prompt total: 917px → ~300px.
- **The radar comes first.** `display: contents` dissolves the two desktop
  columns on mobile so every card is individually orderable: radar → Balance
  Index → Aspect Scores → Recommendations → Recent Reviews → identity. The
  radar now starts ~630px down instead of 1800px. The order values are inert on
  desktop, where the grid still has exactly two children.
- **Density and type.** Container and card padding halved (content column 277px
  → 311px); nothing below 12px; a 44px minimum on every tap target.
- **The assistant** moved above the new tab bar (it was fixed at `bottom:24px`,
  348px wide — exactly where the bar now lives).

### Fixed

- **Radar axis labels were rendering off the left edge of the screen.** A
  pre-existing bug, not a consequence of this redesign: `svg.style.overflow` is
  `"visible"`, so a label that does not fit is not clipped by the SVG — it
  escapes and the screen edge cuts it off. Measured on a 375px phone,
  "Environment" began at x = **-10**, "Social Contribution" at **-8** and
  "Humanity's Future" at **-3**, so their first letters were simply missing.
  The label allowance was a flat 50px, which is right at desktop width and
  nowhere near enough at ~311px; it now scales with the container. As with the
  v44 story card, the binding constraint is the **horizontal** axis rather than
  the longest label, because a horizontal axis reaches the full label ring while
  a diagonal one reaches only 0.707 of it. Worst-case slack after the fix: 9px
  (EN) and 28px (TH) at 375px, 10px at 320px. Desktop geometry is unchanged.
- **iOS zoom on every form field**, per the table above.

### Changed

- `views/dashboard.js`: the five prompt blocks were five near-identical literal
  templates; they are now one `promptCard()` renderer plus an ordered
  `actionPrompts()` list. Fewer places for them to drift apart.
- The two header buttons carried inline `style` attributes. Inline styles beat
  media queries, so they could never have grown to a 44px target while they
  stayed there; the values moved verbatim into `.btn-compact`.

### Tests

- New **e2e flow 5**: at 375×812, asserts no sideways pan, that the tab bar is
  still on screen after scrolling to the page bottom, that no field is under
  16px, that no tap target is under 44px, that no radar label escapes its card,
  and that the radar is near the top. Every one of those is a defect that was
  actually measured before this release, so it is a regression test rather than
  a wish list.

Not touched: `scoring.js`, `grades.js`, `benchmarks.js`, `averages.js`,
`criteria.js`, `state.js`, `schemaVersion`. **No score, percentile, grade,
Balance Index or comparison code changes** — this release is layout only.

## [2.11.0] — 2026-07-31 (APP_VERSION 44)

### A story card for the radar — and an honest account of what a website can post

The radar can now be exported as a 1080×1920 image and handed to the system
share sheet, where Instagram appears alongside everything else.

**What could not be built, and why it is not a shortcoming of the code.** There
is no one-tap "post to my story" button because no web page can have one. Meta
requires a native iOS/Android app with a registered Facebook App ID for the
Stories intent — `instagram-stories://share?source_application=<AppID>` on iOS,
`com.instagram.share.ADD_TO_STORY` on Android — and its documentation states
that mobile websites and web apps cannot use it. The sheet therefore says so in
one line rather than implying otherwise and failing silently on the phone.
Browsers without file sharing get **Save image** instead of **Share**, detected
by probing `navigator.canShare({files:[…]})` with a real `File` rather than by
sniffing for `navigator.share`, which exists in browsers that then reject files.

**Why this is a canvas and not a screenshot of the existing radar.** `chart.js`
paints SVG whose colors are the `--color-*` custom properties and whose text
depends on the self-hosted `@font-face` families. Rasterising that SVG through
an `<img>` strips both — custom properties have no cascade to resolve against
inside an SVG image document, and the fonts never load there — so the card would
have come out unstyled and in a fallback face. New `story-card.js` draws on a
canvas with literal hex transcribed from `index.css`; canvas `fillText` uses
fonts the page has already loaded, which is what makes Thai render in Sarabun.
A test greps the module for a CSS custom property and fails if it finds one.

**Composition: the shape, not the number.** The radar is the hero; the Balance
Index is a caption beneath it. Sharing a *shape against the population average*
is a different act from broadcasting a rank, and the layout says which one this
is. Content is confined to y ∈ [250, 1670] — the conservative end of published
guidance for the story chrome Instagram overlays top and bottom — and a test
walks every drawn coordinate to enforce it, at both themes and all three detail
levels.

**The user decides how much is legible.** A three-step control:

| Level | On the card |
|---|---|
| Shape only | The outline and the Balance Index. No aspect can be read off it. |
| Aspect names | Axis labels on; still no numbers. |
| Everything | Labels, letter grades and 0-100 scores, matching the dashboard. |

Plus a light/dark toggle. Both choices persist in their own localStorage key,
`lifequest_share_prefs`, kept outside the app's schema for the same reason
`lifequest_lang` is — a display preference should not force a migration, and
should survive an erase.

**Duty of care.** When mental sits in the bottom decile (`isBottomGrade`, the
existing trigger), the sheet adds one line noting the card includes it and
pointing at "Shape only". It never blocks the share and never drops the axis:
hiding one spoke would change the shape while still calling it eight aspects.

**Relationships stays honest here too.** In the full detail level an aspect with
no grade prints no letter — no dash, no "N/A". Relationships is unranked by
design (v39, v43), and a placeholder would imply a grade exists and was merely
hidden. A test pins it.

### Changed

- `chart.js`: `radarPoints(values, keys, cx, cy, radius)` extracted as a pure
  export and now feeds both radar polygons and the vertex dots, replacing three
  copies of the same angle math. `RADAR_KEYS` and `ASPECT_LABELS` exported so
  the card draws its axes in provably the same order as the on-screen chart.
  Out-of-range and non-numeric scores are clamped rather than escaping the rim.
- `story-card.js`, `views/share.js`: new. `views/dashboard.js`: a Share button
  in the Aspect Radar header — `.card-header` was already a space-between flex
  row, so no new layout was needed. `index.css`: a `.share-*` block; no existing
  selector touched. `sw.js`: `+ ./story-card.js`, `+ ./views/share.js`.
- `th.js`: 14 keys. The card itself reuses `"Balance Index"`, `"Your scores"`,
  `"Population average"` and the at-or-above sentence already in the dictionary,
  so only the sheet's own controls needed new entries.
- Tests: new `tests/story-card.test.mjs` (13) drives the renderer through a
  **recording stub context** — no canvas, no browser, no pixel snapshots — so
  safe-band containment, detail gating, clamping and Thai wrapping are all
  ordinary assertions. `tests/views-xss.test.mjs` +1 pinning that the sheet's
  markup interpolates no user data (the name reaches only the canvas, which has
  no markup sink). `tests/e2e.mjs` gains flow 4, asserting on exported pixels
  rather than strings because it runs after the suite has switched to Thai.

### Caught during verification (nothing shipped with these)

- **Axis labels ran off the canvas.** At the `full` detail level "Social
  Contribution  D", "Humanity's Future  C" and "Environment  C" were anchored
  inside the frame but *drew* past its left edge, so the exported PNG lost their
  first letters. The unit test had checked each label's anchor point and not the
  extent of the text drawn from it — the stub now records the drawn extent, and
  a test walks every string at both themes and all three detail levels. The
  geometry was retuned against measured widths: the binding constraint turned
  out to be "Environment  C" on the horizontal axis, not the longer diagonal
  label, because a horizontal axis reaches the full label ring while a diagonal
  reaches only 0.707 of it. `fitText` now clamps every label to the room
  actually available on its side, so no translation can reintroduce this.
- **`wrapText` dropped text silently.** It now ellipsises the last line whenever
  it discards content, even when that line happens to fit; otherwise a truncated
  sentence reads as a complete one.

**Not touched:** `scoring.js`, `grades.js`, `benchmarks.js`, `averages.js`,
`criteria.js`, `state.js`, schema version. No score, percentile, grade, Balance
Index or comparison code moves; no migration.

## [2.10.0] — 2026-07-31 (APP_VERSION 43)

### Relationships gets a real population — and still refuses to rank you

Since v39 the relationships aspect has been the one spoke with no percentile at
all. Both of its instruments are normed on people a generation older (UCLA-3 on
US adults aged 57-85, LSNS-6 on European over-65s), so a rank against either
would have been a category error rather than an approximation.

A deep-research pass in July 2026 asked whether *any* general-population score
distribution exists for those two instruments and came back NOT FOUND on all
four of its questions. A follow-up search found something it had cited but never
opened: **DCMS's Community Life Survey 2024/25** (England, adults 16+, October
2024 – March 2025, unweighted base **160,755**). It fields this app's three UCLA
items on this app's three-point coding and publishes the combined 3-9 score in
three bands — **3-4: 58%, 5-7: 33%, 8-9: 9%** (Table A3a).

So the aspect now places your loneliness score in its published band. It still
returns `percentile: null`, still shows "Not ranked", still produces no letter
grade, and still contributes to the Balance Index exactly as before.

**Why a band and not a percentile.** Three bands are two dividing lines. Getting
a rank out of two lines means interpolating inside a band — inventing a
distribution the source did not publish. That is the fabrication this aspect
exists to refuse, and finding a better population does not make it acceptable.

**The age gradient is the point.** Table A3b breaks out the loneliest band by
age: 12% of 16-24s score 8 or 9, falling to 5% of 65-74s. Younger adults are
lonelier. An older-adult norm is therefore not merely the wrong sample for a
working-age user — it slopes the wrong way, and ranking against it would have
quietly flattered them. Withholding the rank was correct, and is now correct for
a demonstrated reason rather than a cautious one. That age line is shown only to
users in the 8-9 band, because that is the only band A3b publishes it for.

**Withheld when the instrument was not answered.** A UCLA left at its midpoint
default is demoted to `answered: false` by `state.js`; placing that invented 6
in a published band would dress a default as a measurement, so the band and its
citation are both dropped. Absent coverage flags on older saves mean *unknown*,
not *false*, and those saves keep the placement — they already print the raw
score.

**Instrument fidelity.** `surveys.js` now labels the lowest UCLA option "Hardly
ever or never", the wording the scale is actually fielded with in the survey we
compare against. Label only; the value stays 1 and no score moves.

For the record, ONS really is a dead end: its 2018 loneliness compendium
publishes item-level responses and chi-square associations but no combined-score
distribution, and its guidance recommends using the UCLA module alongside the
direct question rather than as a composite. Thai sources have nothing — NHES-7
(n=22,822) carries no loneliness or social-network module at all. Full search
record, including the figures that did **not** survive verification:
`docs/research/round-4-social-connection-norms.md`.

### Changed

- `benchmarks.js`: `SOURCES.clsLoneliness`; `CLS_BANDS`, `CLS_LONELIEST_BY_AGE`,
  exported `clsAgeRow()`; `relationshipsBenchmark` now takes `profile` (as
  `mentalBenchmark` does) for the age row, and its `unranked` text says why the
  new band is not a rank.
- `views/methodology.js`: the relationships row names the survey, its base and
  its two tables; new claim label **"Not ranked — band placement only"**, kept
  distinct from the `band` label used where an aspect *is* ranked inside a band;
  two paragraphs on why bands cannot become percentiles and what the age
  gradient shows. The older paragraph claimed the *direction* of the error was
  unknown; A3b partly answers that, so it now claims only that the **size** is
  unknown and differs between the two scales. The gradient is quoted with its
  75+ uptick (5% at 65-74, 7% at 75 and over) rather than trimmed to look
  monotonic — one uptick in the oldest band of one country's survey is not the
  U-shape claim removed in v41, and both files say so.
- `surveys.js`, `th.js`: the UCLA option label and every new string, EN + TH.
- `tests/benchmarks.test.mjs` +5 tests (band boundaries at 4/5 and 7/8, the
  never-a-rank guard, source citation, the age line's 8-9-only rule and its 16+
  floor, the unanswered gate); `tests/methodology.test.mjs` +1. **356 tests**,
  lint clean.

**Not touched:** `scoring.js`, `grades.js`, `averages.js`, `criteria.js`, schema
version. Nothing is persisted, so there is no migration and no data change.

## [2.9.1] — 2026-07-31 (APP_VERSION 42)

### The aspect board stops naming the norming country

Two aspects are ranked against foreign samples, and since v39 they said so on
the aspect card itself: mental read *"German adults aged 35-44"*, personal goals
read *"adults in the 25-country GSE norms"*. Those labels are accurate, and they
are staying accurate — but on the card they were the loudest words present, and
a Thai reader cannot do anything with them. Naming Germany at the point of the
claim was noise, not disclosure.

The board now says **"adults in the reference sample"**, or **"adults aged 35-44
in the reference sample"** where the age band applies.

**Deliberately not "general adults".** The obvious neutral word would assert
that the comparison group is the general population — a *stronger* claim than
the one being removed, and a false one. "The reference sample" says exactly what
is true: there is a specific sample, it is named elsewhere, and this is not a
claim about people in general.

**Nothing was hidden.** The methodology page still names Kliem et al. 2025, the
representative German sample, the by-age-band table, the 25-country GSE pool and
its N=19,120, and still says in full that being compared with Germans your own
age is more precise but no more relevant to life in Thailand. Three assertions
in `tests/methodology.test.mjs` pin those strings and were untouched. A new test
in `tests/who5-norms.test.mjs` asserts the inverse — that no board-facing
population, summary or note names the norming country — so the split cannot be
undone by accident.

**Thai-sourced populations stay named** ("Thai adults", "Thai workers", "Thai
employees"). The asymmetry is deliberate: naming Thailand tells this app's
reader something they can use, and naming Germany does not.

### Not changed

No score, percentile, grade, Balance Index value or comparison code moves. This
is a string release: `benchmarks.js` labels, their Thai counterparts, one
relaxed and one added test assertion, and the version sites. No schema change,
no migration.

## [2.9.0] — 2026-07-30 (APP_VERSION 41)

### The mental percentile is now read from a table, and read by age band

The WHO-5 study this app has cited since v26 — **Kliem et al. 2025, *Frontiers
in Psychology* 16:1592614, doi:10.3389/fpsyg.2025.1592614**, N=2,515,
representative German sample fielded June–October 2021 — publishes more than the
mean and SD the app was using. Its **Table 2 gives the full cumulative percentile
distribution, broken down by age band** (16-24, 25-34, 35-44, 45-54, 55-64,
65-74, 75+). This release reads that table instead of approximating it.

**Why that matters: the old number was wrong, not merely imprecise.**
`normalCdf(score, 67.56, 22.96)` assumed the WHO-5 is normally distributed. It is
not — the same paper reports **Skew = −0.90**. At a score of 68/100 the normal
approximation returned about the **51st** percentile; the study's own pooled
column says **42.4**. That is an ~8-point error sitting in the middle of the
range, where most people are.

**And the age effect is large.** A score of 60/100 is the **20.3rd** percentile
among 25-34 year olds and the **59.7th** among the over-75s — a ~40-point swing
that the pooled figure erased. Mental well-being was being compared against the
wrong people in a way that had a measurable size.

**Nothing is interpolated, fitted, or inferred.** A WHO-5 sum is an integer 0–25
and the app's 0–100 score is that × 4, so *every* score the app can produce —
0, 4, 8 … 100 — is a printed row of Table 2. This is the first benchmark in the
file that reads a published number straight out and does no arithmetic on it at
all. It is also why the new method is called `norms` rather than reusing
`distribution`: there is no longer any distributional assumption to name.

**Its uncertainty band was deliberately not narrowed** (still ±6, ±3 when
verified). Sampling error is no longer the dominant error term — the
German-versus-Thai population mismatch is, and no margin captures that. A tighter
band would be precision theater about the wrong quantity.

### Grades can move without anyone answering anything

`benchmarks.js` states a principle: *"A grade must only move when the person's
own answers move it."* **This release deliberately breaks it for one aspect.**
The mental percentile changes for every user, so the mental grade can change, and
grade-driven pledge ordering can reorder with it.

That principle exists to stop grades drifting when band geometry is adjusted for
convenience. This is the other case: the old rank was **measurably wrong by ~8
points at the mode**, and the replacement is read from the same study's own
table. Correcting a wrong rank is the one legitimate reason to move a grade, and
it is stated here rather than buried. Concretely, the pinned test fixture at
WHO-5 68/100 with no age recorded moves from the **50th percentile to the 42nd**.

**Nothing else moves.** Proved by test, not asserted: the eight 0–100 scores,
`AVERAGE_ASPECT_SCORES`, the Balance Index, the at-or-above-average tally and
comparison codes are all byte-identical to v40 — one test holds the scores fixed,
varies only age, and checks each of them. **v2 comparison codes stay valid. No
migration, no schema bump.**

### Three published cells were repaired, and it is documented

Because Table 2's values are unsmoothed empirical distributions, its pooled
column must equal the count-weighted mix of the paper's own supplementary male
and female tables — an exact identity for this kind of data. It holds on **179 of
182 cells** to within 0.30. Three cells fail it badly, and each is an exact
duplicate of the cell above it in its own column: a cell-duplication error in
production. The worst, at score 80 in the 55-64 band, is off by **18.7 percentile
points** at the single most-populated cell in the table — large enough to be a
grade error on its own.

The reconciled values are stored, with the printed value, the corrected value and
the evidence recorded inline beside each one and pinned by test so nobody
"corrects" them back. No erratum has been published by the journal.

### A factually wrong comment, corrected

The relationships benchmark argued the direction of its UCLA-3 bias from a claim
that loneliness is U-shaped across the lifespan. Two Meta-Gallup datasets
contradict it: the 2022 seven-country pilot found *no* notable age relationship in
four countries and found the over-65s **less** lonely in the other three, and the
2023 global release (142 countries) reports 27% lonely at 19-29 against 17% at
65+. The direction of the error is **unknown**, not U-shaped. Relationships stays
unranked — the objection that actually holds is the population and response-scale
mismatch, which never needed the U-shape.

### Honest labelling

Age-banding a German norm makes the claim *"the average German your age"*, not
*"the average human"*. That is strictly better and it removes a real error, but it
does not make the reference population any more relevant to life in Thailand. The
methodology page and the aspect page both say so in as many words. The
improvement is in precision, not in relevance, and the copy is not allowed to
blur the two.

### Changed

- `benchmarks.js`: `WHO5_PERCENTILE_TABLE` (26 × 8, frozen, with the citation,
  the verbatim caption and note, the fieldwork dates and the errata record);
  `who5AgeBand()`; `mentalBenchmark(profile, baseline)`; new `norms` method in
  both margin tables; `WHO5_POPULATION_LABELS` as a literal-keyed map so the
  age-band names are visible to the i18n scanner.
- `benchmarks.js`: **a shared float bug**, found by the new tests. `toPercentile`
  did `Math.round(p01 * 100)`, so a value of 28.5 round-tripped through `/100` to
  28.4999… and rounded **down**. Split out `clampPercentile()` for values already
  on 0–100. No other benchmark changes value.
- `benchmarks.js`: the raw WHO-5 is snapped to 0–25 before the lookup. A lookup
  can miss where a formula could not — a hand-edited import carrying `17.5` would
  have indexed a non-existent row and taken the whole dashboard down.
- `views/methodology.js`: the mental provenance row names the table and the age
  band, with a new "Ranked from a published table" claim distinct from a fitted
  rank, plus a paragraph on what the age band does and does not buy.
- `views/helpers.js`: `methodTag()` gains `norms`, kept distinct from
  `distribution`.
- `th.js`: the age-band population labels, the reworded note, and the new
  methodology copy; the retired pooled-norm string pruned.
- `tests/who5-norms.test.mjs` (new, 18 tests) — table integrity and transcription
  guards, the three errata pinned, age routing at all 14 boundaries, the
  normality defect documented so reinstating `normalCdf` fails, and the
  blast-radius proof. `tests/benchmarks.test.mjs` and
  `tests/methodology.test.mjs` amended. **348 tests.**

## [2.8.0] — 2026-07-30 (APP_VERSION 40)

### Guideline checks — comparison that needs no norming sample

v39 established that no representative Thai general-adult norm is published for
any of the twelve instruments here, and said so on every surface. That left a
real question unanswered: if a percentile can't be trusted for some aspects,
what *can* be compared?

This release answers it with a second, independent kind of comparison. A **norm**
describes what people do and needs a sampled population. A **criterion** — a
published guideline — states what a body needs and needs no sample at all. That
is why a WHO recommendation applies to a Thai user without the cross-cultural
problems that make pooled questionnaire norms invalid rather than merely
unavailable (reference-group effect, response-style differences, no measurement
invariance — more data cannot fix any of those).

The pattern was already here in miniature: `relationshipsBenchmark` has used the
LSNS-6 `< 12` cutoff since v39 precisely because it is the instrument's own
published threshold rather than something derived from a sample. This
generalizes it.

**Six checks**, each verified verbatim at its primary source on 2026-07-30:

| Check | Guideline | Source |
|---|---|---|
| Aerobic activity | 150 min moderate or 75 min vigorous per week, or a 2:1 mix | WHO 2020 |
| Muscle strengthening | 2+ days/week | WHO 2020 |
| BMI | under 23.0 — the Asia-Pacific line | WHO WPRO |
| Sleep | 7–9 h, or 7–8 h from 65 | NSF (Hirshkowitz et al. 2015) |
| Fruit and vegetables | 400 g/day ≈ 5 portions | WHO healthy diet |
| Well-being | above 50/100 on WHO-5 | Topp et al. 2015 |

### The additive contract

Criteria feed **nothing**. Not scores, not percentiles, not grades, not the
Balance Index. `grades.js` derives every grade from a percentile and documents
why mixing bases is refused — *"falling back to the raw score would grade three
aspects on a different basis from the other five."* "Meets the WHO activity
guideline" and "top 30% of Thai earners" are not the same kind of claim, so a
criterion must never become a grade.

Consequently this release needs **no schema change, no migration and no
recalibrated bands**. `tests/criteria.test.mjs` pins `AVERAGE_ASPECT_SCORES` and
a fixed-profile Balance Index to their v39 values, so any future coupling to
scoring fails loudly instead of silently moving every user's grade.

`unmeasured` is a first-class status alongside met/unmet, following the same rule
as the v39 UNRANKED state: the app never having asked is different information
from the user falling short, and collapsing the two would invent a verdict.
Strength-training days are `unmeasured` today — the weekly review has no field
for it yet, and the criterion reads `profile.weeklyStrengthDays` defensively so
adding one needs no change in `criteria.js`.

### Two defects this surfaced and fixed

- **The BMI note showed the wrong line to Thai users.** `benchmarks.js` reported
  whether BMI was under **25** while `averages.js:45` was already reasoning on
  the *Asian* band — the codebase knew the right cutoff in one file and
  displayed the wrong one in another. A user at BMI 24 was told they were below
  the line; the WHO Western Pacific classification puts overweight at **23.0**
  because cardiometabolic risk rises earlier in Asian populations. The note now
  states the 23.0 line, and keeps the Thai NHES share pinned to the `>= 25`
  figure it actually measures as a separate clause — no verified Thai share at
  `>= 23` exists, and interpolating one would be inventing data. Note text only;
  no percentile changed.
- **The vegetable pledge default undershot the guideline it cites** — 3
  portions/day against WHO's 400 g ≈ 5. Now 5. Prefill only: `veg` is not in
  `createDefaultPledges()`, `min` still admits every previously-valid target, and
  pledge XP is fixed, so no stored pledge is invalidated.

### Deliberately excluded, and said so on the methodology page

- **Water.** EFSA's 2.0 L / 2.5 L adequate intake is *total* water including
  moisture from food, while the app measures drinking water. Citing it would
  repeat the plastics per-day/per-week unit error this project already fixed
  once. The 2 L pledge is labelled a convention, not a guideline.
- **Sedentary time.** WHO says only "limit" it, with no number — nothing to pass
  or fail.
- **Finance, social contribution, environment, humanity's future.** No
  institution publishes a per-person threshold. What counts as enough income or
  enough giving is local, so these keep their Thai norms and two-stage bands.
- **Fruit.** The guideline covers fruit *and* vegetables; the review asks only
  about vegetables, so the check is stricter than WHO intends. Disclosed in the
  detail line and on the methodology page rather than papered over.

### Two test-guard gaps found while doing this

Both are pre-existing and now closed or documented:

- `tests/i18n-coverage.test.mjs` scans a **hand-maintained** file list, so a new
  root module carrying `t()` literals escapes it silently. `criteria.js` proved
  it — none of its ~20 strings were flagged on the first run. Added to the list,
  with a comment saying to do the same for future modules.
- The literal scanner's regex only matches a string sitting *directly* after
  `t(`/`tp(`, so `tp(bmi < 23 ? "…" : "…")` in `benchmarks.js` is **invisible**
  to it. Those two BMI strings are maintained by hand in `th.js` and carry a
  comment saying so — if the English changes without the Thai, Thai mode falls
  back to English with no test failure.

### Files

- **New** `criteria.js` (~300 lines, pure: no DOM, no storage) — six criteria,
  `CRITERION_STATUS`, `evaluateCriteria`, `criteriaForAspect`, `criteriaTally`.
- **New** `tests/criteria.test.mjs` — every threshold at its boundary
  (149/150 moderate, 74/75 vigorous, the 2:1 mix, BMI 22.98/23.01, sleep
  6.9/7/9/9.1 and the 65+ band, veg 4.9/5, WHO-5 raw 12/13), the `unmeasured`
  states, source resolution, hostile-value coercion, both defect guards, and the
  additive contract.
- `benchmarks.js`: `SOURCES` exported so criteria cite from one registry; five
  new citation entries; BMI note rewritten; `whoWproBmi` added to the physical
  source list.
- `views/helpers.js`: new `criteriaCard()`. `views/aspect.js`: renders it after
  the grade explainer. `views/methodology.js`: new card, `CRITERION_ROWS` table
  and the exclusions.
- `goals.js`: `veg.def` 3 → 5. `index.css`: `.criteri*` selectors, no existing
  selector touched. `sw.js`: `+ ./criteria.js`. `th.js`: ~49 keys added, 3
  orphans replaced.

329 tests, lint clean, EN/TH verified.

## [2.7.0] — 2026-07-29 (APP_VERSION 39)

### Say who you are compared with — and stop ranking where we can't

A literature sweep of all twelve instruments this app uses established that **no
representative Thai general-adult norm is published for any of them.** Every
Thai figure that exists is a non-representative proxy: hospital outpatients,
university students, or older adults. Two of the numbers already in the app were
worse than foreign — they were from the wrong generation.

Until now every percentile was captioned *"Ahead of about N% of people like
you."* That sentence was true only for the Thai-sourced aspects. It was being
printed next to a German community norm, a 25-country pooled norm, and — for
relationships — a US sample **aged 57 to 85**.

**Changed**

- Every benchmark now declares the **population** it ranks against, and the UI
  names it: *"Ahead of about 62% of adults in a German community sample"*. The
  generic phrasing survives only as a fallback.
- **`relationships` no longer produces a percentile or a letter grade.** Its two
  instruments are normed on older adults (UCLA-3 on US ages 57-85, LSNS-6 on
  European over-65s). Loneliness is U-shaped across the lifespan, so the UCLA
  norm likely makes working-age users look lonelier than they are, while the
  LSNS norm never counted workplace ties and likely makes them look better
  connected. Two unquantified biases pointing opposite ways is not a percentile.
  The aspect still shows both raw readings and the LSNS-6 `< 12` isolation
  cutoff — that threshold ships with the instrument and does not depend on the
  norming sample.
- New **"Not ranked"** state, distinct from "Not graded". "Not graded" means you
  have not answered yet and can unlock it; "Not ranked" means the app has your
  answers and is declining to rank them. Rendered on the dashboard row, the
  aspect page and the grade chip, always with the reason attached.
- `#/methodology` gains **"Who you are actually compared with"** — a table of
  all eight aspects naming the reference sample, its country, its age band, and
  whether a rank is claimed at all.
- `SOURCES` labels for UCLA-3 and LSNS-6 now state their age bands outright, and
  the Thai-norm sourcing note in `benchmarks.js` was rewritten: it had described
  both as foreign *general-population* norms, which they are not.

**Not changed:** the Balance Index, the "N of 8 aspects at or above average"
headline, and every aspect's 0-100 score. Those run on raw scores against the
derived population average in `averages.js`, not on percentiles, so removing one
rank does not move them.

**Why it matters:** a percentile is a claim about rank within a comparable
group. Where the group is not comparable, the honest output is not a softer
number — it is no number, plus the reason. 294 → 298 tests.

## [2.6.1] — 2026-07-29 (APP_VERSION 38)

### The non-goal, written down

The app prints a great many numbers about a person: eight scores, eight
percentiles, eight letter grades and one index. Everything above this entry was
built to make those numbers *honest*. Nothing in the app had ever stated the
limit on what an honest number can be taken to mean.

`#/methodology` now says it, in the intro card, immediately after the
not-a-diagnosis disclaimer:

> One thing this app does not measure: your worth as a person. Every number here
> is built from behavior you reported and circumstances you were handed — what
> you earn, how you slept, who is near you, how much time you have — and all of
> those move. Read a low score as a description of a situation, never as a
> judgment on the person living in it.

Three deliberate choices in that wording:

- It names what the numbers **are** built from, not only what they are not. A
  bare "this doesn't measure your worth" is a reassurance; naming behavior and
  circumstance is an argument, and an argument survives a bad week.
- "Circumstances you were handed" is the load-bearing phrase. Several aspects —
  finance most obviously, but also relationships and physical — score
  conditions a person did not choose. A grade on those is a description of a
  situation, and the sentence says so.
- It is **not** softened at the low end and it is not hidden in fine print. It
  is styled apart (`.methodology-nongoal`, navy with a rule down the left) so it
  reads as a statement of intent rather than a legal footer.

`tests/methodology.test.mjs` pins all four claims — including the class name —
so a future copy edit cannot quietly drop it.

### Files

- `views/methodology.js`: one `<p>` in the intro card.
- `index.css`: new `.methodology-nongoal`. No existing selector touched.
- `th.js`: +1 key.
- `tests/methodology.test.mjs`: +1 test, 4 assertions.

No scoring, schema, or state change. 295 tests.

## [2.6.0] — 2026-07-29 (APP_VERSION 37)

### The three outward aspects finally measure something

Social contribution, environment and humanity's future carry this app's actual
thesis — three of eight aspects point *away* from the self, which is what makes
this unlike a sleep-and-steps tracker. They also had the thinnest instruments in
the app. Measured across the entire input space, here is every percentile they
could **ever** return:

| Aspect | Reachable percentiles | Reachable grades | Driven by |
| --- | --- | --- | --- |
| Social Contribution | 24, 62, 82, 88 | D, C, B — **A unreachable** | 2 booleans |
| Environment | 10, 20, 34, 50, 64, 78, 90 | D, C, B, A — F unreachable | 1 number (plastic/day) |
| Humanity's Future | **30, 70** | **C or B, and nothing else** | 1 checkbox |

Donating ฿50 and ฿50,000 produced an identical percentile. All five LFIS items,
all six GEB items and all five PTM items moved the *score* but had **zero**
effect on the percentile — which is what the letter grade, the standing
sentence and the pledge ordering are all built from.

This was not sloppiness. CAF, the Pollution Control Dept and OECD publish
participation **rates and averages**, not distributions, and `benchmarks.js`
refuses to invent a curve it cannot cite. The thinness was the price of that
honesty.

**Two-stage, band-locked percentiles** keep the honesty and add the resolution:

1. the **cited rate** decides which band you are in — the published claim, and
   the only thing that can move you across a boundary;
2. the **measured intensity** (the instrument composite) decides where inside
   that band you sit.

Band-locked means stage 2 can never cross a boundary stage 1 set. The strongest
possible non-donor still ranks below the weakest donor; a 10-pieces-a-day
plastic user can never pass someone at zero. Measured after the change:

| Aspect | Distinct percentiles | Grades |
| --- | --- | --- |
| Social Contribution | 4 → **31** | all five |
| Environment | 7 → **35** | all five |
| Humanity's Future | 2 → **10** | all five |

- `benchmarks.js`: new `positionInBand()` / `intensityOf()` helpers and a shared
  `TWO_STAGE_NOTE` disclosure rendered on all three aspects. The three benchmark
  functions now take `baseline` (the raw `ptm`/`geb`/`lfis` sums onboarding
  already stored but never used for standings). `getAllBenchmarks(state)` is
  unchanged; no exported signature moved.
- Social contribution's within-band position blends the five PTM items with
  **giving as a share of income**, capped at 5% — magnitude is precisely what a
  yes/no participation rate cannot capture. Falls back to PTM alone when income
  is unknown.
- **Nobody gets silently regraded.** When an instrument was never answered
  (older saves, express onboarding), the percentile returns the *exact*
  pre-existing fixed value rather than the band midpoint — a test pins all 15
  legacy values. An early draft used the midpoint and moved a volunteer from 82
  to 90 (B → A) for doing nothing; that is the bug this fallback exists to
  prevent. A grade may only move when the person's own answers move it.
- Scores, `AVERAGE_ASPECT_SCORES`, the Balance Index and the new headline
  sentence are all untouched — they run off the calculators, not the
  benchmarks. No schema change, no migration.
- `views/methodology.js` + `th.js`: the two-stage design is stated on the
  methodology page and in the note under every affected standing. A hidden fudge
  would be worse than the thin instrument it replaced.
- `tests/benchmarks.test.mjs`: six new tests — resolution, the three band-lock
  invariants, exact legacy fallback, giving-share ordering, and that every
  affected aspect discloses the design.

## [2.5.0] — 2026-07-28 (APP_VERSION 36)

### The app finally says its thesis in one sentence

This app exists to answer one question — *"am I at least the average of the
population?"* — and until now it never answered it directly. The answer was
implied in three places at once: eight per-aspect percentiles, the dashed
population polygon on the radar, and the Balance Index (where 50 *is* the
average person). A reader had to assemble it themselves.

The Balance Index card now states it outright, above the methodology caption:

> **You are at or above the population average in 5 of 8 aspects.**

- `grades.js`: new pure export `aspectsAtOrAboveAverage(aspects)` → `{count,
  total}`. "At or above" is judged on the **population-relative** standing
  (`relativeToPopulation(...) >= 50`), the same scale the Balance Index runs
  on, so the sentence and the number beside it can never disagree. Equivalent
  to `score >= populationAverage`, but routed through `relativeToPopulation`
  so the definition of "average" lives in exactly one place — a test pins the
  two readings together.
- **Not softened at the low end.** `0 of 8` renders as plainly as `8 of 8`.
  Special-casing bad news would make this a congratulation engine instead of a
  mirror; the forward-looking half of the answer is the existing gold
  `weakestAspect` line directly beneath it ("Lifting Environment would move it
  most"), so the card reads fact → lever.
- `views/helpers.js`: `balanceIndexBlock(index, band, weakest)` gains an
  optional 4th argument `standing`. Placed **above** the harmonic-mean caption
  on purpose — the reading order is now *what the number is → what it means
  about you → how it was built*.
- `index.css`: `.balance-index-standing` at 0.88rem/600, sized between the
  1rem title and the 0.76rem caption. Navy rather than gold: this is a
  statement of fact, and the gold line below it is the call to action.
- `views/dashboard.js`: computes `standing` alongside `index`/`weakest` and
  passes it through. `renderDashboard`'s signature is unchanged.
- `th.js`: one new string.
- `tests/grades.test.mjs`: four new tests. The boundary is pinned hard —
  *exactly at* the population average must **count** (the claim is "at or
  above"), one point under must not. An off-by-one here would tell a person
  standing at the average that they are below it.

### Peer Comparison defanged → "Side by Side"

The board ranked people. This app exists to tell one person whether they are at
least the average of the **population** — a comparison nobody loses, since
everyone can be above average on volunteering and nothing breaks. Ranking the
same eight scores against five friends asks a different and worse question:
*who is winning*. It turns "I could give more" into "I'm fine, better than
Ken", and no version of that helps anyone lift anything.

The tell was already in the code: **sample/NPC profiles filled the board when
it was empty**. A board that has to invent opponents to look populated is a
board nobody was filling.

Kept: comparison codes, the sharing flow, the wire format (`LQ1-…` codes from
before v2.0 still decode), and the route id `leaderboard` — so no cached path,
bookmark, or shared code breaks.

Removed: the **Rank** column and its gold/silver placement badges, the **Tier**
column, sorting by Balance Index, the Balance Index itself (a composite figure
for another person is a score to beat), and all six sample profiles.

In their place, `views/leaderboard.js` renders an **aspect matrix**: rows are
the eight aspects, columns are the population average, then you, then everyone
in the order they were added — an order that is fixed and meaningless on
purpose. Each cell carries a ▲/▽ mark for whether it clears the population
average for that aspect, using the same test as the new dashboard headline, so
both screens give one person the same verdict. Beneath it, one line per
participant: *"Ken clears the population average in Mental, Relationships,
where you do not yet."* — the one thing a peer can tell you that the population
cannot, framed as something to learn from rather than a deficit.

- Tab label "Peer Comparison" → "Side by Side" (`index.html`, `app.js`). The
  route id and module filename stay `leaderboard` deliberately; the module
  header explains why it is not one.
- `index.css`: `.npc-tag` retired; new `.sbs-*` block. No rank-badge styling
  survives.
- `th.js`: 9 new strings; **17 pruned** — `Rank`, `Participant`, `Balance`,
  `Tier`, `Sample`, the two sample-count plurals, the old intro copy, and the
  six NPC names (Nadia, Marcus, Priya, Kenji, Sofia, Liam). `Population
  average` was already defined for the radar legend and is reused.
- `tests/views-xss.test.mjs`: two new tests. One escapes a hostile participant
  name — this is the only view rendering a name **someone else authored**, so
  it is attacker-controlled by construction rather than by a corrupt backup.
  The other is a guard on the *design*: it fails if a rank, tier, or sample
  column returns, or if a far stronger participant is ever sorted ahead of the
  user.
- `README.md`: feature entry rewritten, including why it is not a leaderboard.

## [2.4.1] — 2026-07-28 (APP_VERSION 35)

### Fixed

- **Aspect Scores rows no longer break across three lines.** The band chip
  ("Around average") was dropping onto a line of its own, and the method tag
  was splitting mid-phrase into `(vs participation` / `rates)`. Every row is now
  exactly two lines at a uniform height.

  Causes, measured in the browser rather than guessed at:

  | Symptom | Cause | Fix |
  | --- | --- | --- |
  | Chip on its own line | `.benchmark-plain-lead` inherited the **monospace** stack from `.benchmark-line`. Monospace is wrong for prose and ~20% wider: the sentence measured 309px and the widest chip 113px against a 429px card — over by **1px**. | Set `--font-sans` and 0.86rem on the sentence. Slack goes from −1px to +56px. |
  | Chip *orphaned* when it does wrap | The lead was a flex row, so the sentence was one unbounded item and the chip was the only thing able to wrap. | Inline flow, so the sentence wraps mid-phrase and the chip trails the last line. |
  | `(vs participation rates)` split | Nothing held the parenthetical together. | `white-space: nowrap`, scoped to `.benchmark-detail` so the standalone block tag on the aspect page is unaffected. |
  | Detail line wrapping | `.benchmark-detail` overrode to 0.75rem, overshooting the card by 6px. | 0.72rem — the size `.benchmark-line` already declares for this block. |

  Also corrects a hierarchy inversion: at 0.95rem this secondary sentence was
  *larger* than the aspect name above it (0.85rem).

  Desktop rows go 3 lines → 2 (115px → 42px); mobile 375px goes 3 lines → 2
  (115px → 80px). At a 277px card the sentence and chip cannot share a line at
  any legible size, so two lines is the floor there.

## [2.4.0] — 2026-07-28 (APP_VERSION 34)

Every question is now asked **once**. No schema change, no migration.

### The in-depth assessment stopped re-asking the baseline's questions

Five in-depth instruments are supersets of a short form already answered during
the baseline assessment, so they put **24 identical questions** to the user a
second time — the whole of CFPB-5 inside CFPB-10, GSE-6 inside GSE-10, LSNS-6
inside LSNS-R, RAS-3 inside RAS-7, Grit-S inside Grit-12. Each of those is now
asked only at onboarding, and the in-depth form asks only the items the short
form does not cover:

| Section | Instrument | Was | Now |
|---|---|---|---|
| Finance | CFPB-10 | 10 | **5** |
| Personal Goals | GSE-10 | 10 | **4** |
| Personal Goals | Grit-12 | 12 | **8** |
| Relationships | LSNS-R | 12 | **6** |
| Relationships | RAS-7 (couples) | 7 | **4** |

A coupled user's in-depth assessment drops from 94 questions to 70.

**Nothing was removed from a published scale.** Every instrument is still scored
over its full item set, because the baseline already stores `rawSum(shortForm)`
— a sum over precisely the carried items — so the full-length raw sum
reconstructs exactly:

```
deep[key] = baseline[shortForm] + rawSum(answers to the remaining items)
```

`DEEP_NORM`'s ranges and the official CFPB lookup table therefore apply
unchanged, and a carried submission produces the identical raw sum to
administering all ten items (asserted in `tests/deep-carry.test.mjs`). This is
also why no schema change was needed: the sums being reused have been stored
since v1, so **existing saves get the shorter forms immediately**.

Three invariants make the arithmetic safe, all now enforced by tests: a carried
item must match its onboarding item in **text** and in **option values**, and
the carried set must cover the short form **completely and exactly once**.
Violate any one and the sum would silently double-count or drop items — a wrong
score with no error.

- `surveys.js`: new `DEEP_CARRY` map and `deepAskIndices(deepKey, baseline)`,
  the single source of truth for both rendering and scoring so the two cannot
  disagree about which items were asked.
- Grit-S items 2 and 4 now use the **canonical** wording (`Setbacks don't
  discourage me.`, `I am diligent.`). They previously carried a non-standard
  merged second clause, which was both a fidelity problem and the one thing
  blocking those items from carrying over. Item count, order, and option scale
  are unchanged, so stored `baseline.grit` sums remain valid.
- Everything is still asked in full when there is no short-form sum to carry:
  an older import missing the key, or `ras` for someone who was single at
  onboarding and is coupled now.
- `submitDeepAssessment` accepts either shape — the asked subset or the whole
  canonical scale — telling them apart by length, so a caller holding the full
  array stays correct. Any other length is a caller bug and is dropped rather
  than summed into a wrong score.
- Straight-line detection now judges the items **actually put to the user**.
  Coverage is unchanged: the reduced CFPB-10, Grit-12 and RAS-7 sets stay
  mixed-keyed, and the sets that become uniformly keyed (GSE-10, LSNS-R) were
  never judged anyway.
- `th.js`: one new string; the two merged Grit variants pruned (their canonical
  replacements were already translated for Grit-12).

## [2.3.1] — 2026-07-25 (APP_VERSION 33)

Copy, plus the guards that keep it from rotting again — no schema change, no
migration, no behaviour change.

### Stale "log routines" vocabulary retired

Three completeness notes still told users to **log routines**, an instruction that
has been impossible to follow since v27/1.5.0 removed daily activity logging
(`views/actions.js` and `views/ledger.js` are gone; there is no ledger to log
into). They now point at the **Weekly Review** (`#/review`), which is the thing
that actually confirms an estimated score: `submitWeeklyReview` writes each
measured field and marks it `provided`, which is exactly what upgrades an
aspect's confidence tier off `estimated`.

- `views/dashboard.js` — the `assessmentComplete === false` quick-start note:
  "Log routines to shape them" → "Submit a Weekly Review to shape them".
- `views/dashboard.js` — the `estimatedAspects` completeness note: "or log
  related routines to confirm them" → "or submit a Weekly Review to confirm
  them".
- `views/aspect.js` — the per-aspect "Estimated score." note: "or log routines
  to confirm it" → "or submit a Weekly Review to confirm it".

The quick-start note is only reachable by saves made through the old express
onboarding path (`assessmentComplete === false`), which v32 removed — no *new*
save can set it. It is reworded rather than deleted precisely because those
pre-v32 saves are still live on the site.

### Erase-data dialog named a feature that no longer exists

`app.js`'s "Erase all data?" confirmation said it deletes *"every logged routine,
your goals, and your baseline assessment"* — naming, as the thing you are about
to lose, a feature deleted several releases ago. It now names what the save
actually holds: **"every weekly review, your pledges, and your baseline
assessment."** (`resetState` replaces the whole save, so all three are accurate.)

### 118 dead Thai keys pruned

`tests/i18n-coverage.test.mjs` only enforces code → TH, so a key whose English
string disappeared from the code stays in `th.js` forever. Those orphans were
where the pre-v27 vocabulary was still hiding. `th.js` goes **951 → 833 keys**,
all of them entries no longer reachable from any source file or data module:
the routine presets and ledger UI, the old rank tiers (`S-Rank`…), the retired
proficiency labels (`Developing`…`Exemplary`), the daily/epic quest machinery,
and the v1 commitment-pledge strings.

Verified before deleting: a key was kept unless it appears nowhere as a quoted
string literal in any source file **and** nowhere in the deep-walked exports of
every data module — the two ways `t()` can be reached, including the
`t(variable)` calls the coverage test cannot see. Two section headers left
labelling unrelated survivors were handled: `Routines ledger` → `Shared dialog
actions`, while `Routine presets` and `Missions` emptied entirely and were
removed.

### Changed

- `th.js`: the three completeness-note keys renamed to match their new English
  text (English strings *are* the i18n keys, so a rename that misses `th.js`
  silently falls back to English) and their Thai retranslated onto the existing
  weekly-review vocabulary — `ส่งการทบทวนรายสัปดาห์`, matching
  `"Complete Weekly Review"`.
- `app.js`: `showReward()`'s comment said "when a routine is logged"; its only
  caller is now `handleReviewComplete`.
- `i18n.js` / `sw.js`: comments citing "user-authored routine names" as the
  example of untranslatable text now cite the user's own name. The `i18n.js`
  header illustrated `t()` with `"Weekly Commitment"` — a string that had itself
  been dead since the commitment feature was removed, and whose `th.js` entry
  only survived the orphan sweep *because* that comment referenced it.

### Added: an orphan guard, so this cannot silently recur

`tests/i18n-orphans.test.mjs` asserts the direction nothing checked before —
**TH → code**. 118 dead keys accumulated precisely because
`i18n-coverage.test.mjs` only proves the reverse, so a key whose English string
left the code was invisible to CI forever.

It scans for each key as a **quoted string literal** in any source file. That
covers the `t(variable)` calls a literal-argument scanner cannot see: a value
reaching `t()` through a variable still has to be *written* as a quoted string
in the data module that defines it. The scan deliberately excludes `tests/` and
prose files — a key propped up only by a test asserting its translation, or by
a changelog entry describing the feature that was removed, is still dead. An
`ALLOWLIST` covers strings intentionally landing ahead of use, and a second test
fails when an allowlist entry outlives the key it documents.

Turning it on immediately caught two more, both of exactly that shape:
`"Activity recorded: +{xp} points{detail}."`, alive only because
`tests/i18n.test.mjs` used it as its `tp()` interpolation example, and
`"Foundational"`, alive only because one fixture still carried a `rank` field
from the removed tier system. The `tp()` test now interpolates a live string,
with its empty-value edge case moved onto a deliberately synthetic key so that
retiring a feature can never quietly delete that coverage again. `th.js`: 833 →
831.

### Fixed: privacy.html served a six-release-stale stylesheet

`privacy.html` pinned `./index.css?v=27`. `tests/consistency.test.mjs` checked
only `index.html` and `app.js`, so the page sat six versions behind without ever
failing CI. Bumped to `?v=33`, and `privacy.html` added to the guard's file list
— a page omitted from the check is a page nobody notices going stale.

## [2.3.0] — 2026-07-24 (APP_VERSION 32)

Two display/UX changes, no schema change and no migration.

### Percentile standing on its own line

On the Overview's **Aspect Scores** panel, each aspect's benchmark standing used
to cram the plain-language sentence, the band chip, the exact percentile, and the
method tag onto one line — which wrapped mid-phrase (worse in Thai, which runs
longer). The exact `Nth percentile · typical range …` detail now sits on its own
second line, under the "Ahead of about N% of people like you" sentence. EN and TH
both, since they share one template.

### Blank-first assessments with mandatory `*` markers

The three **answering** forms — first-time onboarding, the monthly re-assessment,
and the in-depth assessment — now start **blank**. Nothing is pre-filled or
pre-selected: every number field is empty, every survey question is unanswered,
and dropdowns start on a "— Select —" placeholder. Each mandatory field shows a
red **`*`**, and you cannot advance an onboarding step (or submit a check-in /
deep section) until every visible required field is answered and in range.

Consequently the onboarding **"Optional" steps and the "See my results now"
express shortcut are gone** — a first baseline is now always completed in full.
Birthday stays optional (privacy: the year is never asked for). The **Profile
page and Weekly Review are unchanged** — they are edit screens, so they keep their
pre-filled values.

### Why

Pre-filling let a user click through onboarding and be scored almost entirely on
default values they never actually chose — a silent, low-quality baseline. Forcing
a conscious answer for every field means each aspect score reflects the user's own
data. (A visible side effect: new baselines now read "High" confidence throughout,
because the "Estimated" badge only ever came from those silent defaults.)

### Changed

- `views/instrument-forms.js`: `numberField` gains an optional `opts`
  (`required`/`placeholder`/`field`) — the pre-filled 4-arg form used by the
  Profile page and Weekly Review is unchanged; instrument radios render blank
  with a `*` and an inline error slot; new `validateScope`/`clearScopeErrors`
  enforce completeness against a DOM subtree (native `required` can't, because
  onboarding hides earlier steps).
- `views/onboarding.js`: blank fields, `*` markers, `— Select —` dropdowns,
  per-step and final validation, Optional/express removed.
- `views/assessments.js`: check-in and each deep section validate before submit.
- `views/helpers.js` / `views/dashboard.js`: two-line compact benchmark standing.
- `index.css`: `.req`, `.input-invalid`, `.survey-question-invalid`.
- `th.js`: 7 new strings; 6 now-dead ones pruned (`See my results now`,
  `You can finish here anytime`, `Optional`, and the three `Optional — …` step
  blurbs). The i18n-coverage test only enforces code → TH, so orphaned entries
  never fail CI — and dead keys are where stale terminology hides. Kept
  `Quick-start results.`: the Overview still shows it to saves made with the old
  express path (`assessmentComplete === false`).

## [2.2.0] — 2026-07-24 (APP_VERSION 31)

A **Profile & Data page** (`#/profile`), reached from a new **Profile** button in
the header. It lets you hand-edit the slow-moving facts about yourself that
onboarding captured once and previously locked in: name, age, gender, region,
employment, relationship status, income, height/weight, digital literacy,
long-term investments, and birthday. Day-to-day quantities (sleep, water,
activity, plastics, donations…) stay in the Weekly Review — they are measured,
not typed.

The Export / Import / Reset Data controls **moved off the header** onto this
page, leaving the header as `[ไทย] [Profile]`.

### Why

Everything demographic was write-once at onboarding. A raise, a move to Bangkok,
a new relationship, or losing weight had no home — the only way to correct a
demographic fact was to wipe all data and re-onboard. Several of those facts feed
live scores (income and region drive finance; weight/height drive the BMI half of
physical; investments drive humanity's future; digital literacy feeds personal
goals), so being unable to update them meant the scores slowly drifted from the
truth.

### How scores update

A score-affecting edit is **re-measured through the same formulas onboarding
uses** and applied as a **delta** (`profileEditShifts`), so accumulated
check-in, deep-assessment, and weekly-review adjustments are preserved — the
edit never rebuilds a score from scratch and discards months of history. This is
the same delta philosophy as `weeklyAspectShifts` and the birthday-driven
`ageBandShifts`.

- **gender** and **employment** move only your benchmarks and recommendations,
  never a score — the page says so.
- A **relationship-status** flip updates recommendations immediately, but the
  relationships score refines at your **next monthly check-in**: a user who
  onboarded single has no romantic-satisfaction answers on file, and inventing a
  delta from data that doesn't exist would be dishonest.
- Editing **age** re-syncs your **Level** (Level *is* your age) — but only when
  you actually change age, so it never undoes a birthday-driven level-up.
- Editing profile facts awards **no XP** (a correction is not an achievement, and
  it can't be farmed).

No schema change and no migration — every field already existed on the profile.

## [2.1.0] — 2026-07-23 (APP_VERSION 30)

The **Balance Index is now population-relative**. Each aspect is rescaled
against its population average before the harmonic mean, so being *typical* on
any aspect counts as 50 — regardless that some aspects sit low across the whole
population (social contribution averages ~32, humanity's future ~44). An aspect
the whole population scores low on no longer structurally anchors everyone's
balance down. No data or schema change — every user's Balance *number* shifts,
but nothing needs migrating.

### Why

The index was the harmonic mean of the raw 0-100 scores, which have no
population reference. Because aspects like social contribution are low for
nearly everyone, they dominated the harmonic mean's drag: a person sitting at
the population average on all eight aspects scored ~52 ("Uneven balance") while
their *grades* — which are percentile-based — read straight C's ("typical
across the board"). The two readings contradicted each other, and the harsher
one was the one no realistic behavior could move. Rescaling against the
population average makes the index agree with the grades: average everywhere is
now exactly 50.

### Changed

- **Balance Index is population-relative.** `relativeToPopulation(score, avg)`
  maps each aspect through the fixed points `(0→0, populationAverage→50,
  100→100)` before the harmonic mean. 50 = the average person, and every aspect
  is equally reachable. The comparison board recomputes from each participant's
  shared aspect scores, so comparison codes are unchanged and codes shared
  before v2.1 still decode identically.
- **Balance bands recalibrated** to the relative scale: Strong ≥75, Steady ≥50,
  Uneven ≥30, Strained <30. An all-average life now reads "Steady balance",
  never "Uneven".
- **"Lift this first"** and the dashboard's weakest-aspect prompt now name the
  aspect furthest below *what is typical for it*, not merely the lowest raw
  score.
- Methodology page and the Balance Index caption rewritten to explain the
  population-relative scale; the dashed population-average line on the radar is
  now the index's 50 mark (EN + TH).

### Notes

- Aspect scores, comparison codes, and storage (schemaVersion 5) are untouched.
  Only the derived Balance *Index* changes meaning.

## [2.0.0] — 2026-07-22 (APP_VERSION 29)

**Breaking release.** Level now means your age, XP resets each year, and the
shareable comparison code drops the fields that leaked age and tenure. Existing
saves migrate automatically (schemaVersion 4 → 5) with no data loss — your
aspect scores, baseline, history, and lifetime XP all carry over.

### Why level = age

The old level was XP-derived (`xpNeeded = level × 100`), so it measured time
spent tapping the app, not anything about the person. There is no honest,
self-scorable measure of "developmental level" — every validated instrument
needs a trained human rater, ego stages are empirically reversible, and ~80% of
adults sit in three adjacent stages (near-zero discrimination). Age is a fact,
not a claim, and it sidesteps all of that.

### Added

- **Level = your age.** It starts at your current age and ticks up by one on
  your birthday — never down. Existing users jump from ~level 6 to their real
  age on first load; that is intended, and reads as a gift rather than a reset.
- **Seasonal XP.** XP now accrues *within* a level-year and resets at each
  birthday. Each closed year is filed to a **season archive** (`levelYears`)
  with its earned/possible ratio, so the reset reads as "year closed", never
  "progress wiped". Lifetime XP is preserved across the change.
- **Year review** (`#/year`, opens on the 1st of your birth month) — a
  forward-looking screen with the runway still left in the year, your season
  pace, per-aspect movement, and the `levelYears` trend. No pass/fail language
  anywhere.
- **Pace bar** on the dashboard: season XP earned vs. what your configured
  pledges make possible (`PACE_THRESHOLD = 0.55`, a tunable, not a researched
  figure — revisit after a real year).
- **Grade-driven pledge order.** The *Add a Pledge* catalog now leads with
  pledges for the aspects you are graded lowest on — a join of the existing
  A–F grades (`grades.js`) with each pledge's `aspect` tag. A D or F aspect
  surfaces its pledge first; nothing new is stored.

### Changed

- **Comparison code is now v2.** A shared code carries only your name and the
  eight aspect scores — **no level (age) and no points**. The board ranks on
  the **Balance Index** alone; the age-derived "rank" is gone. Codes shared
  before this release (v1) still decode — their level/points are simply read
  past and dropped.
- The dashboard status card shows level = age and the XP bar as season progress
  against the pace bar, not a climb to the next level.
- Crossing a CFPB age band (e.g. turning 62) recalculates finance as a **delta**
  applied to your current score, so accumulated check-in and deep-assessment
  adjustments survive; the year review names the recalculation.

### Migration (schemaVersion 4 → 5, automatic, zero data loss)

- Adds `birthMonth`/`birthDay` (asked once via a soft, non-blocking prompt —
  month and day only, never the year you were born), `season`, `lastLevelUp`,
  and `levelYears: []`.
- Sets `level := your age` (falls back to the existing level if age is
  unavailable); moves the current `xp` into `season.earnedXp`; preserves
  `lifetimeXp` intact.
- `possibleXp` accrues for every ISO week elapsed since the last accrual,
  whether or not a review was submitted, using the *current* pledge config for
  missed weeks (a documented approximation).

## [1.6.0] — 2026-07-21 (APP_VERSION 28)

Letter grades per aspect, and a single Balance Index summarising all eight.
Additive only — no schema change, no existing number moves.

### Added

- **Letter grades (A–F) per aspect**, shown on the dashboard rows and each
  aspect page. Grades derive from the aspect's **population percentile** — the
  cited comparison in `benchmarks.js` — never from its 0–100 score. The score
  is this app's own composite; the percentile is the part that compares you
  with published data, so it is the only part worth grading. Bands are
  percentile floors: A ≥ 90th, B ≥ 70th, C ≥ 30th, D ≥ 10th, F below.
- **The C band is deliberately wide** (30th–69th). Most people are typical, and
  a scale handing out D's at the 35th percentile would misrepresent an
  ordinary life.
- **"Not graded" instead of F for unanswered aspects.** `mental`,
  `relationships` and `personalGoals` have no benchmark until their baseline
  questionnaires are answered, so they render an explicit *not graded* chip
  with a prompt. Missing data is not a failing result, and grading those three
  off the raw score would have put them on a different basis from the other
  five.
- **Balance Index** — the harmonic mean of the eight aspect scores, on the
  dashboard. It is dominated by your *lowest* aspect: eight scores of 70 give
  70, while seven near 79 plus one at 10 give 42, though both average 70. That
  is the point — a summary that rewarded a high average would reward
  abandoning an aspect, and lifting a neglected aspect moves it far more than
  polishing a strong one. The block names the weakest aspect for that reason.
- **Methodology page** gains a "Grades and the Balance Index" section stating
  plainly that the Balance Index is **this app's own summary figure, not a
  published or validated measure** — unlike the eight aspect scores and their
  percentiles, no research proposes it. The app cites everything it can; a
  headline number that merely *looked* equally sourced would have quietly
  broken that.
- New `grades.js` (pure module) and `tests/grades.test.mjs` (16 tests, 100%
  line and function coverage), pinning band edges, the balanced-beats-spiky
  property, and zero/missing-score guards.

### Fixed

- **i18n coverage gap.** Band labels reach `t()` as variables (`t(band.label)`),
  which the literal scanner in `tests/i18n-coverage.test.mjs` cannot see, so a
  new band could ship untranslated and silently render English in Thai mode.
  The data-walking guard already used for surveys and pledge templates now
  also walks `PERCENTILE_BANDS`, `GRADE_BANDS` and `BALANCE_BANDS`.

### Notes

- A bottom-decile grade on Mental Health always renders with the existing
  support notice attached — never a bare "F". The WHO-5 cutoffs make this
  structural (every raw score that grades F also trips
  `getMentalHealthNotice()`), and a test asserts it so the two cutoffs cannot
  drift apart.
- Grades are personal-page only. They are deliberately absent from the
  comparison board and the shareable code.

## [1.5.0] — 2026-07-18 (APP_VERSION 27)

The weekly-review redesign: daily activity logging is replaced by ONE measured
self-report per ISO week, so using the app well takes minutes a week, not a
daily ritual.

### Changed (breaking)

- **Daily activity logging is removed.** The Activity Log tab, preset and
  custom routines, the 5-logs-per-day fatigue caps, and per-log flat score
  bonuses are all gone. In their place, the new **Weekly Review** tab asks for
  rough weekly quantities ("about 2 L of water a day", "exercised 3 days"),
  prefilled with last week's answers so an unchanged week takes seconds.
- **Scores are now measured, not nudged.** The quantities you report replace
  last week's values inside the SAME cited formulas that scored your
  onboarding (`weeklyAspectShifts` in `scoring.js`), so a behavior-driven
  aspect moves exactly as much as the measured change implies — never by a
  flat +N per tap. Survey-only aspects (mental, relationships) are untouched
  by reviews and still recalibrate via the monthly re-assessment, whose small
  consistency bonus now counts weekly reviews instead of logged actions.
- **Goals are now weekly quantity pledges.** Count-of-logs goals and the
  separate weekly commitment pledge are replaced by up to 6 pledges chosen
  from 10 measurable templates (hydration, sleep, exercise days, MET-minutes,
  vegetables, learning, plastics, savings rate, donations, volunteering).
  Every pledge is auto-graded by the weekly review — nothing to log day to
  day — with streaks tracked and fixed per-template points so a self-set
  target cannot farm the economy.
- **XP economy**: weekly review pays 60 base + each met pledge's 25-40. An
  engaged week lands near ~135 points; levels now track weeks of consistency
  rather than tap volume. Existing levels and lifetime points are preserved.

### Migration (schema v3 -> v4, automatic, no data loss where a v4 meaning exists)

- Kept: profile (XP/level/lifetime points), aspect scores, the full onboarding
  baseline (incl. in-depth sections), snapshots, re-assessment history,
  crewmates, and the old action log — retained as a read-only archive.
- Converted: the three default quests with a measurable equivalent
  (`daily_water` → hydration ≥2 L/day, `weekly_workout` → exercise ≥3
  days/week, `epic_savings` → savings rate ≥10%).
- Dropped: the breathing-exercise quest (`daily_sigh`), custom routines and
  custom goals (no measurable weekly quantity maps to them), the commitment
  pledge, daily rate-limit counters, and quest reset stamps.

### Added

- `#/review`: the prefilled weekly form (IPAQ activity grid, sleep, water,
  vegetables, learning, plastics, savings; donations/volunteering under a
  collapsed monthly section), a "reviewed this week" state naming the next
  review date, past-review history, and a dashboard banner + Recent Reviews
  feed. Completing a review chains straight into the monthly re-assessment
  when that is due — one ritual, two short steps.
- Goals tab rebuilt around pledge cards (target, last week's ✓/✗ with the
  measured value, streak badge) and a bounded add-pledge form.
- Aspect pages now show a "Measured Weekly" card naming exactly which review
  fields feed that aspect's score.

### Fixed

- Radar legend no longer renders as a squeezed side column: the chart
  container is now a flex column, so the legend sits centered below the SVG
  at full card width.
- Peer Comparison table scrolls inside its card on narrow screens instead of
  making the whole page pan sideways.
- On phones the four nav tabs form a balanced 2x2 grid instead of three tabs
  plus one stretched full-width orphan on a second row.

## [1.4.0] — 2026-07-17 (APP_VERSION 26)

### Added

- **The dashboard radar now shows the population average.** A dashed outline
  drawn under your polygon marks the score an average person would get, with
  a legend and a provenance caption. The average is not hand-picked: a
  reference person assembled from the same cited statistics the benchmarks
  use (median Thai income, typical activity levels, published questionnaire
  means such as WHO-5 67.56/100; app-authored scales at their midpoints) is
  scored through the exact calculators in `scoring.js` that score you, so
  the overlay can never drift from the formulas (`averages.js`, pinned by
  `tests/averages.test.mjs`). The chart's accessible name includes both
  series, and the methodology page documents the derivation.

## [1.3.1] — 2026-07-16 (APP_VERSION 25)

### Fixed

- **In-depth questionnaires no longer render half-Thai, half-English.** The
  deep instruments' item texts deliberately stayed in English (the
  clinical-item carve-out), but items shared with the onboarding short forms
  were already translated — so Thai mode showed forms like the CFPB-10 with
  five Thai and five English questions. All 72 deep-only item texts now have
  Thai translations (unofficial renderings, faithful to the published items;
  the methodology page still cites the canonical English instruments), and
  `tests/i18n-coverage.test.mjs` now walks every survey title, item, and
  option label so a partially translated questionnaire fails CI.

## [1.3.0] — 2026-07-16 (APP_VERSION 24)

Assessment validity sprint: instrument fidelity, scoring-integrity guards,
careless-response detection, and a public methodology page.

### Changed

- **CFPB financial well-being is now scored with the official CFPB conversion
  tables** (self-administered, age-banded 18–61 / 62+) instead of the linear
  approximation — both the onboarding 5-item scale and the in-depth 10-item
  scale, so the deep recalibration delta stays metric-coherent. The in-UI
  disclosure notes now describe the official table. Existing scores adjust on
  the next re-assessment or deep section, not retroactively.
- **The sleep instrument uses the standard 6-point Jenkins Sleep Scale
  response set** ("Not at all (0 days)" … "22–31 days", past month) instead of
  a compressed 4-option adaptation. Raw range is unchanged (0–20), so stored
  baselines need no migration.
- **CFPB item 5 ("My finances control my life") uses the official
  frequency response set** (Always … Never) rather than "describes me",
  matching the published worksheet.

### Fixed

- **Thai-mode terminology made consistent.** Grit is now ความมุ่งมั่น everywhere
  (ความเพียร reserved for "perseverance"), self-efficacy is uniformly
  การรับรู้ความสามารถของตนเอง, the in-depth assessment is เชิงลึก on the
  methodology page too (was แบบเจาะลึก), and the in-depth section titles reuse
  the exact aspect names (ร่างกาย, จิตใจ, การช่วยเหลือสังคม, อนาคตมนุษยชาติ).
  Also fixed the level-up modal doubling "ระดับ: ระดับ S", a stray space before
  Thai percentile labels, and five stale dictionary entries left from the
  benchmark rewrite.

### Added

- **Scoring-integrity test guards** (`tests/scoring-integrity.test.mjs`):
  every normalizer's endpoints and direction are derived from the instrument
  definitions and pinned — editing an option value or item count now fails CI
  instead of silently misscaling scores. Composite calculators are
  bounds-checked at both extremes.
- **Straight-line (careless-response) detection**: a mixed-keyed questionnaire
  answered with the same option position on every row is demoted to
  "unanswered" at onboarding (flagged on the aspect page), and a straight-lined
  in-depth instrument is rejected outright — it never enters scoring, cannot
  mark an aspect Verified, and earns no points.
- **Methodology page** (`#/methodology`, footer link, EN/TH): per-aspect
  formulas and composite-weight rationale, instrument citations, an explicit
  "app-authored items" disclosure for the three non-standardized aspects,
  confidence-tier and benchmark explanations, and a measurement-stability
  readout computed from re-assessment history.

## [1.2.0] — 2026-07-16 (APP_VERSION 23)

Architecture cleanup (review finding #13). No user-visible behavior change.

### Changed

- **`state.js` split along responsibility lines** to satisfy the 800-line file
  rule: `defaults.js` (canonical empty state + starter quests), `sanitize.js`
  (untrusted-import coercion), and `scoring.js` (pure instrument normalizers,
  the eight aspect calculators, check-in composites, deep-assessment math, and
  level ranks). `state.js` keeps only the stateful manager.
- **Scoring formulas now have a single source of truth.** The same formulas
  previously lived in three places — onboarding calculators, `submitCheckin`
  targets, and the component breakdowns in `aspects.js` — and could silently
  drift. All three now import from `scoring.js`.
- **Importing `state.js` no longer mutates the save.** Constructing the
  manager only *reads*; the boot maintenance (periodic quest resets, weekly
  snapshot) moved to an explicit `stateManager.init()` called from `app.js`.

### Added

- **CI coverage gate**: the test job now fails if line coverage drops below
  80% or function coverage below 70% (currently ~93% / ~88%). CI Node bumped
  to 22 for the `--test-coverage-*` threshold flags.
- **Three Playwright E2E flows** (`tests/e2e.mjs`, run in the CI smoke job):
  express onboarding → dashboard, logging a routine → points/history update,
  and the EN→TH language toggle persisting across a reload.

## [1.1.0] — 2026-07-15 (APP_VERSION 22)

Hardening pass across correctness, privacy, accessibility, and release safety.

### Fixed

- **Single-use plastics were asked per *week* but scored and benchmarked per
  *day*.** An honest weekly answer was read as a daily one, scoring roughly
  7× worse than reality and dragging down the Environment aspect. The question
  is now phrased per day, the default is 3/day, and
  `tests/consistency.test.mjs` pins the unit so it cannot drift back.
- **Stale `ui.js` served the pre-split monolith.** `ui.js` changed from a
  1,400-line module into a barrel over `views/*.js` while its URL stayed at
  `?v=21`, so any browser holding the old copy kept running the old code.
  Bumped to `?v=22` and added a guard test.
- **Torn deploys.** The service worker now fetches with `cache: "no-cache"`,
  forcing revalidation. The `?v=N` scheme only ever tagged three URLs while the
  module graph has ~66 relative imports, so a returning user could otherwise
  run a fresh `app.js` against stale modules.
- Charts (radar and trend) were invisible to screen readers; both now expose
  `role="img"` and a localized `aria-label` describing the data.
- The assistant's speech bubble was an `aria-live` region, so its typewriter
  effect streamed partial words to screen readers on every navigation.
  Announcements moved to a dedicated hidden region, fired only on activation.

### Security

- **Imported goals are now sanitized.** `renderQuests` prints
  `t(goal.type.toUpperCase())` unescaped, and neither `t()` nor `tp()` escapes,
  so a hand-edited backup could smuggle markup straight into `innerHTML`.
  Goals are rebuilt to a known shape on import (enum `type`/`aspect`, numeric
  rewards, bounded milestones) *and* escaped at the sink.
- Profile enum and numeric fields are coerced on import. An unknown `region` or
  `gender` silently missed every benchmark lookup table; out-of-range numbers
  poisoned the score math.
- Content-Security-Policy tightened to `'self'`/`'none'` throughout now that no
  off-origin asset remains.

### Changed

- **Fonts are self-hosted** (`assets/fonts/`). The app no longer contacts
  `fonts.googleapis.com` or `fonts.gstatic.com`, so no visitor IP reaches a
  third party, `privacy.html`'s "no third parties" claim is literally true, and
  the PWA is genuinely offline-capable. Only the weights actually used ship
  (400/500/600/700 — the old `<link>` also pulled an unused 300).
- `ui.js` split into focused modules under `views/`.
- Manifest `theme_color`/`background_color` corrected to the real palette
  (`#24344d` / `#f7f5f0`); they previously disagreed with the stylesheet and
  flashed the wrong colour on PWA launch. Dropped `orientation` lock.
- The Pages artifact now ships only what the app loads (~1.5 MB, was ~2.2 MB
  of the entire repo including `tests/`, `docs/` and unreferenced design
  images). CI verifies every `APP_SHELL` path is staged, because
  `cache.addAll` is atomic and one 404 silently kills offline support.

### Added

- Privacy page (`privacy.html`) reachable from an in-app footer, alongside
  source and version links. The PDPA statement previously existed only in the
  repo, invisible to users of the live site.
- Backup nudge on the dashboard once there is data worth losing and the last
  export is stale (or never happened), plus `navigator.storage.persist()` after
  onboarding. `localStorage` is evictable and a "clear site data" wipes it —
  this is the only warning before the data is simply gone.
- Modal dialogs now trap focus, close on Escape/backdrop, and restore focus to
  the invoking element.
