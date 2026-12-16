/**
 * Chapter 6 "Stormen" and chapter 7 "Under vandet": missions, journal pages and puzzle windows.
 * Ch. 6 uses the weather station (from ch. 2) and a new storm post at camp; ch. 7 uses the jetty (from ch. 5).
 * Players who finished chapter 5 before these chapters existed simply continue into chapter 6.
 */
import * as K from './tasks67.ts';
import { done as D } from '../i18n/done.ts';
import type { Choice, Frame, Word, Colour } from './tasks67.ts';
/* eslint-disable @typescript-eslint/no-explicit-any */

export interface ChApi {
  S: () => any; MIS: any[]; CON: any[]; CHAP: Record<number, any>; KINDS: Record<string, any>; ACT: Record<string, (b: any) => void>;
  openModal: (k: string, html: string) => void; closeModal: () => void; say: (w: string, t: string) => void; sfx: (k: string) => void;
  stars: (id: string, t: string) => void; unlock: (id: string, d?: any) => void; checkMission: () => void; skill: (id: string, ok: boolean) => void;
  E: (k: string) => any; addEnt: (e: any) => void; at: (x: number, y: number, fn: (c: CanvasRenderingContext2D) => void) => void;
  label: (c: CanvasRenderingContext2D, t: string, x: number, y: number, s?: number) => void; buildable: (x: number, y: number) => boolean;
  moveNpc: (n: string, x: number, y: number) => void; camp: { x: number; y: number }; tNow: () => number;
}

type Lang = 'da' | 'en';
const INK = '#1f2a2e';

/* ---------- words ---------- */
const TX = {
  da: {
    ch6: { title: 'Stormen', teaser: 'Malik har set noget mærkeligt på vejrstationen: lufttrykket falder og falder. Der er en storm på vej mod Lysø.', done: 'Holdet så stormen komme, målte vinden, gjorde stationen stærk med trekanter og lærte, hvad der er sikkert, sandsynligt og umuligt. Stormen kom – og stationen holdt.' },
    ch7: { title: 'Under vandet', teaser: 'Efter stormen er havet klart som glas. Sora vil ned under overfladen med en dykkerklokke og udforske revet ud for vestkysten.', done: 'Holdet har dykket ned til revet, målt vandtrykket, bygget en dykkerklokke med plads til luft nok, forstået revets balance og tegnet et kort over havbunden. Lysø er udforsket – fra havbunden til himlen!' },
    post: 'Stormposten', check: 'Tjek', test: 'Test i stormen', close: 'Luk', right: 'Rigtigt!', wrong: 'Ikke helt. Prøv igen.', next: 'Videre',
    titles: { baro: 'Lufttrykket falder', vind: 'Vindmåleren', former: 'Stærke former', lyn: 'Lyn og chancer', tryk: 'Dykkerklokken', luft: 'Luft i klokken', rev: 'Revets balance', farver: 'Farverne forsvinder', kort: 'Kort over revet' },
    baroIntro: 'Vejrstationen har målt lufttrykket hver morgen i 6 dage. Lufttryk måles i hektopascal (hPa).', day: 'Dag',
    vindIntro: 'Vindmåleren har tre små kopper, som vinden skubber rundt. Jo mere det blæser, jo hurtigere drejer de.',
    formerIntro: (n: number) => `Væggen ud mod havet har ${n} felter. Tryk på et felt for at skifte form. Test så væggen i stormen.`,
    shapes: { firkant: 'Firkant', skraa: 'Firkant med skråstiver', trekant: 'Trekant' } as Record<Frame, string>,
    planks: (parts: number[], sum: number) => `Brædder: ${parts.join(' + ')} = ${sum}`,
    wallBad: 'Firkanterne uden skråstiver klappede sammen i vinden! En firkant kan skubbes skæv – en trekant kan ikke.',
    wallOk: 'Væggen holdt! Trekanter kan ikke skubbes skæve, så de holder formen.',
    lynIntro: 'Hvor sikkert er det? Vælg et ord til hver sætning.', spinIntro: 'Malik har lavet tre lykkehjul. Rødt betyder lyn. Drej dem og se, hvor tit det bliver rødt.', spin: 'Drej hjulene 12 gange', red: 'rødt',
    lynBad: 'Nogle af ordene passer ikke. Tænk: kan det overhovedet ske? Sker det næsten altid?',
    trykIntro: 'Dykkerklokken hænger i et reb fra molen. Sænk den og hold øje med trykmåleren.', depth: 'Dybde', gauge: 'Tryk',
    luftIntro: (v: number) => `Klokken skal rumme præcis ${v} terninger luft – én terning er én kubikmeter. Vælg bredde, dybde og højde.`,
    width: 'Bredde', deep: 'Dybde', height: 'Højde', vol: (w: number, d: number, h: number, g: number) => (g >= 3 ? `${w} × ${d} × ${h} = ${w * d * h} terninger` : `${w * d * h} terninger`),
    luftBad: (v: number, t: number) => (v < t ? `Der er kun plads til ${v}. Der skal være ${t}.` : `Der er plads til ${v} – det er for meget. Der skal være præcis ${t}.`),
    revIntro: 'På revet hænger alt sammen. Pilene viser, hvem der spiser hvem.', reef: { tang: 'Tang', pindsvin: 'Søpindsvin', havkat: 'Havkat', saelen: 'Sæl' } as Record<string, string>,
    farveIntro: 'Sænk klokken og se på fiskene og koralerne. Sollyset har alle farver, men vandet tager farverne én ad gangen. Tryk på farverne i den rækkefølge, de forsvinder.',
    farveBad: 'Den forsvinder ikke som den næste. Sænk klokken og se efter.',
    kortIntro: (g: number) => (g <= 3 ? 'Kortet over revet har bogstaver hen ad bunden og tal op ad siden. B3 betyder: gå hen til B, og så op til 3.' : 'Kortet over revet har et koordinatsystem. (4, 2) betyder: 4 hen ad x-aksen og 2 op ad y-aksen.'),
    place: (c: string) => `Sæt en bøje på ${c}.`, kortBad: (c: string) => `Den bøje står på ${c}. Prøv igen.`,
    win: { baro: 'Stormen er på vej. Godt at vi kan se den komme!', vind: 'Nu kan vi måle, hvor hårdt det blæser.', former: 'Stationen er klar til stormen!', lyn: 'Nu ved vi, hvor lynet nok slår ned – i lynafledere på den høje mast.', tryk: 'Klokken kan tåle trykket.', luft: 'Der er luft nok til to dykkere.', rev: 'Revet er i balance, når alle dyrene er der.', farver: 'Dybt nede er alt blåt!', kort: 'Kortet over revet er færdigt!' },
  },
  en: {
    ch6: { title: 'The Storm', teaser: 'Malik has seen something strange at the weather station: the air pressure keeps falling. A storm is heading for Lysø.', done: 'The team saw the storm coming, measured the wind, made the station strong with triangles and learned what is certain, likely and impossible. The storm came – and the station held.' },
    ch7: { title: 'Under the Water', teaser: 'After the storm the sea is clear as glass. Sora wants to go below the surface in a diving bell and explore the reef off the west coast.', done: 'The team has dived to the reef, measured the water pressure, built a diving bell with room for enough air, understood the reef’s balance and drawn a map of the sea floor. Lysø is explored – from the sea floor to the sky!' },
    post: 'The storm post', check: 'Check', test: 'Test in the storm', close: 'Close', right: 'Right!', wrong: 'Not quite. Try again.', next: 'Next',
    titles: { baro: 'The air pressure is falling', vind: 'The anemometer', former: 'Strong shapes', lyn: 'Lightning and chance', tryk: 'The diving bell', luft: 'Air in the bell', rev: 'The reef’s balance', farver: 'The colours disappear', kort: 'Map of the reef' },
    baroIntro: 'The weather station has measured the air pressure every morning for 6 days. Air pressure is measured in hectopascals (hPa).', day: 'Day',
    vindIntro: 'The anemometer has three small cups that the wind pushes round. The windier it is, the faster they turn.',
    formerIntro: (n: number) => `The wall facing the sea has ${n} panels. Tap a panel to change its shape. Then test the wall in the storm.`,
    shapes: { firkant: 'Square', skraa: 'Square with a brace', trekant: 'Triangle' } as Record<Frame, string>,
    planks: (parts: number[], sum: number) => `Planks: ${parts.join(' + ')} = ${sum}`,
    wallBad: 'The squares without a brace folded up in the wind! A square can be pushed out of shape – a triangle can’t.',
    wallOk: 'The wall held! Triangles can’t be pushed out of shape, so they keep their form.',
    lynIntro: 'How sure is it? Choose a word for each sentence.', spinIntro: 'Malik has made three spinners. Red means lightning. Spin them and see how often they land on red.', spin: 'Spin the spinners 12 times', red: 'red',
    lynBad: 'Some of the words don’t fit. Think: can it happen at all? Does it almost always happen?',
    trykIntro: 'The diving bell hangs on a rope from the jetty. Lower it and watch the pressure gauge.', depth: 'Depth', gauge: 'Pressure',
    luftIntro: (v: number) => `The bell must hold exactly ${v} cubes of air – one cube is one cubic metre. Choose the width, depth and height.`,
    width: 'Width', deep: 'Depth', height: 'Height', vol: (w: number, d: number, h: number, g: number) => (g >= 3 ? `${w} × ${d} × ${h} = ${w * d * h} cubes` : `${w * d * h} cubes`),
    luftBad: (v: number, t: number) => (v < t ? `There is only room for ${v}. There must be ${t}.` : `There is room for ${v} – that is too much. There must be exactly ${t}.`),
    revIntro: 'On the reef everything is connected. The arrows show who eats whom.', reef: { tang: 'Kelp', pindsvin: 'Sea urchin', havkat: 'Wolffish', saelen: 'Seal' } as Record<string, string>,
    farveIntro: 'Lower the bell and look at the fish and corals. Sunlight has every colour, but the water takes the colours away one at a time. Tap the colours in the order they disappear.',
    farveBad: 'That one doesn’t disappear next. Lower the bell and look.',
    kortIntro: (g: number) => (g <= 3 ? 'The map of the reef has letters along the bottom and numbers up the side. B3 means: go along to B, then up to 3.' : 'The map of the reef has a coordinate grid. (4, 2) means: 4 along the x-axis and 2 up the y-axis.'),
    place: (c: string) => `Put a buoy on ${c}.`, kortBad: (c: string) => `That buoy is on ${c}. Try again.`,
    win: { baro: 'The storm is on its way. Good thing we can see it coming!', vind: 'Now we can measure how hard the wind blows.', former: 'The station is ready for the storm!', lyn: 'Now we know where lightning will probably strike – the lightning rod on the tall mast.', tryk: 'The bell can take the pressure.', luft: 'There is enough air for two divers.', rev: 'The reef is in balance when all the animals are there.', farver: 'Deep down, everything is blue!', kort: 'The map of the reef is finished!' },
  },
};

const PAGES: Record<string, { ch: number; da: [string, string]; en: [string, string]; svg: string }> = {
  lufttryk: { ch: 6, da: ['Lufttryk', 'Luften over os har en vægt, og den trykker på alt. Det kaldes lufttryk. Når lufttrykket falder, kommer der tit blæst og regn – derfor kan en vejrstation se en storm komme, før den er her.'], en: ['Air pressure', 'The air above us has weight, and it presses on everything. That is called air pressure. When the air pressure falls, wind and rain often follow – that is why a weather station can see a storm coming before it arrives.'],
    svg: '<path d="M20 100h170M20 100V8" stroke="#1f2a2e"/><polyline points="30,25 60,38 90,50 120,62 150,75 180,88" fill="none" stroke="#2a6f97" stroke-width="3"/><path d="M150 20q10-12 20 0t20 0" stroke="#7d8894" stroke-width="3" fill="none"/>' },
  vind: { ch: 6, da: ['Vindstyrke', 'Vindmåleren tæller, hvor mange gange kopperne drejer rundt. Ved man, hvor langt én omgang er, kan man regne ud, hvor mange meter luften flytter sig hvert sekund. Det er vindens fart i meter pr. sekund.'], en: ['Wind speed', 'The anemometer counts how many times the cups turn. If you know how long one turn is, you can work out how many metres the air moves each second. That is the wind speed in metres per second.'],
    svg: '<path d="M100 105V50" stroke="#1f2a2e" stroke-width="4"/><path d="M100 50L60 40M100 50L140 40M100 50l0-40" stroke="#1f2a2e" stroke-width="3"/><circle cx="60" cy="40" r="10" fill="#e5533d"/><circle cx="140" cy="40" r="10" fill="#e5533d"/><circle cx="100" cy="10" r="10" fill="#e5533d"/>' },
  trekanter: { ch: 6, da: ['Stærke trekanter', 'En firkant af fire brædder kan skubbes skæv, fordi hjørnerne kan dreje. En trekant kan ikke ændre form, når siderne har samme længde. Derfor bruger man trekanter i broer, tagspær og master – og en skråstiver laver en firkant om til to trekanter.'], en: ['Strong triangles', 'A square made of four planks can be pushed out of shape because the corners can turn. A triangle can’t change shape when its sides keep their length. That is why triangles are used in bridges, roof trusses and masts – and a brace turns a square into two triangles.'],
    svg: '<path d="M20 90h60V30H20z" fill="none" stroke="#e5533d" stroke-width="4" transform="skewX(-15) translate(20 0)"/><path d="M120 90l35-60 35 60z" fill="none" stroke="#2b9348" stroke-width="4"/>' },
  sandsynlighed: { ch: 6, da: ['Sandsynlighed', 'Noget er sikkert, noget er umuligt, og det meste ligger midt imellem: det kan være sandsynligt eller usandsynligt. Med et lykkehjul kan man tælle chancen: 1 rødt felt ud af 4 felter er en chance på 1 ud af 4.'], en: ['Probability', 'Some things are certain, some are impossible, and most things are in between: likely or unlikely. With a spinner you can count the chance: 1 red section out of 4 sections is a chance of 1 out of 4.'],
    svg: '<circle cx="100" cy="55" r="45" fill="#fff" stroke="#1f2a2e" stroke-width="3"/><path d="M100 55V10A45 45 0 0 1 145 55z" fill="#e5533d"/><path d="M100 55l30-25" stroke="#1f2a2e" stroke-width="4"/>' },
  vandtryk: { ch: 7, da: ['Vandtryk', 'Vand er tungt. Jo dybere man kommer ned, jo mere vand ligger der ovenover og trykker. For hver 10 meter ned bliver trykket større med lige så meget, som hele luften over os trykker. Ved 10 meter er trykket 2, ved 20 meter 3 – og sådan bliver det ved.'], en: ['Water pressure', 'Water is heavy. The deeper you go, the more water lies above you and presses down. For every 10 metres down, the pressure grows by as much as the whole atmosphere presses. At 10 metres the pressure is 2, at 20 metres 3 – and so on.'],
    svg: '<rect x="20" y="10" width="160" height="95" fill="#4f9cc4"/><path d="M60 20v70" stroke="#fff" stroke-width="2"/><path d="M50 30l10-10 10 10" stroke="#fff" stroke-width="2" fill="none"/><text x="80" y="35" fill="#fff" font-size="12">1</text><text x="80" y="60" fill="#fff" font-size="12">2</text><text x="80" y="85" fill="#fff" font-size="12">3</text>' },
  rumfang: { ch: 7, da: ['Rumfang', 'Rumfang er, hvor meget plads der er inde i noget. Man kan tælle terningerne – eller gange bredde, dybde og højde: 2 × 3 × 4 = 24 terninger. En terning på 1 meter hver vej rummer 1 kubikmeter.'], en: ['Volume', 'Volume is how much space there is inside something. You can count the cubes – or multiply width, depth and height: 2 × 3 × 4 = 24 cubes. A cube 1 metre each way holds 1 cubic metre.'],
    svg: '<g stroke="#1f2a2e" stroke-width="1.5"><path d="M60 40l40-15 40 15-40 15z" fill="#9fd3ea"/><path d="M60 40v45l40 15V55z" fill="#6aaed6"/><path d="M140 40v45l-40 15V55z" fill="#2a6f97"/></g>' },
  balance: { ch: 7, da: ['Balance i naturen', 'Søpindsvin spiser tang, havkatte spiser søpindsvin, og sæler spiser havkatte. Forsvinder et dyr, bliver der flere af det, det spiste – og færre af det, som de igen spiser. Alt på revet hænger sammen.'], en: ['Balance in nature', 'Sea urchins eat kelp, wolffish eat sea urchins and seals eat wolffish. If one animal disappears, there are more of what it ate – and fewer of what those eat in turn. Everything on the reef is connected.'],
    svg: '<g font-size="11" fill="#1f2a2e"><text x="10" y="95">Tang</text><text x="55" y="70">🟣</text><text x="105" y="45">🐟</text><text x="150" y="20">🦭</text></g><path d="M40 85l25-15M85 60l25-15M130 35l25-15" stroke="#1f2a2e" stroke-width="2"/>' },
  lys: { ch: 7, da: ['Lys under vand', 'Sollys er en blanding af alle farver. Vandet suger farverne op én ad gangen: først rød, så orange og gul, så grøn. Dybt nede er der kun blåt lys tilbage. Derfor ser en rød fisk grå ud på 20 meters dybde.'], en: ['Light under water', 'Sunlight is a mix of all colours. The water soaks up the colours one at a time: first red, then orange and yellow, then green. Deep down only blue light is left. That is why a red fish looks grey at 20 metres.'],
    svg: '<rect x="20" y="8" width="160" height="98" fill="#2a6fd6"/><rect x="20" y="8" width="160" height="20" fill="#9fd3ea"/><circle cx="50" cy="20" r="6" fill="#e5533d"/><circle cx="80" cy="45" r="6" fill="#f2c230"/><circle cx="110" cy="70" r="6" fill="#4caf50"/><circle cx="140" cy="95" r="6" fill="#9fc3f0"/>' },
  kortet: { ch: 7, da: ['Kort med rutenet', 'Et koordinat siger præcis, hvor noget er på et kort. Først går man hen ad den vandrette akse, så op ad den lodrette. Sådan kan to personer finde det samme sted – også under vandet.'], en: ['Grid maps', 'A coordinate says exactly where something is on a map. First go along the horizontal axis, then up the vertical one. That way two people can find the same place – even under water.'],
    svg: '<g stroke="#9aa3ab">' + [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${40 + i * 25} 10v90M40 ${10 + i * 18}h125"/>`).join('') + '</g><circle cx="115" cy="46" r="7" fill="#e5533d"/>' },
};

/* ---------- drawings ---------- */
function baroSvg(g: number, L: Lang): string {
  const v = K.baroDays(g), lo = Math.min(...v) - 4, hi = Math.max(...v) + 2, X = (i: number) => 50 + i * 50, Y = (p: number) => 20 + ((hi - p) / (hi - lo)) * 110;
  let o = `<rect width="360" height="160" fill="#f6f1e2"/><path d="M40 135h300M40 135V12" stroke="${INK}" stroke-width="1.5"/>`;
  for (let p = Math.ceil(lo / 2) * 2; p <= hi; p += 2) o += `<path d="M36 ${Y(p)}h4" stroke="${INK}"/>${g >= 3 ? `<text x="33" y="${Y(p) + 4}" font-size="9" text-anchor="end" fill="${INK}">${p}</text>` : ''}<path d="M40 ${Y(p)}h300" stroke="rgba(31,42,46,.08)"/>`;
  o += `<polyline points="${v.map((p, i) => `${X(i)},${Y(p)}`).join(' ')}" fill="none" stroke="#2a6f97" stroke-width="3"/>`;
  v.forEach((p, i) => { o += `<circle cx="${X(i)}" cy="${Y(p)}" r="4" fill="#2a6f97"/><text x="${X(i)}" y="150" font-size="10" text-anchor="middle" fill="${INK}">${TX[L].day} ${i + 1}</text>`; });
  return `<svg class="chsvg" viewBox="0 0 360 160" role="img">${o}</svg>`;
}
function windSvg(g: number): string {
  const w = K.windData(g), dur = Math.max(0.25, w.secs / w.turns).toFixed(2);
  let tally = '';
  if (g <= 2) { for (let i = 0; i < w.turns; i++) { const b = Math.floor(i / 5), k = i % 5, x = 200 + b * 30; tally += k < 4 ? `<path d="M${x + k * 5} 60v30" stroke="${INK}" stroke-width="2.5"/>` : `<path d="M${x - 3} 85l24-20" stroke="${INK}" stroke-width="2.5"/>`; } }
  else tally = `<text x="250" y="70" font-size="26" font-weight="700" text-anchor="middle" fill="${INK}">${w.turns}×</text><text x="250" y="95" font-size="13" text-anchor="middle" fill="${INK}">${w.secs} s · ${w.m} m</text>`;
  return `<svg class="chsvg" viewBox="0 0 360 130" role="img"><rect width="360" height="130" fill="#eaf4f8"/><path d="M100 125V60" stroke="${INK}" stroke-width="5"/>
  <g style="transform-origin:100px 60px;animation:spin67 ${dur}s linear infinite"><path d="M100 60L60 50M100 60l40-10M100 60l0 40" stroke="${INK}" stroke-width="3"/><circle cx="60" cy="50" r="10" fill="#e5533d" stroke="${INK}"/><circle cx="140" cy="50" r="10" fill="#e5533d" stroke="${INK}"/><circle cx="100" cy="100" r="10" fill="#e5533d" stroke="${INK}"/></g>${tally}</svg>`;
}
function wallSvg(w: Frame[], tested: boolean): string {
  const n = w.length, s = Math.min(70, 320 / n), x0 = (360 - n * s) / 2;
  let o = `<rect width="360" height="140" fill="${tested ? '#c9d6de' : '#eaf4f8'}"/><rect y="118" width="360" height="22" fill="#8a6a44"/>`;
  if (tested) for (let i = 0; i < 14; i++) o += `<path d="M${10 + i * 26} ${20 + (i % 3) * 25}h24" stroke="#fff" stroke-width="2"/>`;
  w.forEach((f, i) => {
    const x = x0 + i * s, bad = tested && !K.frameRigid(f), tf = bad ? `transform="translate(${x + s / 2} 118) skewX(-24) translate(${-(x + s / 2)} -118)"` : '';
    const st = `stroke="${bad ? '#e5533d' : '#8b5a2b'}" stroke-width="5" fill="none" stroke-linejoin="round"`;
    const shape = f === 'trekant' ? `<path d="M${x + 4} 118L${x + s / 2} ${118 - s + 6}L${x + s - 4} 118Z" ${st}/>` : `<rect x="${x + 4}" y="${118 - s + 6}" width="${s - 8}" height="${s - 6}" ${st}/>${f === 'skraa' ? `<path d="M${x + 4} 118L${x + s - 4} ${118 - s + 6}" ${st}/>` : ''}`;
    o += `<g data-act="f67" data-i="${i}" style="cursor:pointer" ${tf}><rect x="${x}" y="${118 - s}" width="${s}" height="${s}" fill="rgba(255,255,255,.01)"/>${shape}</g>`;
  });
  return `<svg class="chsvg" viewBox="0 0 360 140" role="img">${o}</svg>`;
}
function spinnerSvg(g: number, hits: number[] | null, L: Lang): string {
  const sp = K.spinners(g);
  let o = '<rect width="360" height="150" fill="#f6f1e2"/>';
  sp.forEach(([r, all], k) => {
    const cx = 65 + k * 115, cy = 70, R = 46;
    for (let i = 0; i < all; i++) {
      const a0 = (i / all) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / all) * 2 * Math.PI - Math.PI / 2;
      o += `<path d="M${cx} ${cy}L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}A${R} ${R} 0 0 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}Z" fill="${i < r ? '#e5533d' : '#fbf6ea'}" stroke="${INK}" stroke-width="1.5"/>`;
    }
    o += `<text x="${cx}" y="${cy + R + 18}" font-size="13" font-weight="700" text-anchor="middle" fill="${INK}">${'ABC'[k]}${hits ? ` · ${hits[k]} ${TX[L].red}` : ''}</text>`;
  });
  return `<svg class="chsvg" viewBox="0 0 360 150" role="img">${o}</svg>`;
}
function bellSvg(depth: number, L: Lang): string {
  const y = 20 + depth * 2, p = K.pressureAt(depth), num = (x: number) => (L === 'da' ? String(x).replace('.', ',') : String(x));
  let o = `<rect width="360" height="140" fill="#dff1f8"/><rect y="16" width="240" height="124" fill="#4f9cc4"/><rect x="0" y="0" width="240" height="16" fill="#9b6a3c"/><path d="M120 16V${y}" stroke="${INK}" stroke-width="2"/>`;
  for (let d = 10; d <= 50; d += 10) o += `<path d="M0 ${20 + d * 2}h8" stroke="#fff"/><text x="12" y="${24 + d * 2}" font-size="9" fill="#fff">${d} m</text>`;
  o += `<path d="M100 ${y + 22}q0-24 20-24t20 24z" fill="#b8c2cc" stroke="${INK}" stroke-width="2"/><circle cx="120" cy="${y + 12}" r="4" fill="#9fd3ea" stroke="${INK}"/>`;
  const a = -Math.PI * 0.9 + (Math.min(p, 6) / 6) * Math.PI * 0.8;
  o += `<circle cx="300" cy="70" r="44" fill="#fff" stroke="${INK}" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => { const b = -Math.PI * 0.9 + (i / 6) * Math.PI * 0.8; return `<text x="${300 + 33 * Math.cos(b)}" y="${74 + 33 * Math.sin(b)}" font-size="10" text-anchor="middle" fill="${INK}">${i}</text>`; }).join('')}
    <path d="M300 70L${300 + 30 * Math.cos(a)} ${70 + 30 * Math.sin(a)}" stroke="#e5533d" stroke-width="3"/><circle cx="300" cy="70" r="4" fill="${INK}"/>
    <text x="300" y="104" font-size="13" font-weight="700" text-anchor="middle" fill="${INK}">${num(p)}</text><text x="300" y="132" font-size="11" text-anchor="middle" fill="${INK}">${TX[L].depth}: ${depth} m</text>`;
  return `<svg class="chsvg" viewBox="0 0 360 140" role="img">${o}</svg>`;
}
function cubesSvg(w: number, d: number, h: number): string {
  const u = Math.min(24, 125 / ((w + d) * 0.5 + h)), ox = 180 - (w - d) * u * 0.435, oy = 140 - (w + d) * u * 0.5, P = (x: number, y: number, z: number) => [ox + (x - y) * u * 0.87, oy + (x + y) * u * 0.5 - z * u];
  let o = '<rect width="360" height="150" fill="#eaf4f8"/>';
  for (let z = 0; z < h; z++) for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
    const [a, b] = P(x, y, z + 1), [c1, c2] = P(x + 1, y, z + 1), [e1, e2] = P(x + 1, y + 1, z + 1), [f1, f2] = P(x, y + 1, z + 1), [g1, g2] = P(x + 1, y + 1, z), [h1, h2] = P(x, y + 1, z), [i1, i2] = P(x + 1, y, z);
    o += `<path d="M${a} ${b}L${c1} ${c2}L${e1} ${e2}L${f1} ${f2}Z" fill="#cfe9f7" stroke="${INK}" stroke-width=".8"/><path d="M${f1} ${f2}L${e1} ${e2}L${g1} ${g2}L${h1} ${h2}Z" fill="#7fbde0" stroke="${INK}" stroke-width=".8"/><path d="M${e1} ${e2}L${c1} ${c2}L${i1} ${i2}L${g1} ${g2}Z" fill="#4f9cc4" stroke="${INK}" stroke-width=".8"/>`;
  }
  return `<svg class="chsvg" viewBox="0 0 360 150" role="img">${o}</svg>`;
}
function reefSvg(L: Lang): string {
  const t = TX[L].reef, col: Record<string, string> = { tang: '#2b9348', pindsvin: '#8a5ad6', havkat: '#7d8894', saelen: '#5a6670' };
  let o = '<rect width="360" height="120" fill="#4f9cc4"/>';
  K.REEF.forEach((k, i) => { const x = 50 + i * 88; o += `<circle cx="${x}" cy="55" r="26" fill="${col[k]}" stroke="${INK}" stroke-width="2"/><text x="${x}" y="100" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">${t[k]}</text>`; if (i) o += `<path d="M${x - 62} 55h34" stroke="#fff" stroke-width="3"/><path d="M${x - 30} 49l4 6-4 6" stroke="#fff" stroke-width="3" fill="none"/>`; });
  return `<svg class="chsvg" viewBox="0 0 360 120" role="img">${o}</svg>`;
}
function colourSvg(g: number, depth: number): string {
  const set = K.colourSet(g), k = Math.min(1, depth / 60);
  let o = `<rect width="360" height="130" fill="rgb(${Math.round(120 - 90 * k)},${Math.round(190 - 110 * k)},${Math.round(225 - 60 * k)})"/>`;
  set.forEach((c, i) => {
    const hex = K.COLOURS.find((x) => x[0] === c)![1], gone = depth >= K.colourGone(c), x = 40 + i * (290 / Math.max(1, set.length - 1));
    o += `<path d="M${x - 22} 65c12-16 34-16 44 0-10 16-32 16-44 0z" fill="${gone ? '#7f8a93' : hex}" stroke="${INK}" stroke-width="1.5"/><path d="M${x + 22} 65l12-9v18z" fill="${gone ? '#7f8a93' : hex}" stroke="${INK}" stroke-width="1.5"/><circle cx="${x - 12}" cy="62" r="2.5" fill="${INK}"/>`;
  });
  return `<svg class="chsvg" viewBox="0 0 360 130" role="img">${o}<text x="350" y="122" font-size="12" text-anchor="end" fill="#fff">${depth} m</text></svg>`;
}
function gridSvg(g: number, buoys: [number, number][], wreck: boolean): string {
  const c = 40, x0 = 50, y0 = 10, N = K.GRID;
  let o = `<rect width="320" height="300" fill="#eaf4f8"/><rect x="${x0}" y="${y0}" width="${c * N}" height="${c * N}" fill="#4f9cc4"/>`;
  for (let y = 1; y <= N; y++) for (let x = 1; x <= N; x++) o += `<rect data-act="k67" data-x="${x}" data-y="${y}" x="${x0 + (x - 1) * c}" y="${y0 + (N - y) * c}" width="${c}" height="${c}" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.5)" style="cursor:pointer"/>`;
  for (let i = 1; i <= N; i++) o += `<text x="${x0 + (i - 0.5) * c}" y="${y0 + N * c + 18}" font-size="13" font-weight="700" text-anchor="middle" fill="${INK}">${g <= 3 ? K.COL_LETTERS[i - 1] : i}</text><text x="${x0 - 12}" y="${y0 + (N - i + 0.5) * c + 5}" font-size="13" font-weight="700" text-anchor="middle" fill="${INK}">${i}</text>`;
  if (g >= 4) o += `<text x="${x0 + N * c + 10}" y="${y0 + N * c + 18}" font-size="12" fill="${INK}">x</text><text x="${x0 - 12}" y="${y0 - 0}" font-size="12" fill="${INK}">y</text>`;
  for (const [x, y] of buoys) o += `<circle cx="${x0 + (x - 0.5) * c}" cy="${y0 + (N - y + 0.5) * c}" r="10" fill="#f2c230" stroke="${INK}" stroke-width="2" pointer-events="none"/>`;
  if (wreck) { const [x, y] = K.WRECK; o += `<path d="M${x0 + (x - 1) * c + 6} ${y0 + (N - y + 0.5) * c}h28l-5 10h-18z" fill="#6a4224" stroke="${INK}" stroke-width="1.5" pointer-events="none"/><path d="M${x0 + (x - 0.5) * c} ${y0 + (N - y + 0.5) * c}v-14" stroke="${INK}" stroke-width="2" pointer-events="none"/>`; }
  return `<svg class="chsvg" viewBox="0 0 320 300" style="max-width:380px" role="img">${o}</svg>`;
}

/* ---------- install ---------- */
export type PId = 'baro' | 'vind' | 'former' | 'lyn' | 'tryk' | 'luft' | 'rev' | 'farver' | 'kort';
const CONCEPT: Record<PId, string> = { baro: 'lufttryk', vind: 'vind', former: 'trekanter', lyn: 'sandsynlighed', tryk: 'vandtryk', luft: 'rumfang', rev: 'balance', farver: 'lys', kort: 'kortet' };

export function installChapters67(api: ChApi) {
  const S = api.S, L = (): Lang => (S()?.lang === 'en' ? 'en' : 'da'), t = () => TX[L()], g = () => S()?.grade || 3;
  const say = (w: string, x: string) => api.say(w, D(x));
  const st = (id: PId): any => ((S().p67 ||= {})[id] ||= { step: 0 });

  /* chapters and journal pages */
  Object.defineProperty(api.CHAP[5], 'teaser', { get: () => D(t().ch6.teaser), configurable: true });
  api.CHAP[6] = { region: 1, get title() { return D(t().ch6.title); }, get teaser() { return D(t().ch7.teaser); }, get doneText() { return D(t().ch6.done); } };
  api.CHAP[7] = { region: 5, get title() { return D(t().ch7.title); }, teaser: '', get doneText() { return D(t().ch7.done); } };
  for (const [id, p] of Object.entries(PAGES)) api.CON.push({ ch: p.ch, id, get t() { return D(p[L()][0]); }, txt: () => p[L()][1], svg: p.svg });

  /* the storm post at camp */
  const postSpot = () => { const c = api.camp; let best: any = null, bd = 99; for (let y = c.y - 6; y <= c.y + 6; y++) for (let x = c.x - 8; x <= c.x + 8; x++) if (api.buildable(x, y)) { const d = Math.hypot(x - (c.x + 3), y - (c.y - 3)); if (d < bd) { bd = d; best = { x, y }; } } return best; };
  const ensurePost = () => { if (!api.E('stormpost')) { const p = postSpot(); if (p) api.addEnt({ k: 'stormpost', x: p.x, y: p.y }); } };
  api.KINDS.stormpost = {
    use: () => { const m = api.MIS[S().mission]; if (m && (m.id === 'former' || m.id === 'lyn')) open(m.id); else say('Malik', L() === 'en' ? 'The storm post: the frame for the wall and the lightning rod.' : 'Stormposten: rammen til væggen og lynaflederen.'); },
    draw: (e: any) => api.at(e.x, e.y, (c) => {
      c.fillStyle = 'rgba(10,30,20,.25)'; c.beginPath(); c.ellipse(24, 44, 14, 3, 0, 0, 7); c.fill();
      c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = '#9b6a3c';
      c.fillRect(22, -30, 4, 74); c.strokeRect(22, -30, 4, 74);
      c.beginPath(); c.moveTo(6, 42); c.lineTo(24, 10); c.lineTo(42, 42); c.closePath(); c.strokeStyle = '#8b5a2b'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = '#f2c230'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, -30); c.lineTo(24, -40); c.stroke();
      api.label(c, t().post, 24, -46, 12);
    }),
  };
  const oldW = api.KINDS.wstation.use, oldDock = api.KINDS.dock.use;
  api.KINDS.wstation.use = () => { const m = api.MIS[S().mission]; if (m && (m.id === 'baro' || m.id === 'vind')) open(m.id); else oldW(); };
  api.KINDS.dock.use = () => { const m = api.MIS[S().mission]; if (m && m.ch === 7) open(m.id); else oldDock(); };

  /* missions */
  const H = (da: string[], en: string[]) => () => (L() === 'en' ? en : da).map((x) => D(x));
  const mis = (ch: number, id: PId, who: string, goal: [string, string], prog: [string, string], intro: [string, string], hints: [string[], string[]], start?: () => void) =>
    ({ ch, id, who, goal: () => D(goal[L() === 'en' ? 1 : 0]), prog: () => D(prog[L() === 'en' ? 1 : 0]), intro: () => D(intro[L() === 'en' ? 1 : 0]), done: () => !!S().concepts[CONCEPT[id]], hints: H(...hints), start });
  const W = () => api.E('wstation');
  api.MIS.push(
    mis(6, 'baro', 'Malik', ['Læs lufttrykket på vejrstationen', 'Read the air pressure at the weather station'], ['Tryk på vejrstationen i skovdalen', 'Tap the weather station in the forest valley'],
      ['Se her! Vejrstationen har målt lufttrykket hver morgen, og det falder og falder. Kom og se grafen på vejrstationen i skovdalen.', 'Look! The weather station has measured the air pressure every morning, and it keeps falling. Come and see the graph at the weather station in the forest valley.'],
      [['Følg linjen fra dag til dag. Går den op eller ned?', 'Find dagen nederst og gå lige op til linjen.', 'Se, hvor meget linjen falder fra én dag til den næste.'], ['Follow the line from day to day. Does it go up or down?', 'Find the day at the bottom and go straight up to the line.', 'See how much the line falls from one day to the next.']],
      () => { const w = W(); if (w) { w.hidden = false; api.moveNpc('Malik', w.x + 1.5, w.y + 1.5); } }),
    mis(6, 'vind', 'Malik', ['Mål vinden med vindmåleren', 'Measure the wind with the anemometer'], ['Tryk på vejrstationen', 'Tap the weather station'],
      ['Vinden tager til. Vejrstationen har en vindmåler. Lad os finde ud af, hvor hårdt det blæser.', 'The wind is picking up. The weather station has an anemometer. Let’s find out how hard it is blowing.'],
      [['Tæl stregerne i bundter af 5: 5, 10, 15 …', 'Meter = omgange × meter pr. omgang.', 'Meter i sekundet = alle meterne ÷ antal sekunder.'], ['Count the tally marks in bundles of 5: 5, 10, 15 …', 'Metres = turns × metres per turn.', 'Metres per second = all the metres ÷ the number of seconds.']]),
    mis(6, 'former', 'Malik', ['Gør stationens væg stærk', 'Make the station’s wall strong'], ['Tryk på stormposten i lejren', 'Tap the storm post at camp'],
      ['Stormen kan vælte væggen ud mod havet. Ved stormposten i lejren kan vi bygge den om. Hvilke former holder bedst?', 'The storm could knock down the wall facing the sea. At the storm post in camp we can rebuild it. Which shapes hold best?'],
      [['Prøv at teste en væg med firkanter. Hvad sker der?', 'En trekant kan ikke skubbes skæv.', 'En skråstiver deler en firkant i to trekanter.'], ['Try testing a wall of squares. What happens?', 'A triangle can’t be pushed out of shape.', 'A brace splits a square into two triangles.']],
      () => { ensurePost(); const p = api.E('stormpost'); if (p) api.moveNpc('Malik', p.x + 1.5, p.y + 1.5); }),
    mis(6, 'lyn', 'Sora', ['Find ud af, hvor lynet slår ned', 'Find out where lightning strikes'], ['Tryk på stormposten', 'Tap the storm post'],
      ['Om lidt kommer lynene. Lyn slår helst ned i det højeste – derfor har stormposten en lynafleder. Men hvor sikkert er det? Kom til stormposten.', 'Soon the lightning will come. Lightning prefers to strike the highest point – that is why the storm post has a lightning rod. But how sure is that? Come to the storm post.'],
      [['Kan det overhovedet ske? Så er det ikke umuligt.', 'Sker det næsten altid? Så er det sandsynligt.', 'Flere røde felter giver større chance for lyn.'], ['Can it happen at all? Then it isn’t impossible.', 'Does it almost always happen? Then it’s likely.', 'More red sections give a bigger chance of lightning.']],
      () => { ensurePost(); const p = api.E('stormpost'); if (p) api.moveNpc('Sora', p.x - 0.5, p.y + 1.5); }),
    mis(7, 'tryk', 'Sora', ['Sænk dykkerklokken', 'Lower the diving bell'], ['Gå ud på molen ved vestkysten', 'Walk out on the jetty on the west coast'],
      ['Havet er klart efter stormen! Ude for enden af molen hænger vores dykkerklokke. Før vi dykker, skal vi vide, hvor hårdt vandet trykker.', 'The sea is clear after the storm! At the end of the jetty hangs our diving bell. Before we dive, we need to know how hard the water presses.'],
      [['Se på måleren hver gang klokken kommer 10 meter længere ned.', 'For hver 10 meter bliver trykket 1 større.', 'Ved 0 meter er trykket 1.'], ['Watch the gauge each time the bell goes 10 metres deeper.', 'For every 10 metres the pressure grows by 1.', 'At 0 metres the pressure is 1.']]),
    mis(7, 'luft', 'Ingrid', ['Byg klokken med plads til luft', 'Build the bell with room for air'], ['Gå ud på molen', 'Walk out on the jetty'],
      ['To dykkere skal have luft nok i klokken. Vi skal bygge den, så den rummer præcis den mængde luft, vi har brug for.', 'Two divers need enough air in the bell. We must build it so it holds exactly the amount of air we need.'],
      [['Tæl terningerne i ét lag, og tæl så lagene.', 'Rumfang = bredde × dybde × højde.', 'Find tre tal, der ganget sammen giver det rigtige tal.'], ['Count the cubes in one layer, then count the layers.', 'Volume = width × depth × height.', 'Find three numbers that multiply to the right number.']]),
    mis(7, 'rev', 'Sora', ['Forstå revets balance', 'Understand the reef’s balance'], ['Gå ud på molen og dyk ned', 'Walk out on the jetty and dive'],
      ['Nede på revet bor tang, søpindsvin, havkatte og sæler. Hvad sker der, hvis ét af dyrene forsvinder?', 'Down on the reef live kelp, sea urchins, wolffish and seals. What happens if one of the animals disappears?'],
      [['Følg pilene: hvem spiser hvem?', 'Hvis den, der spiser dig, forsvinder, bliver der flere af dig.', 'Flere søpindsvin spiser mere tang.'], ['Follow the arrows: who eats whom?', 'If the one that eats you disappears, there are more of you.', 'More sea urchins eat more kelp.']]),
    mis(7, 'farver', 'Ingrid', ['Se farverne forsvinde', 'Watch the colours disappear'], ['Gå ud på molen', 'Walk out on the jetty'],
      ['Jo dybere vi dykker, jo mærkeligere ser fiskene ud. Se på farverne, mens klokken går ned.', 'The deeper we dive, the stranger the fish look. Watch the colours as the bell goes down.'],
      [['Sænk klokken 5 meter ad gangen og se, hvilken farve der bliver grå først.', 'Rød forsvinder allerførst.', 'Blå bliver til sidst.'], ['Lower the bell 5 metres at a time and see which colour turns grey first.', 'Red disappears first of all.', 'Blue stays until last.']]),
    mis(7, 'kort', 'Malik', ['Tegn et kort over revet', 'Draw a map of the reef'], ['Gå ud på molen', 'Walk out on the jetty'],
      ['Til sidst skal vi tegne et kort over revet, så andre forskere kan finde det, vi har fundet. Sæt bøjer, hvor Sora fortæller.', 'Finally we must draw a map of the reef so other scientists can find what we found. Put buoys where Sora tells you.'],
      [['Først hen ad bunden, så op ad siden.', 'Det første tegn er hen, det andet er op.', 'Tæl felterne fra hjørnet nederst til venstre.'], ['First along the bottom, then up the side.', 'The first sign is along, the second is up.', 'Count the squares from the bottom-left corner.']]),
  );

  /* ---------- puzzle windows ---------- */
  const Q = (c: Choice, id: PId) => `<h3>${c.q[L()]}</h3><div class="row">${c.choices.map((x, i) => `<button data-act="q67" data-id="${id}" data-i="${i}">${x[L()]}</button>`).join('')}</div>`;
  const questions = (id: PId): Choice[] => {
    const G = g();
    if (id === 'baro') return K.baroTask(G); if (id === 'vind') return K.windTask(G); if (id === 'tryk') return K.pressureTask(G); if (id === 'rev') return K.reefTask(G);
    if (id === 'lyn') return G >= 4 ? K.spinTask(G) : []; if (id === 'kort') return [K.wreckTask(G)];
    return [];
  };
  /** Work before the questions (shapes, cubes, colours, buoys, words) – done when it returns true. */
  const workDone = (id: PId): boolean => {
    const s = st(id);
    if (id === 'former') return !!s.held; if (id === 'luft') return !!s.ok; if (id === 'farver') return (s.order || []).length === K.colourSet(g()).length;
    if (id === 'kort') return (s.buoys || []).length === 3; if (id === 'lyn') return g() >= 4 || !!s.wordsOk;
    return true;
  };
  function body(id: PId): string {
    const s = st(id), G = g(), T = t(), lang = L();
    if (id === 'baro') return `<p>${T.baroIntro}</p>${baroSvg(G, lang)}`;
    if (id === 'vind') return `<p>${T.vindIntro}</p>${windSvg(G)}`;
    if (id === 'former') {
      const w: Frame[] = s.wall ||= Array(K.wallPanels(G)).fill('firkant');
      return `<p>${T.formerIntro(w.length)}</p>${wallSvg(w, !!s.tested)}<div class="row chstep">${w.map((f, i) => `<button class="sm" data-act="f67" data-i="${i}">${i + 1}: ${T.shapes[f]}</button>`).join('')}</div>
        ${G >= 3 ? `<div class="calc">${T.planks(w.map((f) => K.FRAME_PLANKS[f]), K.wallPlanks(w))}</div>` : ''}${s.held ? '' : `<div class="row"><button class="pri" data-act="w67">${T.test}</button></div>`}`;
    }
    if (id === 'lyn') {
      if (G >= 4) return `<p>${T.spinIntro}</p>${spinnerSvg(G, s.hits || null, lang)}<div class="row"><button data-act="spin67">${T.spin}</button></div>`;
      const words = K.chanceWords(G), pick: Record<number, Word> = s.words ||= {};
      return `<p>${T.lynIntro}</p>${K.CHANCE_EVENTS.map((e, i) => `<div class="trade"><b>${e.t[lang]}</b><div class="row">${words.map((w) => `<button class="sm ${pick[i] === w ? 'on' : ''}" data-act="w67b" data-i="${i}" data-w="${w}">${K.WORD_TXT[w][lang]}</button>`).join('')}</div></div>`).join('')}
        ${s.wordsOk ? '' : `<div class="row"><button class="pri" data-act="w67c" ${Object.keys(pick).length === K.CHANCE_EVENTS.length ? '' : 'disabled'}>${T.check}</button></div>`}`;
    }
    if (id === 'tryk') { const d = s.depth || 0, step = K.bellStep(G); return `<p>${T.trykIntro}</p>${bellSvg(d, lang)}<div class="row chstep"><span>${T.depth}:</span><button class="sm" data-act="d67" data-v="${-step}" ${d <= 0 ? 'disabled' : ''}>−${step} m</button><b class="cnt">${d} m</b><button class="sm" data-act="d67" data-v="${step}" ${d >= 50 ? 'disabled' : ''}>+${step} m</button></div>`; }
    if (id === 'luft') {
      const w = s.w || 1, d = s.d || 1, h = s.h || 1, mx = K.bellMax(G);
      const stp = (k: string, lbl: string, v: number) => `<div class="row chstep"><span>${lbl}:</span><button class="sm" data-act="v67" data-k="${k}" data-v="-1" ${v <= 1 ? 'disabled' : ''}>−</button><b class="cnt">${v}</b><button class="sm" data-act="v67" data-k="${k}" data-v="1" ${v >= mx ? 'disabled' : ''}>+</button></div>`;
      return `<p>${T.luftIntro(K.bellVolume(G))}</p>${cubesSvg(w, d, h)}${stp('w', T.width, w)}${stp('d', T.deep, d)}${stp('h', T.height, h)}<div class="calc">${T.vol(w, d, h, G)}</div>${s.ok ? '' : `<div class="row"><button class="pri" data-act="v67c">${T.check}</button></div>`}`;
    }
    if (id === 'rev') return `<p>${T.revIntro}</p>${reefSvg(lang)}`;
    if (id === 'farver') {
      const d = s.depth || 0, order: Colour[] = s.order ||= [], left = K.colourSet(G).filter((c) => !order.includes(c));
      return `<p>${T.farveIntro}</p>${colourSvg(G, d)}<div class="row chstep"><span>${T.depth}:</span><button class="sm" data-act="c67d" data-v="-5" ${d <= 0 ? 'disabled' : ''}>−5 m</button><b class="cnt">${d} m</b><button class="sm" data-act="c67d" data-v="5" ${d >= 40 ? 'disabled' : ''}>+5 m</button></div>
        <div class="row">${order.map((c, i) => `<b>${i + 1}. ${K.COLOUR_TXT[c][lang]}</b>`).join(' → ')}</div><div class="row">${left.map((c) => `<button data-act="c67" data-c="${c}">${K.COLOUR_TXT[c][lang]}</button>`).join('')}</div>`;
    }
    const buoys: [number, number][] = s.buoys ||= [], finds = K.reefFinds(G), nxt = finds[buoys.length];
    return `<p>${T.kortIntro(G)}</p>${nxt ? `<h3>${T.place(K.coordName(G, nxt[0], nxt[1]))}</h3>` : ''}${gridSvg(G, buoys, !nxt)}`;
  }
  function open(id: PId, msg = '', ok = false) {
    const s = st(id), qs = questions(id), work = workDone(id);
    const q = work && s.step < qs.length ? Q(qs[s.step], id) : '';
    api.openModal('p67', `<h2>${t().titles[id]}</h2>${body(id)}${q}<p id="p67msg" class="${msg ? (ok ? 'ok' : 'bad') : ''}" style="min-height:1.4em">${msg}</p><div class="acts"><button data-act="close">${t().close}</button></div>`);
    cur = id;
  }
  let cur: PId = 'baro';
  const win = (id: PId) => {
    const s = st(id); if (s.won) return; s.won = true;
    api.skill(CONCEPT[id], (s.miss || 0) === 0); api.sfx('win');
    open(id, t().win[id], true);
    setTimeout(() => { api.closeModal(); api.unlock(CONCEPT[id]); api.checkMission(); }, 1800);
  };
  const progress = (id: PId, msg = '', ok = false) => { const s = st(id); if (workDone(id) && s.step >= questions(id).length) win(id); else open(id, msg, ok); };
  const miss = (id: PId) => { const s = st(id); s.miss = (s.miss || 0) + 1; api.skill(CONCEPT[id], false); api.sfx('creak'); };

  api.ACT.q67 = (b) => {
    const id = b.dataset.id as PId, s = st(id), q = questions(id)[s.step];
    if (!q) return;
    if (+b.dataset.i === q.answer) { s.step++; api.sfx('pick'); progress(id, t().right, true); } else { miss(id); open(id, t().wrong); }
  };
  api.ACT.f67 = (b) => { const s = st(cur); if (cur !== 'former' || s.held) return; const i = +b.dataset.i; s.wall[i] = K.FRAMES[(K.FRAMES.indexOf(s.wall[i]) + 1) % 3]; s.tested = false; api.sfx('pick'); open('former'); };
  api.ACT.w67 = () => {
    const s = st('former'); s.tested = true;
    if (K.wallHolds(s.wall)) { s.held = true; if (s.wall.every((f: Frame) => f === 'trekant')) api.stars('trekanter', D(L() === 'en' ? 'A wall of triangles only' : 'En væg kun af trekanter')); progress('former', t().wallOk, true); }
    else { miss('former'); open('former', t().wallBad); }
  };
  api.ACT.w67b = (b) => { const s = st('lyn'); s.words[+b.dataset.i] = b.dataset.w; open('lyn'); };
  api.ACT.w67c = () => {
    const s = st('lyn'), ok = K.CHANCE_EVENTS.every((e, i) => s.words[i] === K.chanceAnswer(g(), e.w));
    if (ok) { s.wordsOk = true; progress('lyn', t().right, true); } else { miss('lyn'); open('lyn', t().lynBad); }
  };
  api.ACT.spin67 = () => { const s = st('lyn'); s.hits = K.spinners(g()).map(([r, all]) => { let h = 0; for (let i = 0; i < 12; i++) if (Math.random() < r / all) h++; return h; }); api.sfx('pick'); open('lyn'); };
  api.ACT.d67 = (b) => { const s = st('tryk'); s.depth = Math.max(0, Math.min(50, (s.depth || 0) + +b.dataset.v)); api.sfx('splash'); open('tryk'); };
  api.ACT.v67 = (b) => { const s = st('luft'); s[b.dataset.k] = Math.max(1, Math.min(K.bellMax(g()), (s[b.dataset.k] || 1) + +b.dataset.v)); api.sfx('pick'); open('luft'); };
  api.ACT.v67c = () => {
    const s = st('luft'), w = s.w || 1, d = s.d || 1, h = s.h || 1;
    if (K.volumeOk(g(), w, d, h)) { s.ok = true; progress('luft'); } else { miss('luft'); open('luft', t().luftBad(w * d * h, K.bellVolume(g()))); }
  };
  api.ACT.c67d = (b) => { const s = st('farver'); s.depth = Math.max(0, Math.min(40, (s.depth || 0) + +b.dataset.v)); open('farver'); };
  api.ACT.c67 = (b) => {
    const s = st('farver'), want = K.colourOrder(g())[s.order.length];
    if (b.dataset.c === want) { s.order.push(want); api.sfx('pick'); progress('farver'); } else { miss('farver'); open('farver', t().farveBad); }
  };
  api.ACT.k67 = (b) => {
    const s = st('kort'), G = g(), want = K.reefFinds(G)[s.buoys.length]; if (!want) return;
    const x = +b.dataset.x, y = +b.dataset.y;
    if (x === want[0] && y === want[1]) { s.buoys.push([x, y]); api.sfx('pick'); progress('kort'); } else { miss('kort'); open('kort', t().kortBad(K.coordName(G, x, y))); }
  };

  /** For the automated play-through: the buttons a child would press, in order, to solve a puzzle. */
  const solveSteps = (id: PId): Record<string, string>[] => {
    const G = g(), out: Record<string, string>[] = [], s = st(id);
    if (id === 'former') { (s.wall ||= Array(K.wallPanels(G)).fill('firkant')).forEach((_: any, i: number) => { out.push({ act: 'f67', i: String(i) }, { act: 'f67', i: String(i) }); }); out.push({ act: 'w67' }); }
    if (id === 'lyn' && G < 4) { K.CHANCE_EVENTS.forEach((e, i) => out.push({ act: 'w67b', i: String(i), w: K.chanceAnswer(G, e.w) })); out.push({ act: 'w67c' }); }
    if (id === 'luft') { const v = K.bellVolume(G), mx = K.bellMax(G); let best: number[] = []; for (let w = 1; w <= mx; w++) for (let d = 1; d <= mx; d++) for (let h = 1; h <= mx; h++) if (!best.length && w * d * h === v) best = [w, d, h]; ['w', 'd', 'h'].forEach((k, j) => { for (let n = 1; n < best[j]; n++) out.push({ act: 'v67', k, v: '1' }); }); out.push({ act: 'v67c' }); }
    if (id === 'farver') K.colourOrder(G).forEach((c) => out.push({ act: 'c67', c }));
    if (id === 'kort') K.reefFinds(G).forEach(([x, y]) => out.push({ act: 'k67', x: String(x), y: String(y) }));
    questions(id).forEach((q) => out.push({ act: 'q67', id, i: String(q.answer) }));
    return out;
  };
  return { open, solveSteps, PIDS: Object.keys(CONCEPT) as PId[] };
}
