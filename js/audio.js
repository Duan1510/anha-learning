/* =========================================================
 * SoundFX (Web Audio API) & Vietnamese Speech Synthesis
 * ========================================================= */
const AudioEngine = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let voiceEnabled = true;
  let viVoice = null;

  function ensureCtx() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    viVoice =
      voices.find((v) => v.lang && v.lang.toLowerCase() === 'vi-vn') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('vi')) ||
      null;
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
  }

  function playTone(freq, duration = 0.18, type = 'triangle', gainVal = 0.14, delay = 0) {
    if (!sfxEnabled) return;
    const audio = ensureCtx();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  const xyloFreqs = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

  return {
    setSfx(val) { sfxEnabled = !!val; },
    setVoice(val) {
      voiceEnabled = !!val;
      if (!voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    },
    isSfx() { return sfxEnabled; },
    isVoice() { return voiceEnabled; },

    pop() {
      playTone(620, 0.08, 'sine', 0.1);
      playTone(860, 0.06, 'sine', 0.06, 0.03);
    },

    correct() {
      playTone(523.25, 0.16, 'triangle', 0.16, 0);
      playTone(659.25, 0.16, 'triangle', 0.16, 0.09);
      playTone(783.99, 0.2, 'triangle', 0.18, 0.18);
      playTone(1046.5, 0.32, 'sine', 0.15, 0.28);
    },

    retry() {
      playTone(360, 0.16, 'sine', 0.1, 0);
      playTone(310, 0.22, 'sine', 0.09, 0.11);
    },

    fanfare() {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, i === 5 ? 0.45 : 0.15, 'triangle', 0.16, i * 0.1);
      });
    },

    sparkle() {
      [1046.5, 1318.5, 1568].forEach((f, i) => {
        playTone(f, 0.18, 'sine', 0.09, i * 0.05);
      });
    },

    playXylo(index) {
      const f = xyloFreqs[index] || 523.25;
      playTone(f, 0.45, 'triangle', 0.2, 0);
      playTone(f * 2, 0.2, 'sine', 0.05, 0);
    },

    speak(text, { force = false, rate = 0.92, pitch = 1.08, onEnd = null } = {}) {
      if ((!voiceEnabled && !force) || !('speechSynthesis' in window) || !text) {
        if (onEnd) setTimeout(onEnd, 350);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        if (!viVoice) loadVoices();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'vi-VN';
        if (viVoice) utter.voice = viVoice;
        utter.rate = rate;
        utter.pitch = pitch;
        if (onEnd) utter.onend = onEnd;
        window.speechSynthesis.speak(utter);
      } catch (e) {
        if (onEnd) setTimeout(onEnd, 350);
      }
    },

    stopSpeak() {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  };
})();
