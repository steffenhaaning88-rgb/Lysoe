/**
 * "Hvorfor?" – after a puzzle the child explains WHY it worked, by picking one of three answers.
 * Understanding, not just a right answer. Asked once per idea, never graded; the parents' page
 * shows how many were understood at the first try.
 * Keyed by the journal page (concept) the puzzle unlocks.
 */
export interface Why { q: string; a: [string, string, string]; ok: 0 | 1 | 2; explain: string }
export const WHY: Record<string, { da: Why; en: Why }> = {
  belastning: {
    da: { q: 'Hvorfor holdt broen, da du satte støttepiller i?', a: ['Pillerne gør hvert stykke bro kortere, så det kan bære mere', 'Pillerne gør trillebøren lettere', 'Vandet skubber broen opad'], ok: 0,
      explain: 'Et kort stykke bro bøjer mindre end et langt. Pillerne deler broen op i korte stykker, og et skråstag gør et stykke endnu stærkere.' },
    en: { q: 'Why did the bridge hold when you added pillars?', a: ['The pillars make each piece of bridge shorter, so it can carry more', 'The pillars make the wheelbarrow lighter', 'The water pushes the bridge up'], ok: 0,
      explain: 'A short piece of bridge bends less than a long one. The pillars split the bridge into short pieces, and a brace makes a piece even stronger.' },
  },
  vippestang: {
    da: { q: 'Hvorfor kunne du løfte den tunge sten med stangen?', a: ['Stangen gør stenen lettere', 'Når omdrejningspunktet er tæt på stenen, får du en lang arm at trykke med', 'Stangen er lavet af ekstra stærkt træ'], ok: 1,
      explain: 'Med en lang arm på din side skal du bruge mindre kraft for at løfte noget tungt i den korte ende. Det er derfor, en vippe og en brækstang virker.' },
    en: { q: 'Why could you lift the heavy stone with the pole?', a: ['The pole makes the stone lighter', 'With the pivot close to the stone you get a long arm to push on', 'The pole is made of extra strong wood'], ok: 1,
      explain: 'With a long arm on your side you need less force to lift something heavy at the short end. That is why a seesaw and a crowbar work.' },
  },
  planter: {
    da: { q: 'Hvorfor er det smart kun at ændre én ting ad gangen i drivhuset?', a: ['Så planterne gror hurtigere', 'Så man kan se, hvad det var, der gjorde forskellen', 'Så man skal vande mindre'], ok: 1,
      explain: 'Hvis to bakker kun er forskellige på én ting, ved du, at det var den ting, der gjorde planten større eller mindre. Det kaldes et fair forsøg.' },
    en: { q: 'Why is it smart to change only one thing at a time in the greenhouse?', a: ['So the plants grow faster', 'So you can see what made the difference', 'So you need less water'], ok: 1,
      explain: 'If two trays differ in only one thing, you know that thing made the plant bigger or smaller. That is called a fair test.' },
  },
  kredslob: {
    da: { q: 'Hvorfor lyser lampen kun, når kontakten er slået til?', a: ['Strømmen skal kunne løbe hele vejen rundt, og kontakten lukker ringen', 'Det er kontakten, der laver lyset', 'Batteriet virker kun, når man trykker'], ok: 0,
      explain: 'Strøm løber kun i en lukket ring fra batteriet, gennem lampen og tilbage. Når kontakten er slukket, er der et hul i ringen.' },
    en: { q: 'Why does the lamp light only when the switch is on?', a: ['The current must flow all the way round, and the switch closes the loop', 'The switch makes the light', 'The battery only works when you press it'], ok: 0,
      explain: 'Current only flows in a closed loop from the battery, through the lamp and back. When the switch is off there is a gap in the loop.' },
  },
  energi: {
    da: { q: 'Hvorfor skal vi have batterier, når solcellerne laver strøm?', a: ['Batterierne laver mere strøm end solen', 'Solcellerne laver kun strøm om dagen, og batterierne gemmer den til natten', 'Solcellerne virker ikke uden batterier'], ok: 1,
      explain: 'Solen skinner kun om dagen. Batterierne gemmer strømmen, så der er lys om natten – og vindmøllerne laver strøm, når det blæser, også om natten.' },
    en: { q: 'Why do we need batteries when the solar panels make power?', a: ['Batteries make more power than the sun', 'Solar panels only make power by day, and batteries store it for the night', 'Solar panels do not work without batteries'], ok: 1,
      explain: 'The sun only shines by day. Batteries store the power so there is light at night – and wind turbines make power whenever it is windy, night too.' },
  },
  isolering: {
    da: { q: 'Hvorfor blev det varmere i polarhytten med flere lag i væggen?', a: ['Lagene laver selv varme', 'Sne er varmt', 'Lagene holder på varmen fra ovnen, så den ikke slipper ud'], ok: 2,
      explain: 'Uld, mos og sne har små luftlommer, der gør det svært for varmen at slippe ud. Varmen kommer fra ovnen – lagene holder på den.' },
    en: { q: 'Why did the polar hut get warmer with more layers in the wall?', a: ['The layers make heat themselves', 'Snow is warm', 'The layers keep the stove’s heat from escaping'], ok: 2,
      explain: 'Wool, moss and snow have tiny air pockets that make it hard for heat to escape. The heat comes from the stove – the layers keep it in.' },
  },
  opdrift: {
    da: { q: 'Hvorfor kan en flåde af træstammer bære jer?', a: ['Træ er lettere end den samme mængde vand, så vandet skubber det op', 'Træstammer kan svømme', 'Søen er meget lav'], ok: 0,
      explain: 'Vand skubber opad på alt, der ligger i det. Træ er lettere end vand, så flåden flyder – og flere stammer kan bære mere.' },
    en: { q: 'Why can a raft of logs carry you?', a: ['Wood is lighter than the same amount of water, so the water pushes it up', 'Logs can swim', 'The lake is very shallow'], ok: 0,
      explain: 'Water pushes up on everything in it. Wood is lighter than water, so the raft floats – and more logs can carry more.' },
  },
  varmluft: {
    da: { q: 'Hvorfor stiger ballonen, når luften i den bliver varm?', a: ['Flammen skubber ballonen op', 'Varm luft er lettere end kold luft, så ballonen stiger', 'Ballonen bliver mindre'], ok: 1,
      explain: 'Når luft bliver varm, breder den sig ud og bliver lettere end den kolde luft omkring. Derfor stiger ballonen – ligesom en luftboble i vand.' },
    en: { q: 'Why does the balloon rise when the air inside gets warm?', a: ['The flame pushes the balloon up', 'Warm air is lighter than cold air, so the balloon rises', 'The balloon gets smaller'], ok: 1,
      explain: 'When air gets warm it spreads out and becomes lighter than the cold air around it. So the balloon rises – like an air bubble in water.' },
  },
  baeredygtig: {
    da: { q: 'Hvorfor må holdet ikke fange flere fisk, end der kommer til hvert år?', a: ['Så bliver fiskene for store', 'Så bliver båden for tung', 'Så bliver der færre og færre fisk, til de er væk'], ok: 2,
      explain: 'Hvis man fanger flere, end der kommer til, bliver bestanden mindre hvert år. Fanger man højst det, der kommer til, kan man fiske i mange år.' },
    en: { q: 'Why must the team not catch more fish than are added each year?', a: ['The fish would get too big', 'The boat would get too heavy', 'There would be fewer and fewer fish until they are gone'], ok: 2,
      explain: 'If you catch more than are added, the stock shrinks every year. If you catch at most what is added, you can fish for many years.' },
  },
  trekanter: {
    da: { q: 'Hvorfor holdt væggen med trekanter i stormen?', a: ['Trekanter er tungere end firkanter', 'Vinden kan ikke lide trekanter', 'En trekant kan ikke skubbes skæv, når siderne ikke kan blive længere eller kortere'], ok: 2,
      explain: 'I en firkant kan hjørnerne dreje, så den klapper sammen som en parallelogram. I en trekant låser de tre sider hinanden fast. Derfor er tagspær, broer og master fulde af trekanter.' },
    en: { q: 'Why did the wall with triangles hold in the storm?', a: ['Triangles are heavier than squares', 'The wind doesn’t like triangles', 'A triangle can’t be pushed out of shape when its sides can’t get longer or shorter'], ok: 2,
      explain: 'In a square the corners can turn, so it folds up like a parallelogram. In a triangle the three sides lock each other in place. That is why roof trusses, bridges and masts are full of triangles.' },
  },
  vandtryk: {
    da: { q: 'Hvorfor viser trykmåleren mere, jo dybere klokken kommer?', a: ['Der ligger mere vand ovenover, og det vand vejer noget', 'Vandet er koldere dybt nede', 'Klokken bliver tungere'], ok: 0,
      explain: 'Vand er tungt: en kasse med 1 kubikmeter vand vejer 1000 kg. Jo dybere man er, jo mere vand trykker ovenfra. Derfor skal en dykkerklokke være stærk.' },
    en: { q: 'Why does the pressure gauge show more the deeper the bell goes?', a: ['There is more water above, and that water weighs something', 'The water is colder deep down', 'The bell gets heavier'], ok: 0,
      explain: 'Water is heavy: a box of 1 cubic metre of water weighs 1000 kg. The deeper you are, the more water presses from above. That is why a diving bell has to be strong.' },
  },
};

/** The question window. Buttons use data-act="whyans" data-id / data-i. */
export function whyHtml(id: string, lang: 'da' | 'en'): string {
  const w = WHY[id][lang];
  const head = lang === 'en' ? 'Why?' : 'Hvorfor?';
  return `<h2>${head}</h2><p class="eq" style="font-size:20px">${w.q}</p>
<div style="display:flex;flex-direction:column;gap:8px">${w.a.map((t, i) => `<button data-act="whyans" data-id="${id}" data-i="${i}" style="text-align:left">${t}</button>`).join('')}</div>
<p id="whymsg" style="min-height:1.4em;font-weight:700"></p>`;
}
/** Records an answer. Returns the feedback text and whether the window can close. */
export function whyAnswer(state: { why?: Record<string, { first: boolean; tries: number; done?: boolean }> }, id: string, i: number, lang: 'da' | 'en') {
  const w = WHY[id][lang];
  const rec = ((state.why ??= {})[id] ??= { first: false, tries: 0 });
  rec.tries++;
  const right = i === w.ok;
  if (right) { if (rec.tries === 1) rec.first = true; rec.done = true; }
  const yes = lang === 'en' ? 'Yes! ' : 'Ja! ', no = lang === 'en' ? 'Not quite – try another. ' : 'Ikke helt – prøv et andet. ';
  return { right, text: right ? yes + w.explain : no };
}
