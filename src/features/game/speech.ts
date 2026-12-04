/** Say a sentence aloud in the language being learned, where the browser can. */
export function speak(text: string, lang = 'it-IT') {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

/**
 * Whether the browser can speak this language. Voices load late in some browsers: before they
 * have loaded, speech is assumed to work.
 */
export function canSpeak(lang = 'it-IT'): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return true;
  const base = lang.slice(0, 2).toLowerCase();
  return voices.some((v) => v.lang.toLowerCase().startsWith(base));
}
