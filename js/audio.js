/* Strict sequential (non-overlapping) audio queue for JA / EN / VI voices + soft SFX. */
(function (root) {
  let muted = false;
  let lang = 'ja';
  let currentVoice = null;
  let gapTimer = null;
  let queue = [];
  let busy = false;
  let queueEpoch = 0;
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

  function clearQueue() {
    queueEpoch++;
    queue = [];
    busy = false;
    if (gapTimer) {
      clearTimeout(gapTimer);
      gapTimer = null;
    }
    if (currentVoice) {
      currentVoice.pause();
      currentVoice.currentTime = 0;
      currentVoice = null;
    }
  }

  function stopVoice() {
    clearQueue();
  }

  function drainQueue() {
    if (busy || queue.length === 0) return;
    const item = queue.shift();
    const epoch = queueEpoch;
    busy = true;

    if (item.onStart) item.onStart();

    const finishItem = (delayMs) => {
      if (epoch !== queueEpoch) return;
      currentVoice = null;
      const done = () => {
        if (epoch !== queueEpoch) return;
        busy = false;
        if (item.onEnd) item.onEnd();
        drainQueue();
      };
      if (delayMs > 0) {
        gapTimer = setTimeout(done, delayMs);
      } else {
        done();
      }
    };

    if (muted || !item.speakerId || !item.lineId) {
      finishItem(item.mutedWaitMs || 0);
      return;
    }

    try {
      const audio = new Audio(`assets/voices/${lang}/${item.speakerId}/${item.lineId}.mp3`);
      audio.volume = 0.94;
      currentVoice = audio;
      let called = false;
      const onceFinish = () => {
        if (called) return;
        called = true;
        finishItem(item.gapMs ?? 200);
      };
      audio.addEventListener('ended', onceFinish, { once: true });
      audio.addEventListener('error', onceFinish, { once: true });
      audio.play().catch(onceFinish);
    } catch (_) {
      finishItem(0);
    }
  }

  function enqueueClip(speakerId, lineId, opts) {
    const o = opts || {};
    queue.push({
      speakerId,
      lineId,
      onStart: o.onStart || null,
      onEnd: o.onEnd || null,
      gapMs: o.gapMs ?? 200,
      mutedWaitMs: o.mutedWaitMs ?? 1200
    });
    drainQueue();
  }

  function playVoice(sisterId, lineId, onDoneOrOpts) {
    if (typeof onDoneOrOpts === 'function') {
      enqueueClip(sisterId, lineId, { onEnd: onDoneOrOpts });
    } else {
      enqueueClip(sisterId, lineId, onDoneOrOpts);
    }
  }

  function playPlayerVoice(clipId, onDoneOrOpts) {
    if (typeof onDoneOrOpts === 'function') {
      enqueueClip('player', clipId, { onEnd: onDoneOrOpts });
    } else {
      enqueueClip('player', clipId, onDoneOrOpts);
    }
  }

  function playNow(sisterId, lineId, opts) {
    // Only used when user explicitly switches/clicks a new sister in Menu or replays a clip.
    clearQueue();
    enqueueClip(sisterId, lineId, opts);
  }

  function isBusy() {
    return busy || queue.length > 0;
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
    if (muted) clearQueue();
  }

  function isMuted() {
    return muted;
  }

  root.NAKANO_AUDIO = {
    playVoice,
    playPlayerVoice,
    playNow,
    enqueueClip,
    clearQueue,
    stopVoice,
    isBusy,
    playStone,
    playChime,
    setLang,
    getLang,
    setMuted,
    isMuted
  };
})(window);
