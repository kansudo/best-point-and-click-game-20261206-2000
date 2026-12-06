// Sound, made and not loaded: a few WebAudio oscillator blips, no audio files, no network.
// The context is created on the first user gesture, so a quiet page stays quiet until played.
let context = null;

function audio() {
  if (context === null) {
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      return null;
    }
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function tone(frequency, seconds, type, gain) {
  const ctx = audio();
  if (ctx === null) return;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(gain, ctx.currentTime);
  envelope.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  oscillator.connect(envelope);
  envelope.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + seconds);
}

export function createAudio() {
  return {
    /** Unlock the context on a gesture; call from any pointer or key handler. */
    unlock() {
      audio();
    },
    click() {
      tone(660, 0.07, 'triangle', 0.08);
    },
    pickup() {
      tone(520, 0.09, 'triangle', 0.1);
      setTimeout(() => tone(780, 0.12, 'triangle', 0.1), 70);
    },
    denied() {
      tone(180, 0.14, 'sine', 0.08);
    },
    /** The lamp-lighting chime: a rising third, then the tonic. */
    chime() {
      tone(523, 0.25, 'sine', 0.12);
      setTimeout(() => tone(659, 0.25, 'sine', 0.12), 160);
      setTimeout(() => tone(784, 0.5, 'sine', 0.14), 320);
    },
  };
}
