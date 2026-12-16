/**
 * Help for parents when the device has no voice for reading aloud.
 * Lysø only uses voices installed on the device (nothing is sent anywhere), so on many
 * Chromebooks and iPads a Danish or English voice must be added once in the device settings.
 *
 * Texts are keyed here per language – the pattern new UI uses instead of Danish-as-key.
 */
export type Lang = 'da' | 'en';
export type Platform = 'windows' | 'mac' | 'ios' | 'chromeos' | 'android' | 'other';

export function detectPlatform(ua = navigator.userAgent, touch = navigator.maxTouchPoints || 0): Platform {
  if (/CrOS/.test(ua)) return 'chromeos';
  if (/Android/.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return 'ios'; // iPadOS reports "Macintosh"
  if (/Macintosh|Mac OS X/.test(ua)) return 'mac';
  if (/Windows/.test(ua)) return 'windows';
  return 'other';
}

const T = {
  da: {
    title: 'Oplæsning på denne enhed',
    has: (v: string) => `Oplæsning virker på denne enhed med stemmen „${v}“. Slå den til eller fra i menuen. Sådan tilføjer du andre stemmer:`,
    intro: (l: string) => `Der er ingen ${l} stemme på enheden, så teksten kan ikke læses højt endnu. Lysø bruger kun stemmer, der er installeret på enheden – teksten sendes ingen steder hen. En voksen kan tilføje en stemme én gang:`,
    langName: { da: 'dansk', en: 'engelsk' },
    after: 'Genstart derefter browseren, og slå oplæsning til i menuen.',
    close: 'OK',
    others: 'Andre enheder',
    steps: {
      windows: 'Indstillinger → Klokkeslæt og sprog → Tale → Administrer stemmer → Tilføj stemmer → vælg sproget.',
      mac: 'Systemindstillinger → Tilgængelighed → Oplæst indhold → Systemstemme → Administrer stemmer → vælg en stemme på sproget.',
      ios: 'Indstillinger → Tilgængelighed → Oplæst indhold → Stemmer → vælg sproget og hent en stemme.',
      chromeos: 'Indstillinger → Tilgængelighed → Tekst-til-tale → Indstillinger for tekst-til-tale-stemme → vælg en stemme på sproget. Nogle Chromebooks læser kun på enhedens eget sprog.',
      android: 'Indstillinger → Tilgængelighed → Tekst-til-tale-output → motorens indstillinger → Installer stemmedata → vælg sproget.',
      other: 'Kig efter "tekst til tale" eller "stemmer" i enhedens indstillinger for tilgængelighed.',
    },
    names: { windows: 'Windows', mac: 'Mac', ios: 'iPad og iPhone', chromeos: 'Chromebook', android: 'Android', other: 'Andre' },
  },
  en: {
    title: 'Reading aloud on this device',
    has: (v: string) => `Reading aloud works on this device with the voice “${v}”. Turn it on or off in the menu. To add other voices:`,
    intro: (l: string) => `There is no ${l} voice on this device, so the text can't be read aloud yet. Lysø only uses voices installed on the device – the text is never sent anywhere. An adult can add a voice once:`,
    langName: { da: 'Danish', en: 'English' },
    after: 'Then restart the browser and turn reading aloud on in the menu.',
    close: 'OK',
    others: 'Other devices',
    steps: {
      windows: 'Settings → Time & language → Speech → Manage voices → Add voices → choose the language.',
      mac: 'System Settings → Accessibility → Spoken Content → System voice → Manage Voices → choose a voice in the language.',
      ios: 'Settings → Accessibility → Spoken Content → Voices → choose the language and download a voice.',
      chromeos: 'Settings → Accessibility → Text-to-Speech → Text-to-Speech voice settings → choose a voice in the language. Some Chromebooks only read in the device language.',
      android: 'Settings → Accessibility → Text-to-speech output → engine settings → Install voice data → choose the language.',
      other: 'Look for "text to speech" or "voices" in the device\'s accessibility settings.',
    },
    names: { windows: 'Windows', mac: 'Mac', ios: 'iPad and iPhone', chromeos: 'Chromebook', android: 'Android', other: 'Other' },
  },
} as const;

/** HTML for the help card (goes inside the game's modal .card). */
export function voiceHelpHtml(lang: Lang, platform: Platform = detectPlatform(), voiceName?: string): string {
  const t = T[lang];
  const rest = (Object.keys(t.steps) as Platform[]).filter((p) => p !== platform && p !== 'other');
  const esc = (x: string) => x.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  return `<h2>${t.title}</h2><p>${voiceName ? t.has(esc(voiceName)) : t.intro(t.langName[lang])}</p>
<h3>${t.names[platform]}</h3><p class="tip">${t.steps[platform]}</p><p>${t.after}</p>
<details><summary>${t.others}</summary>${rest.map((p) => `<p><b>${t.names[p]}:</b> ${t.steps[p]}</p>`).join('')}</details>
<div class="acts"><button class="pri" data-act="close">${t.close}</button></div>`;
}
