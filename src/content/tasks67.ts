/**
 * The maths and science of chapters 6 ("Stormen") and 7 ("Under vandet"), as plain functions
 * with grade-scaled numbers. tests/chapters67.test.ts checks every task has exactly one right answer.
 */
export type G = 2 | 3 | 4 | 5;
const gr = (g: number): G => Math.max(2, Math.min(5, Math.round(g))) as G;
export interface Choice { q: { da: string; en: string }; choices: { da: string; en: string }[]; answer: number }
const n = (x: number) => ({ da: String(x).replace('.', ','), en: String(x) });
const L = (da: string, en: string) => ({ da, en });

/* ---------- 6.1 the barometer ---------- */
export function baroDays(g: number): number[] { const d = { 2: 2, 3: 3, 4: 3, 5: 4 }[gr(g)]; return [0, 1, 2, 3, 4, 5].map((i) => 1016 - i * d); }
export const baroFall = (g: number) => ({ 2: 2, 3: 3, 4: 3, 5: 4 })[gr(g)];
export function baroTask(g: number): Choice[] {
  const v = baroDays(g), d = baroFall(g), G = gr(g);
  const first: Choice = G === 2 ? { q: L('Hvad sker der med lufttrykket dag for dag?', 'What happens to the air pressure day by day?'), choices: [L('Det stiger', 'It rises'), L('Det falder', 'It falls'), L('Det er det samme', 'It stays the same')], answer: 1 }
    : G === 3 ? { q: L('Hvad var lufttrykket på dag 4?', 'What was the air pressure on day 4?'), choices: [n(v[3]), n(v[2]), n(v[4])], answer: 0 }
    : G === 4 ? { q: L('Hvor meget falder lufttrykket hver dag?', 'How much does the air pressure fall each day?'), choices: [n(d), n(d + 1), n(d * 2)], answer: 0 }
    : { q: L('Hvad bliver lufttrykket på dag 8, hvis det bliver ved med at falde lige meget hver dag?', 'What will the air pressure be on day 8 if it keeps falling by the same amount each day?'), choices: [n(v[5] - d), n(v[5] - 2 * d), n(v[5] - 3 * d)], answer: 1 };
  return [first, { q: L('Når lufttrykket falder, betyder det tit …', 'When the air pressure falls, it often means …'), choices: [L('blæst og regn', 'wind and rain'), L('sol og stille vejr', 'sun and calm weather'), L('at det bliver nat', 'that night is coming')], answer: 0 }];
}

/* ---------- 6.2 the anemometer ---------- */
export function windData(g: number): { turns: number; secs: number; m: number } {
  return ({ 2: { turns: 23, secs: 60, m: 1 }, 3: { turns: 8, secs: 10, m: 2 }, 4: { turns: 30, secs: 10, m: 2 }, 5: { turns: 45, secs: 10, m: 2 } } as const)[gr(g)];
}
export function windTask(g: number): Choice[] {
  const w = windData(g), G = gr(g), dist = w.turns * w.m, speed = dist / w.secs;
  const first: Choice = G === 2 ? { q: L('Hvor mange gange drejede kopperne rundt på et minut? Tæl stregerne – de står i bundter af 5.', 'How many times did the cups turn in one minute? Count the tally marks – they come in bundles of 5.'), choices: [n(23), n(20), n(25)], answer: 0 }
    : G === 3 ? { q: L(`Kopperne drejede ${w.turns} gange på ${w.secs} sekunder. Hver omgang er ${w.m} meter. Hvor mange meter blæste vinden på ${w.secs} sekunder?`, `The cups turned ${w.turns} times in ${w.secs} seconds. Each turn is ${w.m} metres. How many metres did the wind travel in ${w.secs} seconds?`), choices: [n(dist), n(w.turns + w.m), n(w.turns)], answer: 0 }
    : { q: L(`Kopperne drejede ${w.turns} gange på ${w.secs} sekunder. Hver omgang er ${w.m} meter. Hvor mange meter i sekundet blæser det?`, `The cups turned ${w.turns} times in ${w.secs} seconds. Each turn is ${w.m} metres. How many metres per second is the wind?`), choices: [n(speed), n(dist), n(w.turns / w.secs)], answer: 0 };
  return [first, { q: L('Hvis kopperne drejer dobbelt så hurtigt, så blæser det …', 'If the cups turn twice as fast, the wind is …'), choices: [L('dobbelt så meget', 'twice as strong'), L('halvt så meget', 'half as strong'), L('lige så meget', 'just as strong')], answer: 0 }];
}

/* ---------- 6.3 strong shapes ---------- */
export type Frame = 'firkant' | 'skraa' | 'trekant';
export const FRAMES: Frame[] = ['firkant', 'skraa', 'trekant'];
export const FRAME_PLANKS: Record<Frame, number> = { firkant: 4, skraa: 5, trekant: 3 };
export const frameRigid = (f: Frame) => f !== 'firkant';
export const wallPanels = (g: number) => ({ 2: 3, 3: 4, 4: 5, 5: 6 })[gr(g)];
export const wallHolds = (w: Frame[]) => w.every(frameRigid);
export const wallPlanks = (w: Frame[]) => w.reduce((a, f) => a + FRAME_PLANKS[f], 0);

/* ---------- 6.4 chance ---------- */
export type Word = 'umulig' | 'usandsynlig' | 'sandsynlig' | 'sikker' | 'maaske';
export const chanceWords = (g: number): Word[] => (gr(g) === 2 ? ['umulig', 'maaske', 'sikker'] : ['umulig', 'usandsynlig', 'sandsynlig', 'sikker']);
export const WORD_TXT: Record<Word, { da: string; en: string }> = { umulig: L('Umuligt', 'Impossible'), usandsynlig: L('Usandsynligt', 'Unlikely'), sandsynlig: L('Sandsynligt', 'Likely'), sikker: L('Sikkert', 'Certain'), maaske: L('Måske', 'Maybe') };
export const CHANCE_EVENTS: { t: { da: string; en: string }; w: Word }[] = [
  { t: L('Solen står op i morgen.', 'The sun will rise tomorrow.'), w: 'sikker' },
  { t: L('En almindelig terning viser 7.', 'An ordinary dice shows 7.'), w: 'umulig' },
  { t: L('Lynet slår ned i den høje mast og ikke i det lave græs.', 'Lightning strikes the tall mast rather than the low grass.'), w: 'sandsynlig' },
  { t: L('Et lyn rammer præcis Pips solpanel i nat.', 'Lightning hits exactly Pip’s solar panel tonight.'), w: 'usandsynlig' },
];
export const chanceAnswer = (g: number, w: Word): Word => (gr(g) === 2 && (w === 'usandsynlig' || w === 'sandsynlig') ? 'maaske' : w);
/** Spinners for grades 4–5: [red sectors, all sectors]. Red = lightning. */
export const spinners = (g: number): [number, number][] => (gr(g) === 4 ? [[1, 4], [3, 4], [2, 4]] : [[1, 3], [2, 6], [3, 8]]);
export function spinTask(g: number): Choice[] {
  const sp = spinners(g), lbl = ['A', 'B', 'C'];
  if (gr(g) === 4) return [
    { q: L('Hvilket hjul giver oftest lyn (rødt)?', 'Which spinner gives lightning (red) most often?'), choices: lbl.map((x) => L(`Hjul ${x}`, `Spinner ${x}`)), answer: 1 },
    { q: L('Hvad er chancen for lyn på hjul C?', 'What is the chance of lightning on spinner C?'), choices: [L('2 ud af 4 – det er en halv', '2 out of 4 – that is a half'), L('1 ud af 4', '1 out of 4'), L('3 ud af 4', '3 out of 4')], answer: 0 }];
  return [
    { q: L('To af hjulene giver lige stor chance for lyn. Hvilke?', 'Two of the spinners give the same chance of lightning. Which?'), choices: [L('A og B', 'A and B'), L('B og C', 'B and C'), L('A og C', 'A and C')], answer: 0 },
    { q: L('Hvad er chancen for lyn på hjul C?', 'What is the chance of lightning on spinner C?'), choices: [L(`${sp[2][0]}/${sp[2][1]}`, `${sp[2][0]}/${sp[2][1]}`), L('3/5', '3/5'), L('1/3', '1/3')], answer: 0 }];
}

/* ---------- 7.1 water pressure ---------- */
export const pressureAt = (depth: number) => 1 + depth / 10;
export const bellStep = (g: number) => (gr(g) >= 4 ? 5 : 10);
export function pressureTask(g: number): Choice[] {
  const G = gr(g);
  const first: Choice = G === 2 ? { q: L('Sænk klokken. Hvad viser trykmåleren ved 30 meter?', 'Lower the bell. What does the pressure gauge show at 30 metres?'), choices: [n(4), n(3), n(30)], answer: 0 }
    : G === 3 ? { q: L('Klokken kan kun nå 50 meter ned. Hvad ville måleren vise ved 60 meter? Se på mønstret.', 'The bell can only go down 50 metres. What would the gauge show at 60 metres? Look at the pattern.'), choices: [n(7), n(6), n(60)], answer: 0 }
    : G === 4 ? { q: L('Hvad viser trykmåleren ved 35 meter?', 'What does the pressure gauge show at 35 metres?'), choices: [n(4.5), n(3.5), n(4)], answer: 0 }
    : { q: L('Hvor dybt er klokken, når måleren viser 6?', 'How deep is the bell when the gauge shows 6?'), choices: [n(50), n(60), n(40)], answer: 0 };
  return [first, { q: L('Hvorfor bliver trykket større, jo dybere klokken kommer?', 'Why does the pressure get bigger the deeper the bell goes?'), choices: [L('Fordi alt vandet ovenover trykker ned', 'Because all the water above presses down'), L('Fordi vandet bliver varmere', 'Because the water gets warmer'), L('Fordi fiskene skubber til klokken', 'Because the fish push the bell')], answer: 0 }];
}

/* ---------- 7.2 volume ---------- */
export const bellVolume = (g: number) => ({ 2: 8, 3: 12, 4: 24, 5: 60 })[gr(g)];
export const bellMax = (g: number) => (gr(g) >= 4 ? 5 : 4);
export const volumeOk = (g: number, w: number, d: number, h: number) => w * d * h === bellVolume(g) && [w, d, h].every((x) => x >= 1 && x <= bellMax(g));

/* ---------- 7.3 the reef ---------- */
export const REEF = ['tang', 'pindsvin', 'havkat', 'saelen'] as const;
export function reefTask(g: number): Choice[] {
  const q: Choice[] = [
    { q: L('Havkattene forsvinder fra revet. Hvad sker der med søpindsvinene?', 'The wolffish disappear from the reef. What happens to the sea urchins?'), choices: [L('Der bliver flere', 'There are more of them'), L('Der bliver færre', 'There are fewer'), L('Der bliver lige mange', 'There are just as many')], answer: 0 },
    { q: L('Og hvad sker der så med tangen?', 'And what happens to the kelp then?'), choices: [L('Der bliver mindre tang', 'There is less kelp'), L('Der bliver mere tang', 'There is more kelp')], answer: 0 }];
  if (gr(g) >= 4) q.push({ q: L('Der kommer mange sæler til revet. Hvad sker der med tangen?', 'Many seals come to the reef. What happens to the kelp?'), choices: [L('Mindre tang – sælerne spiser havkattene, så søpindsvinene bliver flere', 'Less kelp – the seals eat the wolffish, so the urchins grow in number'), L('Mere tang – sælerne spiser tangen', 'More kelp – the seals eat the kelp'), L('Ingenting – sæler og tang har ikke noget med hinanden at gøre', 'Nothing – seals and kelp have nothing to do with each other')], answer: 0 });
  return q;
}

/* ---------- 7.4 colours under water ---------- */
export const COLOURS = [['roed', '#e5533d', 5], ['orange', '#f08a2c', 10], ['gul', '#f2c230', 20], ['groen', '#4caf50', 30], ['blaa', '#2a6fd6', 60]] as const;
export type Colour = (typeof COLOURS)[number][0];
export const colourGone = (c: Colour) => COLOURS.find((x) => x[0] === c)![2];
export const colourSet = (g: number): Colour[] => (gr(g) === 2 ? ['roed', 'gul', 'blaa'] : gr(g) === 3 ? ['roed', 'orange', 'gul', 'blaa'] : ['roed', 'orange', 'gul', 'groen', 'blaa']);
/** The right order: the colour that disappears first comes first. */
export const colourOrder = (g: number) => colourSet(g).slice().sort((a, b) => colourGone(a) - colourGone(b));
export const COLOUR_TXT: Record<Colour, { da: string; en: string }> = { roed: L('Rød', 'Red'), orange: L('Orange', 'Orange'), gul: L('Gul', 'Yellow'), groen: L('Grøn', 'Green'), blaa: L('Blå', 'Blue') };

/* ---------- 7.5 coordinates ---------- */
export const GRID = 6;
export const COL_LETTERS = 'ABCDEF';
/** Grades 2–3 use chess-style A–F and 1–6; grades 4–5 use (x, y). Both count from the bottom-left corner. */
export const coordName = (g: number, x: number, y: number) => (gr(g) <= 3 ? `${COL_LETTERS[x - 1]}${y}` : `(${x}, ${y})`);
export const reefFinds = (g: number): [number, number][] => ({ 2: [[2, 2], [5, 5], [3, 4]], 3: [[2, 5], [6, 1], [4, 3]], 4: [[4, 2], [2, 4], [6, 5]], 5: [[5, 3], [3, 5], [1, 6]] } as Record<G, [number, number][]>)[gr(g)];
export const WRECK: [number, number] = [5, 1];
export function wreckTask(g: number): Choice {
  const [x, y] = WRECK, c = (a: number, b: number) => L(coordName(g, a, b), coordName(g, a, b));
  return { q: L('Sora har fundet et gammelt skibsvrag. Hvor ligger det på kortet?', 'Sora has found an old shipwreck. Where is it on the map?'), choices: [c(x, y), c(y, x), c(x, y + 1)], answer: 0 };
}
