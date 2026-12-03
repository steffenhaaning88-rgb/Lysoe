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

## Kode

Ren HTML, CSS og JavaScript uden byggeværktøjer eller eksterne filer. Øen og al grafik tegnes i koden.

- `js/world.js` øen, terræn og regioner
- `js/art.js` terrængrafik, figurer og effekter
- `js/core.js` spilmotor, gem, HUD og fælles systemer
- `js/ch1.js` til `js/ch5.js` ét kapitel pr. fil
- `js/en.js` engelsk ordbog (danske tekster er nøgler, tal skrives som `#`)
- `js/ui.js` menuer og start
