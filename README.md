# Lysø

Et gratis lærings- og overlevelsesspil til 2.–5. klasse. Et ungt forskerhold bygger den første forskningsstation på en ny vulkanø, og matematik og natur/teknologi er indbygget i selve spillet (ingen quizzer).

- Bygget på udkastene til de nye fagplaner i matematik og natur/teknologi (juni 2026).
- Ingen reklamer, ingen konti, ingen sporing. Spillet gemmer kun lokalt i browseren og henter intet udefra.
- Kører i browseren på pc, Chromebook, iPad og telefon.

## Spil

Spil direkte på https://steffenhaaning88-rgb.github.io/Lysoe/ eller åbn `index.html` i en browser. Der skal ikke installeres noget.

## Indhold

| Kapitel | Sted | Matematik | Natur/teknologi |
|---|---|---|---|
| 1 | Stranden | areal, gange, omkreds | verdenshjørner, tidevand, belastning og støtte |
| 2 | Skovdalen | søjlediagram og gennemsnit, forhold i opskrifter | vippestang, planters behov, fair forsøg |
| 3 | Lavamarken | regnestykker med strøm og lagring | bjergarter, elektriske kredsløb, energi, programmering |
| 4 | Gletsjeren | koordinater, negative tal, grafer | isolering, opdrift, vandets kredsløb |
| 5 | Havet og ballonsonden | procent og vækst, aflæse og forlænge grafer | fødekæder, bæredygtighed, varm luft, temperatur og højde |

- Tal og opgaver følger klassetrinnet (2.–5. klasse), og man kan skifte undervejs.
- Hvis barnet laver to fejl i træk, giver Pip et ekstra tip.
- Dansk og engelsk, og teksten kan læses højt med en stemme, der er installeret på enheden.
- Feltdagbogen samler alle opdagelser, og der er en side til lærere og forældre (kun lokalt).

## Lysø 2

Spillet på https://steffenhaaning88-rgb.github.io/Lysoe/ er nu version 2 (koden ligger i branchen `v2`). Den gamle version kan stadig spilles på https://steffenhaaning88-rgb.github.io/Lysoe/v1/. Gemte øer fra den gamle version hentes automatisk ind (og bliver liggende, så den gamle version stadig virker).

Nyt indtil nu:
- Vite + TypeScript + PixiJS. Øen tegnes på grafikkortet med bløde, naturlige overgange, levende hav og åer, og tidevandet ses nu glide ind og ud over stranden.
- Gemte spil har versionsnummer og opgraderes automatisk, så en opdatering aldrig sletter en ø. Kun ændringer i forhold til den friske ø gemmes.
- Tjek af oversættelser: alle danske tekster skal have en engelsk udgave.
- Automatisk test: øen er identisk med v1, gem/hent virker, og en browser spiller alle 31 opgaver igennem på dansk og engelsk.

### Kommandoer

```
npm install         installér værktøjer
npm run dev         start spillet lokalt med automatisk genindlæsning
npm test            enhedstests (Vitest)
npm run i18n        find danske tekster uden engelsk oversættelse
npm run e2e         spil alle opgaver igennem i en browser (skærmbilleder i e2e-shots/)
npm run build       byg til dist/
npm run deploy      byg og udgiv til /Lysoe/ (sker også automatisk ved push til v2)
```

### Struktur i v2

```
src/main.ts          start: GPU-terræn, derefter spillet
src/world/island.ts  øen, terræn, regioner, træer og sten (porteret til TypeScript)
src/engine/save.ts   gem og hent med versioner og migreringer
src/render/          PixiJS: terræn-shader og bro til den gamle kode
src/legacy/          de dele af v1, der endnu ikke er porteret (samles til ét modul af vite.config.ts)
tests/               enhedstests
scripts/             oversættelsestjek, browsertest og udgivelse
reference/           v1-kode, som testene sammenligner med
```

Når en del af `src/legacy/` porteres, flyttes den til sin egen TypeScript-fil og importeres i toppen af det samlede modul (se `LEGACY_IMPORTS` i `vite.config.ts`).

## Kode (v1)


Ren HTML, CSS og JavaScript uden byggeværktøjer eller eksterne filer. Øen og al grafik tegnes i koden.

- `js/world.js` øen, terræn og regioner
- `js/art.js` terrængrafik, figurer og effekter
- `js/core.js` spilmotor, gem, HUD og fælles systemer
- `js/ch1.js` til `js/ch5.js` ét kapitel pr. fil
- `js/en.js` engelsk ordbog (danske tekster er nøgler, tal skrives som `#`)
- `js/ui.js` menuer og start
