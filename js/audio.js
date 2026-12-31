/* Safe audio wrapper: plays JA / EN / VI pre-generated voice MP3s for sisters & player. */
(function (root) {
  let muted = false;
  let lang = 'ja';
  let currentVoice = null;
  let audioCtx = null;

  function ensureCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    return audioCtx;
  }

  function playTone(freq, duration, gainLevel, type) {
    if (muted) return;
    try {
      const ctx = ensureCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  }

  function playStone(isPlayer) {
    playTone(isPlayer ? 420 : 320, 0.09, 0.06, 'triangle');
    setTimeout(() => playTone(isPlayer ? 220 : 185, 0.05, 0.03, 'sine'), 12);
  }

  function playChime(kind) {
    if (kind === 'win') {
      playTone(523.25, 0.18, 0.05, 'sine');
      setTimeout(() => playTone(659.25, 0.18, 0.05, 'sine'), 110);
      setTimeout(() => playTone(783.99, 0.28, 0.05, 'sine'), 220);
    } else if (kind === 'lose') {
      playTone(392, 0.2, 0.04, 'sine');
      setTimeout(() => playTone(329.63, 0.3, 0.04, 'sine'), 160);
    } else {
      playTone(493.88, 0.12, 0.03, 'sine');
    }
  }

  function stopVoice() {
    if (currentVoice) {
      currentVoice.pause();
      currentVoice.currentTime = 0;
      currentVoice = null;
    }
  }

  function playClip(speakerId, lineId, onDone) {
    stopVoice();
    if (muted || !speakerId || !lineId) {
      if (onDone) onDone();
      return;
    }
    try {
      const audio = new Audio(`assets/voices/${lang}/${speakerId}/${lineId}.mp3`);
      audio.volume = 0.94;
      currentVoice = audio;
      let called = false;
      const finish = () => {
        if (called) return;
        called = true;
        if (onDone) onDone();
      };
      audio.addEventListener('ended', finish, { once: true });
      audio.addEventListener('error', finish, { once: true });
      audio.play().catch(finish);
    } catch (_) {
      if (onDone) onDone();
    }
  }

  function playVoice(sisterId, lineId, onDone) {
    playClip(sisterId, lineId, onDone);
  }

  function playPlayerVoice(clipId, onDone) {
    playClip('player', clipId, onDone);
  }

  function setLang(nextLang) {
    if (nextLang === 'ja' || nextLang === 'en' || nextLang === 'vi') {
      lang = nextLang;
    }
  }

  function getLang() {
    return lang;
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (muted) stopVoice();
  }

  function isMuted() {
    return muted;
  }

  root.NAKANO_AUDIO = {
    playVoice,
    playPlayerVoice,
    stopVoice,
    playStone,
    playChime,
    setLang,
    getLang,
    setMuted,
    isMuted
  };
})(window);
