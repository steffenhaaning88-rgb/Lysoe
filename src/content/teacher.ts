/**
 * Teacher guide (printable): how to use Lysø in class, and for each chapter the subject goals,
 * two questions to talk about and one activity without a screen.
 */
interface ChapterGuide { title: string; maths: string; science: string; talk: [string, string]; offline: string }
interface Guide { title: string; intro: string[]; how: string[]; chapters: ChapterGuide[]; labels: { maths: string; science: string; talk: string; offline: string; print: string; close: string; ch: string } }

const da: Guide = {
  title: 'Lærervejledning',
  intro: [
    'Lysø er et gratis spil til 2.–5. klasse. Et ungt forskerhold bygger den første forskningsstation på en ny vulkanø, og matematik og natur/teknologi er en del af selve spillet: eleverne regner, måler og laver forsøg, fordi holdet har brug for det – ikke for at svare på en quiz.',
    'Spillet bygger på udkastene til de nye fagplaner i matematik og natur/teknologi. Der er ingen reklamer, ingen konti og ingen data, der sendes nogen steder. Alt gemmes kun på enheden.',
  ],
  how: [
    'Spil gerne i par: når to elever skal blive enige om et valg, taler de matematik og naturfag højt.',
    'Et kapitel tager typisk 30–45 minutter. Hold en pause efter hver opgave og tal om, hvad de fandt ud af.',
    'Vælg klassetrin på startskærmen. Tal og opgaver følger klassetrinnet, og det kan skiftes når som helst i menuen.',
    'Laver en elev samme fejl to gange, giver Pip et tip, og opgaven bliver lidt lettere. Går det let, bliver den lidt sværere.',
    'Efter de store opgaver spørger Pip “Hvorfor?”. Det er her, forståelsen sidder – brug spørgsmålene i klassen bagefter.',
    'Feltdagbogen samler alle opdagelser med tegninger og kan læses op. Siden “Til voksne” viser, hvad eleven har opdaget.',
    'Op til fire elever kan have hver sin ø på samme enhed, og en ø kan gemmes som fil og hentes ind på en anden enhed.',
  ],
  chapters: [
    { title: 'Kapitel 1 · Stranden', maths: 'Areal (gulvet i hytten), gange, omkreds (hegnet om folden).', science: 'Verdenshjørner og kompas, tidevand, belastning og støtte (broen over åen).',
      talk: ['Kan to folde med lige mange hegnsstykker have forskellig plads indeni? Hvorfor?', 'Hvorfor kommer skallerne frem ved lavvande – og hvor går vandet hen?'],
      offline: 'Byg en bro af ét stykke papir mellem to bøger. Hvor mange mønter kan den bære? Prøv igen med papiret foldet som en harmonika eller med en “pille” i midten.' },
    { title: 'Kapitel 2 · Skovdalen', maths: 'Søjlediagram og gennemsnit (regnmåleren), forhold i opskrifter (suppen).', science: 'Vippestang, planters behov, fair forsøg.',
      talk: ['Hvad betyder det, at et forsøg er fair?', 'Hvorfor er det lettere at løfte noget tungt med en lang stang?'],
      offline: 'Så karse i tre bakker og ændr kun én ting (lys, vand eller jord). Mål højden hver dag i en uge og tegn et søjlediagram.' },
    { title: 'Kapitel 3 · Lavamarken', maths: 'Regnestykker med strøm: hvor meget laves, gemmes og bruges.', science: 'Bjergarter fra en vulkan, elektriske kredsløb, energi og lagring, programmering.',
      talk: ['Hvad er forskellen på at lave strøm og at gemme strøm?', 'Hvorfor lyser lampen ikke, hvis der er et hul i ringen?'],
      offline: 'Robotleg: Tegn et gitter på gulvet med “lava”-felter. Én elev er robot, en anden skriver et program med pile på sedler, der fører robotten uden om lavaen.' },
    { title: 'Kapitel 4 · Gletsjeren', maths: 'Koordinater, negative tal, aflæse grafer.', science: 'Isolering, opdrift, vandets kredsløb.',
      talk: ['Udenfor er der −5 grader, og ovnen giver 10 grader. Hvor varmt bliver der inde?', 'Hvorfor flyder nogle ting, og andre synker?'],
      offline: 'Pak tre glas med lige meget varmt vand ind i forskellige materialer (uld, avis, intet). Mål temperaturen efter 20 minutter. Hvilket lag holdt bedst på varmen?' },
    { title: 'Kapitel 5 · Havet og ballonsonden', maths: 'Procent og vækst, aflæse og forlænge grafer.', science: 'Fødekæder, bæredygtigt fiskeri, varm luft, temperatur og højde.',
      talk: ['Hvad sker der med de andre dyr i fødekæden, hvis én art forsvinder?', 'Hvorfor bliver det koldere, jo højere man kommer op?'],
      offline: 'Fiskespil: Læg 20 knapper i en skål. Hver runde fanger klassen nogle, og bagefter kommer der 5 nye til. Hvor mange kan I fange hver runde og stadig have fisk efter 5 runder?' },
    { title: 'Kapitel 6 · Stormen', maths: 'Aflæse en graf og forudsige (lufttrykket), gange og division med fart (vindmåleren), sandsynlighed og brøker (lykkehjul).', science: 'Lufttryk og vejr, vindstyrke, stærke former (trekanter og skråstivere).',
      talk: ['Hvorfor holder en trekant formen, når en firkant kan skubbes skæv?', 'Find noget, der er sikkert, sandsynligt, usandsynligt og umuligt i morgen.'],
      offline: 'Byg en firkant og en trekant af sugerør og piberensere. Skub til hjørnerne. Sæt så en skråstiver i firkanten og prøv igen.' },
    { title: 'Kapitel 7 · Under vandet', maths: 'Mønstre (trykket stiger med 1 for hver 10 meter), rumfang (bredde × dybde × højde), koordinater.', science: 'Vandtryk, lys og farver under vand, balance i et økosystem.',
      talk: ['Hvad sker der på revet, hvis et af dyrene forsvinder?', 'Hvorfor ser en rød fisk grå ud dybt nede?'],
      offline: 'Byg kasser af centicubes med samme rumfang, men forskellig form. Hvor mange forskellige kan I finde?' },
  ],
  labels: { maths: 'Matematik', science: 'Natur/teknologi', talk: 'Tal om', offline: 'Aktivitet uden skærm', print: 'Udskriv', close: 'Luk', ch: 'Sådan bruger I Lysø' },
};

const en: Guide = {
  title: 'Teacher guide',
  intro: [
    'Lysø is a free game for children aged about 8–11 (grades 2–5). A young research team builds the first research station on a new volcanic island, and maths and science are part of the game itself: the children calculate, measure and experiment because the team needs it – not to answer a quiz.',
    'The game follows the drafts of the new Danish curricula for maths and science. There are no ads, no accounts and no data sent anywhere. Everything is saved on the device only.',
  ],
  how: [
    'Let the children play in pairs: when two of them have to agree on a choice, they talk maths and science out loud.',
    'A chapter usually takes 30–45 minutes. Pause after each task and talk about what they found out.',
    'Choose the grade on the start screen. Numbers and tasks follow the grade, and it can be changed at any time in the menu.',
    'If a child makes the same mistake twice, Pip gives a tip and the task gets a little easier. If it goes well, it gets a little harder.',
    'After the big tasks Pip asks “Why?”. That is where the understanding lies – use the questions in class afterwards.',
    'The Field Journal collects every discovery with drawings and can be read aloud. The page “For adults” shows what the child has discovered.',
    'Up to four children can each have their own island on the same device, and an island can be saved as a file and loaded on another device.',
  ],
  chapters: [
    { title: 'Chapter 1 · The beach', maths: 'Area (the hut floor), multiplication, perimeter (the fence round the pen).', science: 'Compass directions, tides, load and support (the bridge over the stream).',
      talk: ['Can two pens with the same number of fence pieces have different room inside? Why?', 'Why do the shells appear at low tide – and where does the water go?'],
      offline: 'Build a bridge from one sheet of paper between two books. How many coins can it carry? Try again with the paper folded like an accordion, or with a “pillar” in the middle.' },
    { title: 'Chapter 2 · The forest valley', maths: 'Bar charts and averages (the rain gauge), ratios in recipes (the soup).', science: 'Levers, what plants need, fair tests.',
      talk: ['What does it mean that a test is fair?', 'Why is it easier to lift something heavy with a long pole?'],
      offline: 'Sow cress in three trays and change only one thing (light, water or soil). Measure the height every day for a week and draw a bar chart.' },
    { title: 'Chapter 3 · The lava field', maths: 'Calculations with power: how much is made, stored and used.', science: 'Volcanic rocks, electric circuits, energy and storage, programming.',
      talk: ['What is the difference between making power and storing power?', 'Why does the lamp not light if there is a gap in the loop?'],
      offline: 'Robot game: draw a grid on the floor with “lava” squares. One child is the robot; another writes a program of arrows on cards that leads the robot round the lava.' },
    { title: 'Chapter 4 · The glacier', maths: 'Coordinates, negative numbers, reading graphs.', science: 'Insulation, buoyancy, the water cycle.',
      talk: ['Outside it is −5 degrees and the stove gives 10 degrees. How warm is it inside?', 'Why do some things float and others sink?'],
      offline: 'Wrap three glasses with the same amount of warm water in different materials (wool, newspaper, nothing). Measure the temperature after 20 minutes. Which layer kept the heat best?' },
    { title: 'Chapter 5 · The sea and the balloon probe', maths: 'Percentages and growth, reading and extending graphs.', science: 'Food chains, sustainable fishing, warm air, temperature and height.',
      talk: ['What happens to the other animals in the food chain if one species disappears?', 'Why does it get colder the higher up you go?'],
      offline: 'Fishing game: put 20 buttons in a bowl. Each round the class catches some, then 5 new ones are added. How many can you catch each round and still have fish after 5 rounds?' },
    { title: 'Chapter 6 · The storm', maths: 'Reading a graph and predicting (air pressure), multiplication and division with speed (the anemometer), probability and fractions (spinners).', science: 'Air pressure and weather, wind speed, strong shapes (triangles and braces).',
      talk: ['Why does a triangle keep its shape when a square can be pushed out of shape?', 'Find something that is certain, likely, unlikely and impossible tomorrow.'],
      offline: 'Build a square and a triangle from straws and pipe cleaners. Push the corners. Then put a brace in the square and try again.' },
    { title: 'Chapter 7 · Under the water', maths: 'Patterns (pressure grows by 1 for every 10 metres), volume (width × depth × height), coordinates.', science: 'Water pressure, light and colour under water, balance in an ecosystem.',
      talk: ['What happens on the reef if one of the animals disappears?', 'Why does a red fish look grey deep down?'],
      offline: 'Build boxes from cubes with the same volume but different shapes. How many different ones can you find?' },
  ],
  labels: { maths: 'Maths', science: 'Science', talk: 'Talk about', offline: 'Activity without a screen', print: 'Print', close: 'Close', ch: 'How to use Lysø' },
};

export const TEACHER = { da, en };

export function teacherHtml(lang: 'da' | 'en'): string {
  const g = TEACHER[lang], L = g.labels;
  return `<div class="guide"><h2>${g.title}</h2>${g.intro.map((p) => `<p>${p}</p>`).join('')}
<h3>${L.ch}</h3><ul>${g.how.map((p) => `<li>${p}</li>`).join('')}</ul>
${g.chapters.map((c) => `<section class="gch"><h3>${c.title}</h3>
<p><b>${L.maths}:</b> ${c.maths}<br><b>${L.science}:</b> ${c.science}</p>
<p><b>${L.talk}:</b></p><ul>${c.talk.map((t) => `<li>${t}</li>`).join('')}</ul>
<p><b>${L.offline}:</b> ${c.offline}</p></section>`).join('')}</div>
<div class="acts"><button data-act="printguide">${L.print}</button><button data-act="parents">←</button><button class="pri" data-act="close">${L.close}</button></div>`;
}
