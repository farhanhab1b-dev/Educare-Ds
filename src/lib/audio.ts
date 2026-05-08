// Audio utility — wraps Web Speech API
// Used by game components in src/components/games/

export function speak(text: string, rate = 0.75, pitch = 1.2) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = rate;
  u.pitch = pitch;
  window.speechSynthesis.speak(u);
}

export function speakWithContext(word: string, context: string) {
  speak(`${word}. ${context}`);
}

export function playSound(_type: 'correct' | 'wrong' | 'complete') {
  // Placeholder — browser AudioContext can be wired here if needed
  // For now speech feedback handles audio
}
