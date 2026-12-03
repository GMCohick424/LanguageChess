/** Say a sentence aloud in the language being learned, where the browser can. */
export function speak(text: string, lang = 'it-IT') {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}
