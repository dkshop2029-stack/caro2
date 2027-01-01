/* Main UI controller for Nakano Caro */
(function () {
  const {
    EXPRESSIONS,
    MODES,
    SISTERS,
    FIVE_SISTERS_ID,
    FIVE_STRATEGIES,
    FIVE_SISTERS_OPPONENT
  } = window.NAKANO_DATA;
  const {
    createBoard,
    checkWin,
    pickBotMove,
    pickFiveSistersMove,
    predictPlayerMove,
    defaultPlayerProfile,
    defaultCouncilMemory,
    buildLiveProfile,
    diagnoseAndLearnLoss,
    analyzeHumanMove,
    learnFromMatch
  } = window.NAKANO_AI;
  const { getBackgroundUrl, renderPortrait, renderPlayer } = window.NAKANO_ART;
  const AUDIO = window.NAKANO_AUDIO;

  const STORAGE_KEY = 'nakano_caro_state_v1';
  const DEFAULT_SPOTIFY_URL = 'https://open.spotify.com/playlist/1uFizy4E30zVlsXTce41ke';
  const SLEEPY_FIRST_MS = 12000;
  const SLEEPY_REPEAT_MS = 22000;

  const defaultPersist = () => {
    const affection = {};
    const stats = {};
    for (const s of SISTERS) {
      affection[s.id] = 20;
      stats[s.id] = { win: 0, lose: 0, draw: 0 };
    }
    stats[FIVE_SISTERS_ID] = { win: 0, lose: 0, draw: 0 };
    return {
      playerName: 'Fuutarou',
      voiceLang: 'ja',
      fiveStrategy: 'balanced',
      playMode: 'human',
      bot1Choice: 'random',
      bot2Choice: 'random',
      spotifyUrl: DEFAULT_SPOTIFY_URL,
      playerProfile: defaultPlayerProfile(),
      councilMemory: defaultCouncilMemory(),
      affection,
      stats
    };
  };

  function loadPersist() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultPersist();
      const parsed = JSON.parse(raw);
      const base = defaultPersist();
      const validLang = parsed.voiceLang === 'en' || parsed.voiceLang === 'vi' ? parsed.voiceLang : 'ja';
      const validStrat = parsed.fiveStrategy === 'super_defense' || parsed.fiveStrategy === 'strong_attack' ? parsed.fiveStrategy : 'balanced';
      const validPlay = parsed.playMode === 'bvb' ? 'bvb' : 'human';
      const loadedProfile =
        parsed.playerProfile && typeof parsed.playerProfile === 'object'
          ? Object.assign(defaultPlayerProfile(), parsed.playerProfile)
          : defaultPlayerProfile();
      const loadedMemory =
        parsed.councilMemory && typeof parsed.councilMemory === 'object'
          ? Object.assign(defaultCouncilMemory(), parsed.councilMemory)
          : defaultCouncilMemory();
      return {
        playerName:
          typeof parsed.playerName === 'string' && parsed.playerName.trim()
            ? parsed.playerName.trim()
            : base.playerName,
        voiceLang: validLang,
        fiveStrategy: validStrat,
        playMode: validPlay,
        bot1Choice: typeof parsed.bot1Choice === 'string' ? parsed.bot1Choice : 'random',
        bot2Choice: typeof parsed.bot2Choice === 'string' ? parsed.bot2Choice : 'random',
        spotifyUrl: typeof parsed.spotifyUrl === 'string' && parsed.spotifyUrl.trim() ? parsed.spotifyUrl.trim() : DEFAULT_SPOTIFY_URL,
        playerProfile: loadedProfile,
        councilMemory: loadedMemory,
        affection: Object.assign(base.affection, parsed.affection || {}),
        stats: Object.assign(base.stats, parsed.stats || {})
      };
    } catch (_) {
      return defaultPersist();
    }
  }

  function savePersist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persist));
    } catch (_) {}
  }

  const persist = loadPersist();

  const state = {
    sisterId: SISTERS[0].id,
    speakerId: SISTERS[0].id, // Active speaking sister (rotates in 5-sisters mode)
    modeId: MODES[2].id, // Default 5 in a row on 20x20
    turnPref: 'player',
    touchCursor: 0,
    board: [],
    humanPlayer: 1,
    botPlayer: 2,
    activePlayer: 1,
    gameOver: false,
    botBusy: false,
    inGame: false,
    matchEpoch: 0,
    moveCount: 0,
    lastMove: null,
    predictedHumanMove: null,
    predictHits: 0,
    humanMovesRecord: [],
    matchHistory: [],
    winCells: new Set(),
    banterIdx: 0,
    banterActive: false,
    nextBanterMove: 4,
    lastVoiceLineId: null,
    lastMenuLineId: 'greet',
    lastBotLineObj: null,
    mood: 'Bình tĩnh',
    gallerySisterId: SISTERS[0].id,
    botTimer: null,
    sleepyTimer: null,
    distractTimer: null,
    rematchTimer: null,
    banterTimers: [],
    bvbBot1: null,
    bvbBot2: null,
    bvbScore: { p1: 0, p2: 0, draw: 0 },
    zoom: 1,
    panX: 0,
    panY: 0,
    suppressClick: false
  };

  const MOOD_LABELS = {
    cheer: 'Hào hứng',
    shy: 'Ngượng ngùng',
    focus: 'Tập trung',
    calm: 'Bình tĩnh'
  };

  const el = {
    bgLayer: document.getElementById('bgLayer'),
    menuScreen: document.getElementById('menuScreen'),
    gameScreen: document.getElementById('gameScreen'),
    btnGallery: document.getElementById('btnGallery'),
    btnMusic: document.getElementById('btnMusic'),
    musicDock: document.getElementById('musicDock'),
    btnMusicDefault: document.getElementById('btnMusicDefault'),
    btnMusicClose: document.getElementById('btnMusicClose'),
    spotifyFrame: document.getElementById('spotifyFrame'),
    spotifyUrlInput: document.getElementById('spotifyUrlInput'),
    btnSpotifyLoad: document.getElementById('btnSpotifyLoad'),
    musicError: document.getElementById('musicError'),
    btnMute: document.getElementById('btnMute'),
    voiceLangSwitch: document.getElementById('voiceLangSwitch'),
    playModeSwitch: document.getElementById('playModeSwitch'),
    humanConfigWrap: document.getElementById('humanConfigWrap'),
    bvbConfigWrap: document.getElementById('bvbConfigWrap'),
    bot1Select: document.getElementById('bot1Select'),
    bot2Select: document.getElementById('bot2Select'),
    sisterGrid: document.getElementById('sisterGrid'),
    fiveStrategyWrap: document.getElementById('fiveStrategyWrap'),
    fiveStrategyGrid: document.getElementById('fiveStrategyGrid'),
    councilLessonText: document.getElementById('councilLessonText'),
    modeGrid: document.getElementById('modeGrid'),
    turnGrid: document.getElementById('turnGrid'),
    playerNameInput: document.getElementById('playerNameInput'),
    learnedProfileText: document.getElementById('learnedProfileText'),
    btnResetProfile: document.getElementById('btnResetProfile'),
    btnStartGame: document.getElementById('btnStartGame'),
    btnTouchSister: document.getElementById('btnTouchSister'),
    menuDiffBadge: document.getElementById('menuDiffBadge'),
    menuJpName: document.getElementById('menuJpName'),
    menuPortrait: document.getElementById('menuPortrait'),
    menuSisterName: document.getElementById('menuSisterName'),
    menuTagline: document.getElementById('menuTagline'),
    affectionFill: document.getElementById('affectionFill'),
    affectionBarWrap: document.getElementById('affectionBarWrap'),
    affectionValue: document.getElementById('affectionValue'),
    menuSpeechJp: document.getElementById('menuSpeechJp'),
    menuSpeechVi: document.getElementById('menuSpeechVi'),
    gameBotPortrait: document.getElementById('gameBotPortrait'),
    sleepyBadge: document.getElementById('sleepyBadge'),
    gameBotName: document.getElementById('gameBotName'),
    gameBotDiff: document.getElementById('gameBotDiff'),
    gameBotExprLabel: document.getElementById('gameBotExprLabel'),
    gameAffection: document.getElementById('gameAffection'),
    gameMoodTag: document.getElementById('gameMoodTag'),
    gamePlayerPortrait: document.getElementById('gamePlayerPortrait'),
    gamePlayerName: document.getElementById('gamePlayerName'),
    playerSymbolText: document.getElementById('playerSymbolText'),
    scoreLine: document.getElementById('scoreLine'),
    councilStrip: document.getElementById('councilStrip'),
    distractTray: document.getElementById('distractTray'),
    turnIndicator: document.getElementById('turnIndicator'),
    modeBadge: document.getElementById('modeBadge'),
    boardViewport: document.getElementById('boardViewport'),
    board: document.getElementById('board'),
    btnZoomReset: document.getElementById('btnZoomReset'),
    btnRematch: document.getElementById('btnRematch'),
    btnBackMenu: document.getElementById('btnBackMenu'),
    banterKind: document.getElementById('banterKind'),
    btnReplayVoice: document.getElementById('btnReplayVoice'),
    gameSpeechJp: document.getElementById('gameSpeechJp'),
    gameSpeechVi: document.getElementById('gameSpeechVi'),
    autoReplyBox: document.getElementById('autoReplyBox'),
    autoReplyAuthor: document.getElementById('autoReplyAuthor'),
    autoReplyText: document.getElementById('autoReplyText'),
    playerCorner: document.querySelector('.player-corner'),
    galleryDialog: document.getElementById('galleryDialog'),
    galleryTabs: document.getElementById('galleryTabs'),
    galleryGrid: document.getElementById('galleryGrid')
  };

  function isBvBMode() {
    return persist.playMode === 'bvb';
  }

  function isFiveMode() {
    return !isBvBMode() && state.sisterId === FIVE_SISTERS_ID;
  }

  const BVB_OPTIONS = [
    { value: 'random', label: 'Ngẫu nhiên' },
    ...SISTERS.map((s) => ({ value: s.id, label: `${s.name} (${s.difficulty})` })),
    { value: 'five_sisters:balanced', label: '5 chị em — Công thủ toàn diện' },
    { value: 'five_sisters:super_defense', label: '5 chị em — Siêu phòng thủ' },
    { value: 'five_sisters:strong_attack', label: '5 chị em — Tấn công mạnh' }
  ];

  function populateBvBSelects() {
    for (const sel of [el.bot1Select, el.bot2Select]) {
      sel.innerHTML = '';
      for (const opt of BVB_OPTIONS) {
        const o = document.createElement('option');
        o.value = opt.value;
        o.textContent = opt.label;
        sel.appendChild(o);
      }
    }
    el.bot1Select.value = BVB_OPTIONS.some((o) => o.value === persist.bot1Choice) ? persist.bot1Choice : 'random';
    el.bot2Select.value = BVB_OPTIONS.some((o) => o.value === persist.bot2Choice) ? persist.bot2Choice : 'random';
  }

  function resolveBotChoice(choice) {
    let val = choice;
    if (val === 'random') {
      const pool = BVB_OPTIONS.slice(1);
      val = pool[Math.floor(Math.random() * pool.length)].value;
    }
    if (val.startsWith('five_sisters:')) {
      const strategy = val.split(':')[1] || 'balanced';
      const stMeta = FIVE_STRATEGIES.find((x) => x.id === strategy) || FIVE_STRATEGIES[0];
      return {
        id: FIVE_SISTERS_ID,
        name: '5 chị em Nakano',
        shortName: '5 chị em',
        difficulty: stMeta.label,
        strategy,
        isFive: true,
        colors: FIVE_SISTERS_OPPONENT.colors
      };
    }
    const s = SISTERS.find((x) => x.id === val) || SISTERS[0];
    return {
      id: s.id,
      name: s.name,
      shortName: s.name.replace('Nakano ', ''),
      difficulty: s.difficulty,
      aiStyle: s.aiStyle,
      isFive: false,
      colors: s.colors
    };
  }

  function pickMoveForSpec(spec, playerNum, winLength) {
    if (spec.isFive) {
      return pickFiveSistersMove(state.board, winLength, playerNum, Math.random, spec.strategy);
    }
    return pickBotMove(state.board, winLength, spec.aiStyle, playerNum);
  }

  function renderBotAvatar(container, spec) {
    if (spec.isFive) {
      renderFiveCollage(container);
    } else {
      renderPortrait(container, spec.id, 'neutral');
    }
  }

  function getSister(id) {
    const target = id || (isFiveMode() ? state.speakerId : state.sisterId);
    return SISTERS.find((s) => s.id === target) || SISTERS[0];
  }

  function randomSister() {
    return SISTERS[Math.floor(Math.random() * SISTERS.length)];
  }

  function getOpponentMeta() {
    return isFiveMode() ? FIVE_SISTERS_OPPONENT : getSister(state.sisterId);
  }

  function getMode() {
    return MODES.find((m) => m.id === state.modeId) || MODES[2];
  }

  function exprLabel(exprId) {
    const found = EXPRESSIONS.find((e) => e.id === exprId);
    return found ? `${found.label} (${found.jp})` : exprId;
  }

  function applyTheme(meta) {
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--accent', meta.colors.accent);
    rootStyle.setProperty('--accent-soft', meta.colors.accentSoft);
    rootStyle.setProperty('--accent-dark', meta.colors.accentDark);
    rootStyle.setProperty('--stone-bot', meta.colors.stone);
    const bgId = meta.id === FIVE_SISTERS_ID ? 'ichika' : meta.id;
    el.bgLayer.style.backgroundImage = `url("${getBackgroundUrl(bgId)}")`;
  }

  function renderFiveCollage(container) {
    container.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'five-collage';
    for (const s of SISTERS) {
      const cell = document.createElement('div');
      cell.className = 'five-collage-cell';
      renderPortrait(cell, s.id, 'neutral');
      grid.appendChild(cell);
    }
    const badge = document.createElement('div');
    badge.className = 'five-collage-label';
    badge.textContent = '×5';
    grid.appendChild(badge);
    container.appendChild(grid);
  }

  function clampAffection(val) {
    return Math.max(0, Math.min(100, val));
  }

  function bumpAffection(sisterId, delta) {
    const targetId = sisterId === FIVE_SISTERS_ID ? state.speakerId : sisterId;
    persist.affection[targetId] = clampAffection((persist.affection[targetId] ?? 20) + delta);
    savePersist();
    updateAffectionUI();
  }

  function averageAffection() {
    let sum = 0;
    for (const s of SISTERS) sum += persist.affection[s.id] ?? 20;
    return Math.round(sum / SISTERS.length);
  }

  function updateProfileUI() {
    const p = persist.playerProfile;
    const cm = persist.councilMemory;
    if (!p || !p.games) {
      el.learnedProfileText.textContent = 'Bot chưa học thói quen đánh của bạn';
      el.btnResetProfile.classList.add('hidden');
    } else {
      const style = p.atkRatio >= 0.58 ? 'thiên tấn công' : p.atkRatio <= 0.42 ? 'thiên phòng thủ' : 'cân bằng';
      const dir = p.diagBias >= 0.45 ? 'ưa đánh chéo' : 'ưa ngang/dọc';
      const zone = p.centerBias >= 0.55 ? 'đánh giữa' : 'đánh biên';
      el.learnedProfileText.textContent = `Đã học ${p.games} ván · ${style}, ${dir}, ${zone}`;
      el.btnResetProfile.classList.remove('hidden');
    }
    if (el.councilLessonText) {
      el.councilLessonText.textContent =
        cm && cm.losses > 0 && cm.lastLesson
          ? `Rút kinh nghiệm (${cm.losses} ván thua): ${cm.lastLesson}`
          : 'Kinh nghiệm 5 chị em: Đang học trực tiếp từng nước trong trận & tự phân tích sau mỗi ván thua.';
    }
  }

  function updateAffectionUI() {
    const val = isFiveMode() ? averageAffection() : (persist.affection[state.sisterId] ?? 20);
    el.affectionFill.style.width = `${val}%`;
    el.affectionBarWrap.setAttribute('aria-valuenow', String(val));
    el.affectionValue.textContent = `${val}/100`;
    el.gameAffection.textContent = String(val);
    const st = persist.stats[state.sisterId] || { win: 0, lose: 0, draw: 0 };
    el.scoreLine.textContent = `Thắng ${st.win} · Thua ${st.lose} · Hòa ${st.draw}`;
    updateProfileUI();
  }

  function spokenText(lineObj) {
    const lang = AUDIO.getLang();
    if (lang === 'en') return lineObj.en || lineObj.vi || lineObj.jp;
    if (lang === 'vi') return lineObj.vi || lineObj.en || lineObj.jp;
    return lineObj.jp || lineObj.vi;
  }

  function renderSpeech(primaryEl, subEl, lineObj) {
    const lang = AUDIO.getLang();
    primaryEl.textContent = spokenText(lineObj);
    if (lang === 'vi') {
      subEl.textContent = '';
      subEl.classList.add('hidden');
    } else {
      subEl.textContent = lineObj.vi || '';
      subEl.classList.remove('hidden');
    }
  }

  function playerChoiceText(ch) {
    const lang = AUDIO.getLang();
    if (lang === 'ja') return `${ch.jp} (${ch.label})`;
    if (lang === 'en') return `${ch.en} (${ch.label})`;
    return ch.label;
  }

  function updateLangButtons() {
    const current = AUDIO.getLang();
    el.voiceLangSwitch.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === current;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  function setMenuDialogue(sister, lineId, speak) {
    const line = sister.lines[lineId] || sister.lines.greet;
    state.lastMenuLineId = lineId;
    if (isFiveMode()) {
      renderFiveCollage(el.menuPortrait);
    } else {
      renderPortrait(el.menuPortrait, sister.id, line.expr);
    }
    el.menuPortrait.classList.remove('expr-pop');
    void el.menuPortrait.offsetWidth;
    el.menuPortrait.classList.add('expr-pop');
    renderSpeech(el.menuSpeechJp, el.menuSpeechVi, line);
    if (speak) AUDIO.playNow(sister.id, lineId);
  }

  function renderMenuSelectors() {
    el.sisterGrid.innerHTML = '';
    const entries = [...SISTERS, FIVE_SISTERS_OPPONENT];
    for (const s of entries) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sister-card${s.id === state.sisterId ? ' active' : ''}`;
      btn.style.setProperty('--card-accent', s.colors.accent);
      btn.style.setProperty('--card-soft', s.colors.accentSoft);
      btn.style.setProperty('--card-dark', s.colors.accentDark);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(s.id === state.sisterId));

      const av = document.createElement('div');
      av.className = 'mini-avatar';
      if (s.id === FIVE_SISTERS_ID) {
        renderFiveCollage(av);
      } else {
        renderPortrait(av, s.id, 'neutral');
      }

      const nameEl = document.createElement('strong');
      nameEl.textContent = s.id === FIVE_SISTERS_ID ? '5 chị em' : s.name.replace('Nakano ', '');

      const diffEl = document.createElement('span');
      diffEl.className = 'diff-label';
      diffEl.textContent = s.id === FIVE_SISTERS_ID ? 'Tinh ranh ×5' : s.difficulty;

      btn.append(av, nameEl, diffEl);
      btn.addEventListener('click', () => {
        state.sisterId = s.id;
        state.speakerId = s.id === FIVE_SISTERS_ID ? randomSister().id : s.id;
        state.touchCursor = 0;
        refreshMenu(true);
      });
      el.sisterGrid.appendChild(btn);
    }

    el.modeGrid.innerHTML = '';
    for (const m of MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mode-card${m.id === state.modeId ? ' active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(m.id === state.modeId));
      btn.innerHTML = `<strong>${m.label}</strong><span>${m.sub}</span>`;
      btn.addEventListener('click', () => {
        state.modeId = m.id;
        renderMenuSelectors();
      });
      el.modeGrid.appendChild(btn);
    }

    el.turnGrid.querySelectorAll('.chip').forEach((chip) => {
      const active = chip.dataset.turn === state.turnPref;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-checked', String(active));
    });
  }

  function getFiveStrategy() {
    return FIVE_STRATEGIES.find((st) => st.id === persist.fiveStrategy) || FIVE_STRATEGIES[0];
  }

  function renderFiveStrategySelector() {
    el.fiveStrategyWrap.classList.toggle('hidden', !isFiveMode());
    if (!isFiveMode()) return;
    el.fiveStrategyGrid.innerHTML = '';
    for (const st of FIVE_STRATEGIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip${st.id === persist.fiveStrategy ? ' active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(st.id === persist.fiveStrategy));
      btn.title = st.desc;
      btn.textContent = st.label;
      btn.addEventListener('click', () => {
        persist.fiveStrategy = st.id;
        savePersist();
        renderFiveStrategySelector();
        el.menuTagline.textContent = `${FIVE_SISTERS_OPPONENT.tagline} (${st.desc})`;
      });
      el.fiveStrategyGrid.appendChild(btn);
    }
  }

  function updatePlayModeUI() {
    const bvb = isBvBMode();
    el.playModeSwitch.querySelectorAll('.chip').forEach((chip) => {
      const active = chip.dataset.play === persist.playMode;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-checked', String(active));
    });
    el.humanConfigWrap.classList.toggle('hidden', bvb);
    el.bvbConfigWrap.classList.toggle('hidden', !bvb);
  }

  function refreshMenu(speak) {
    updatePlayModeUI();
    const meta = getOpponentMeta();
    applyTheme(meta);
    el.menuDiffBadge.textContent = isBvBMode() ? 'Bot vs Bot' : isFiveMode() ? getFiveStrategy().label : meta.difficulty;
    el.menuJpName.textContent = isBvBMode() ? '自動対局' : meta.jpName;
    el.menuSisterName.textContent = isBvBMode() ? 'Bot đấu Bot (Im lặng)' : meta.name;
    el.menuTagline.textContent = isBvBMode()
      ? 'Hai bot tự thi đấu tốc độ nhanh, không phát thoại — bạn chỉ việc xem hoặc zoom bàn cờ.'
      : isFiveMode()
        ? `${meta.tagline} (${getFiveStrategy().desc})`
        : meta.tagline;
    updateAffectionUI();
    renderMenuSelectors();
    renderFiveStrategySelector();
    if (isBvBMode()) {
      renderFiveCollage(el.menuPortrait);
      el.menuSpeechJp.textContent = 'Chọn 2 bot hoặc để Ngẫu nhiên rồi nhấn Bắt đầu ván đấu.';
      el.menuSpeechVi.textContent = '';
      el.menuSpeechVi.classList.add('hidden');
    } else {
      const speaker = isFiveMode() ? getSister(state.speakerId) : meta;
      setMenuDialogue(speaker, 'greet', Boolean(speak));
    }
  }

  function renderCouncilStrip(activeSpeakerId, thinking) {
    if (!isFiveMode()) {
      el.councilStrip.classList.add('hidden');
      return;
    }
    el.councilStrip.classList.remove('hidden');
    el.councilStrip.innerHTML = '';
    for (const s of SISTERS) {
      const card = document.createElement('div');
      card.className = 'council-card';
      card.style.setProperty('--sis-accent', s.colors.accent);
      card.style.setProperty('--sis-soft', s.colors.accentSoft);
      if (s.id === activeSpeakerId) card.classList.add('is-speaking');
      if (thinking) card.classList.add('is-thinking');
      const av = document.createElement('div');
      av.className = 'council-avatar';
      renderPortrait(av, s.id, thinking ? 'thinking' : s.id === activeSpeakerId ? 'tease' : 'neutral');
      const lbl = document.createElement('span');
      lbl.textContent = s.name.replace('Nakano ', '');
      card.append(av, lbl);
      el.councilStrip.appendChild(card);
    }
  }

  function showBotVisual(sister, lineObj, kindLabel) {
    state.speakerId = sister.id;
    renderPortrait(el.gameBotPortrait, sister.id, lineObj.expr);
    el.gameBotPortrait.classList.remove('expr-pop');
    void el.gameBotPortrait.offsetWidth;
    el.gameBotPortrait.classList.add('expr-pop');
    el.gameBotName.textContent = isFiveMode() ? `${sister.name} (5 chị em)` : sister.name;
    el.gameBotExprLabel.textContent = exprLabel(lineObj.expr);
    el.banterKind.textContent = kindLabel || 'Đối thoại';
    renderSpeech(el.gameSpeechJp, el.gameSpeechVi, lineObj);
    state.lastBotLineObj = lineObj;
    if (isFiveMode()) renderCouncilStrip(sister.id, false);
  }

  // Strictly queues speech so NO line interrupts or skips the currently speaking line.
  function queueBotSpeech(sister, lineId, lineObj, kindLabel, onVoiceEnd) {
    const epoch = state.matchEpoch;
    state.lastVoiceLineId = lineId;
    AUDIO.enqueueClip(sister.id, lineId, {
      onStart: () => {
        if (epoch !== state.matchEpoch || !state.inGame) return;
        showBotVisual(sister, lineObj, kindLabel);
      },
      onEnd: () => {
        if (epoch !== state.matchEpoch || !state.inGame) return;
        if (onVoiceEnd) onVoiceEnd();
      },
      mutedWaitMs: 1600
    });
  }

  function clearAllTimers() {
    if (state.botTimer) {
      clearTimeout(state.botTimer);
      state.botTimer = null;
    }
    if (state.sleepyTimer) {
      clearTimeout(state.sleepyTimer);
      state.sleepyTimer = null;
    }
    if (state.distractTimer) {
      clearTimeout(state.distractTimer);
      state.distractTimer = null;
    }
    if (state.rematchTimer) {
      clearTimeout(state.rematchTimer);
      state.rematchTimer = null;
    }
    for (const id of state.banterTimers) clearTimeout(id);
    state.banterTimers = [];
    state.banterActive = false;
    el.autoReplyBox.classList.add('hidden');
    el.playerCorner.classList.remove('speaking');
    el.sleepyBadge.classList.add('hidden');
  }

  function scheduleSleepyTimer(delayMs) {
    if (state.sleepyTimer) clearTimeout(state.sleepyTimer);
    if (state.gameOver || !state.inGame || state.activePlayer !== state.humanPlayer) return;
    const epoch = state.matchEpoch;
    state.sleepyTimer = setTimeout(() => {
      if (epoch !== state.matchEpoch || state.gameOver || !state.inGame) return;
      if (state.activePlayer !== state.humanPlayer || state.botBusy) return;
      const sister = isFiveMode() ? randomSister() : getSister(state.sisterId);
      const sleepyLine = sister.lines.sleepy;
      el.sleepyBadge.classList.remove('hidden');
      queueBotSpeech(sister, 'sleepy', sleepyLine, 'Chờ lâu quá');
      // Repeat sleepy cry if the player keeps idling.
      scheduleSleepyTimer(SLEEPY_REPEAT_MS);
    }, delayMs ?? SLEEPY_FIRST_MS);
  }

  function triggerBanter() {
    if (state.gameOver || !state.inGame || state.banterActive) return;
    const sister = isFiveMode() ? randomSister() : getSister(state.sisterId);
    const banter = sister.banters[state.banterIdx % sister.banters.length];
    state.banterIdx++;
    state.banterActive = true;
    const epoch = state.matchEpoch;

    el.autoReplyBox.classList.add('hidden');
    el.playerCorner.classList.remove('speaking');

    const choiceIdx = Math.floor(Math.random() * banter.choices.length);
    const ch = banter.choices[choiceIdx];
    const playerClipId = `${sister.id}_${banter.id}_c${choiceIdx + 1}`;

    // Strict FIFO chain: sister banter -> player reply -> sister reaction (zero skipping/overlap).
    queueBotSpeech(sister, banter.id, banter, banter.kind);

    AUDIO.enqueueClip('player', playerClipId, {
      onStart: () => {
        if (epoch !== state.matchEpoch || state.gameOver || !state.inGame) return;
        el.autoReplyAuthor.textContent = `${persist.playerName} (tự đáp lại)`;
        el.autoReplyText.textContent = playerChoiceText(ch);
        el.autoReplyBox.classList.remove('hidden');
        el.playerCorner.classList.add('speaking');
      },
      onEnd: () => {
        if (epoch !== state.matchEpoch || state.gameOver || !state.inGame) return;
        el.playerCorner.classList.remove('speaking');
      },
      mutedWaitMs: 1600
    });

    queueBotSpeech(
      sister,
      ch.reply.id,
      ch.reply,
      ch.delta >= 0 ? `Phản hồi (+${ch.delta} ♥)` : `Phản hồi (${ch.delta} ♥)`,
      () => {
        if (epoch !== state.matchEpoch || state.gameOver || !state.inGame) return;
        bumpAffection(sister.id, ch.delta);
        state.mood = MOOD_LABELS[ch.mood] || 'Bình tĩnh';
        el.gameMoodTag.textContent = state.mood;
        state.banterActive = false;
      }
    );
  }

  function triggerFiveDistractions() {
    if (!isFiveMode() || state.gameOver || !state.inGame) return;
    // Randomly pick 1 to 5 sisters to tease/cheer at the edges (never blocking board clicks).
    const count = 1 + Math.floor(Math.random() * SISTERS.length);
    const shuffled = [...SISTERS].sort(() => Math.random() - 0.5).slice(0, count);
    el.distractTray.classList.remove('hidden');
    el.distractTray.innerHTML = '';

    for (const sis of shuffled) {
      const lineId = Math.random() < 0.5 ? 'distract_1' : 'distract_2';
      const lineObj = sis.lines[lineId];
      const bubble = document.createElement('div');
      bubble.className = 'distract-bubble';
      bubble.style.setProperty('--sis-accent', sis.colors.accent);
      bubble.style.setProperty('--sis-dark', sis.colors.accentDark);
      bubble.innerHTML = `<strong>${sis.name.replace('Nakano ', '')}:</strong>${spokenText(lineObj)}`;
      el.distractTray.appendChild(bubble);
    }

    // Queue 1 teasing voice line cleanly (only if queue isn't already long so speech stays snappy).
    if (!AUDIO.isBusy()) {
      const lead = shuffled[0];
      const lid = Math.random() < 0.5 ? 'distract_1' : 'distract_2';
      queueBotSpeech(lead, lid, lead.lines[lid], 'Làm phiền');
    }
  }

  function stoneSvg(player) {
    const isHuman = player === state.humanPlayer;
    if (isHuman) {
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M16 16 Q32 31 48 48" stroke="#3E3530" stroke-width="6.5" stroke-linecap="round" fill="none"/>
        <path d="M48 16 Q31 33 16 48" stroke="#3E3530" stroke-width="6.5" stroke-linecap="round" fill="none"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="18" stroke="var(--stone-bot)" stroke-width="6.5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  function renderBoard() {
    const mode = getMode();
    el.board.classList.toggle('board-dense', mode.size >= 20);
    el.board.style.gridTemplateColumns = `repeat(${mode.size}, 1fr)`;
    el.board.style.gridTemplateRows = `repeat(${mode.size}, 1fr)`;
    el.board.innerHTML = '';

    for (let r = 0; r < mode.size; r++) {
      for (let c = 0; c < mode.size; c++) {
        const val = state.board[r][c];
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'cell';
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', `Hàng ${r + 1}, Cột ${c + 1}`);
        if (state.lastMove && state.lastMove[0] === r && state.lastMove[1] === c) {
          cell.classList.add('last-move');
        }
        if (state.winCells.has(`${r},${c}`)) {
          cell.classList.add('win-cell');
        }
        if (val !== 0) {
          cell.innerHTML = stoneSvg(val);
          cell.disabled = true;
        } else if (isBvBMode() || state.gameOver || state.botBusy || state.activePlayer !== state.humanPlayer) {
          cell.disabled = true;
        } else {
          cell.addEventListener('click', () => handleHumanMove(r, c));
        }
        el.board.appendChild(cell);
      }
    }
  }

  function isMasterMode() {
    return isFiveMode() || state.sisterId === 'ichika';
  }

  function refreshPrediction() {
    if (!isMasterMode() || state.gameOver || state.activePlayer !== state.humanPlayer || state.moveCount === 0) {
      state.predictedHumanMove = null;
      return;
    }
    const activeProfile = isFiveMode() ? buildLiveProfile(persist.playerProfile, state.humanMovesRecord) : persist.playerProfile;
    state.predictedHumanMove = predictPlayerMove(state.board, getMode().winLength, state.humanPlayer, activeProfile);
  }

  function updateTurnIndicator() {
    if (state.gameOver) return;
    if (isBvBMode()) {
      const activeSpec = state.activePlayer === 1 ? state.bvbBot1 : state.bvbBot2;
      el.turnIndicator.textContent = `Lượt ${activeSpec.shortName} (${state.activePlayer === 1 ? 'X' : 'O'}) · Nước ${state.moveCount + 1}`;
      return;
    }
    if (state.activePlayer === state.humanPlayer) {
      el.turnIndicator.textContent =
        state.predictHits > 0 && isMasterMode()
          ? `Lượt của ${persist.playerName} · Đã đoán trúng ${state.predictHits} lần`
          : `Lượt của ${persist.playerName}`;
    } else if (isFiveMode()) {
      el.turnIndicator.textContent = '5 chị em đang suy nghĩ…';
    } else if (state.sisterId === 'ichika') {
      el.turnIndicator.textContent = 'Ichika đang suy nghĩ…';
    } else {
      el.turnIndicator.textContent = `${getSister(state.sisterId).name.replace('Nakano ', '')} đang suy nghĩ…`;
    }
  }

  function applyBoardTransform() {
    const w = el.boardViewport.clientWidth || 1;
    const h = el.boardViewport.clientHeight || 1;
    const minX = w * (1 - state.zoom);
    const minY = h * (1 - state.zoom);
    state.panX = Math.max(minX, Math.min(0, state.panX));
    state.panY = Math.max(minY, Math.min(0, state.panY));
    el.board.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    const zoomed = state.zoom > 1.001;
    el.boardViewport.classList.toggle('is-zoomed', zoomed);
    el.btnZoomReset.classList.toggle('hidden', !zoomed);
    el.btnZoomReset.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function resetZoom() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    applyBoardTransform();
  }

  function finishGame(result) {
    state.gameOver = true;
    state.botBusy = false;
    state.winCells = new Set(result.cells.map(([r, c]) => `${r},${c}`));
    clearAllTimers();

    if (isBvBMode()) {
      const b1 = state.bvbBot1;
      const b2 = state.bvbBot2;
      if (result.winner === 1) {
        state.bvbScore.p1++;
        el.turnIndicator.textContent = `${b1.shortName} (X) thắng sau ${state.moveCount} nước!`;
        el.gameSpeechJp.textContent = `${b1.name} (${b1.difficulty}) chiến thắng!`;
      } else if (result.winner === 2) {
        state.bvbScore.p2++;
        el.turnIndicator.textContent = `${b2.shortName} (O) thắng sau ${state.moveCount} nước!`;
        el.gameSpeechJp.textContent = `${b2.name} (${b2.difficulty}) chiến thắng!`;
      } else {
        state.bvbScore.draw++;
        el.turnIndicator.textContent = `Hòa nhau sau ${state.moveCount} nước!`;
        el.gameSpeechJp.textContent = 'Ván đấu kết thúc hòa.';
      }
      el.scoreLine.textContent = `X ${state.bvbScore.p1} · O ${state.bvbScore.p2} · Hòa ${state.bvbScore.draw}`;
      el.gameSpeechVi.textContent = 'Tự bắt đầu ván mới…';
      el.gameSpeechVi.classList.remove('hidden');
      renderBoard();
      const epoch = state.matchEpoch;
      state.rematchTimer = setTimeout(() => {
        if (epoch !== state.matchEpoch || !state.inGame || !state.gameOver) return;
        startMatch();
      }, 1600);
      return;
    }

    const sister = isFiveMode() ? randomSister() : getSister(state.sisterId);
    const st = persist.stats[state.sisterId] || (persist.stats[state.sisterId] = { win: 0, lose: 0, draw: 0 });
    const epoch = state.matchEpoch;

    // Render the final winning/losing/drawing stone & highlight immediately before audio/storage/learning.
    let endLineId = 'draw';
    let label = 'Hòa (+3 ♥)';
    if (result.winner === state.humanPlayer) {
      st.win++;
      el.turnIndicator.textContent = `${persist.playerName} đã thắng!`;
      endLineId = 'lose';
      label = 'Bạn thắng (+5 ♥)';
    } else if (result.winner === state.botPlayer) {
      st.lose++;
      el.turnIndicator.textContent = isFiveMode() ? '5 chị em đã thắng!' : `${sister.name} đã thắng!`;
      endLineId = 'win';
      label = 'Bot thắng (+2 ♥)';
    } else {
      st.draw++;
      el.turnIndicator.textContent = 'Hòa nhau!';
    }
    renderBoard();

    try {
      if (result.winner === state.humanPlayer) {
        bumpAffection(sister.id, 5);
        AUDIO.playChime('win');
      } else if (result.winner === state.botPlayer) {
        bumpAffection(sister.id, 2);
        AUDIO.playChime('lose');
      } else {
        bumpAffection(sister.id, 3);
        AUDIO.playChime('banter');
      }
      if (state.humanMovesRecord.length > 0) {
        persist.playerProfile = learnFromMatch(persist.playerProfile, state.humanMovesRecord, getMode().size, getMode().winLength);
      }
      if (isFiveMode() && result.winner === state.humanPlayer && state.matchHistory.length > 0) {
        persist.councilMemory = diagnoseAndLearnLoss(
          persist.councilMemory,
          state.matchHistory,
          result.cells,
          getMode().size,
          getMode().winLength
        );
        label = 'Rút kinh nghiệm (+5 ♥)';
      }
      savePersist();
      updateAffectionUI();
    } catch (err) {
      console.error('finishGame side-effect error:', err);
    }

    // Wait for any active line to finish completely, then play the ending line,
    // and immediately auto-rematch (0s wait!) the instant the ending line finishes.
    AUDIO.enqueueClip(sister.id, endLineId, {
      gapMs: 0,
      mutedWaitMs: 1800,
      onStart: () => {
        if (epoch !== state.matchEpoch || !state.inGame) return;
        showBotVisual(sister, sister.lines[endLineId], label);
      },
      onEnd: () => {
        if (epoch !== state.matchEpoch || !state.inGame || !state.gameOver) return;
        startMatch();
      }
    });
  }

  function handleHumanMove(r, c) {
    if (state.suppressClick) {
      state.suppressClick = false;
      return;
    }
    if (state.gameOver || state.botBusy || state.activePlayer !== state.humanPlayer) return;
    if (state.board[r][c] !== 0) return;

    if (state.sleepyTimer) {
      clearTimeout(state.sleepyTimer);
      state.sleepyTimer = null;
    }
    el.sleepyBadge.classList.add('hidden');

    const mode = getMode();
    // Check if Ichika or the 5-sister council accurately predicted this exact move before you placed it!
    const wasPredicted =
      isMasterMode() &&
      state.predictedHumanMove &&
      state.predictedHumanMove[0] === r &&
      state.predictedHumanMove[1] === c;
    state.predictedHumanMove = null;
    if (wasPredicted) {
      state.predictHits++;
      const sis = isFiveMode() ? getSister(state.speakerId) : getSister('ichika');
      renderPortrait(el.gameBotPortrait, sis.id, 'smug');
      el.gameBotExprLabel.textContent = 'Đoán trúng nước đi! (見破り)';
    }

    // Record this human move snapshot safely so analytics never block placing a stone.
    try {
      const refMove = state.lastMove || [Math.floor(mode.size / 2), Math.floor(mode.size / 2)];
      const hSnap = analyzeHumanMove(state.board, mode.winLength, state.humanPlayer, r, c, state.humanMovesRecord.length, refMove);
      state.humanMovesRecord.push(hSnap);
      state.matchHistory.push({
        player: state.humanPlayer,
        r,
        c,
        moveIndex: state.matchHistory.length,
        isJump: hSnap.isJump,
        activeDirs: hSnap.activeDirs
      });
    } catch (err) {
      console.error('human move snapshot error:', err);
    }

    state.board[r][c] = state.humanPlayer;
    state.lastMove = [r, c];
    state.moveCount++;
    AUDIO.playStone(true);

    const res = checkWin(state.board, mode.winLength);
    if (res) {
      finishGame(res);
      return;
    }

    state.activePlayer = state.botPlayer;
    renderBoard();
    updateTurnIndicator();
    scheduleBotMove();
  }

  function scheduleBotMove() {
    if (state.botTimer) clearTimeout(state.botTimer);
    state.botBusy = true;
    const mode = getMode();
    const epoch = state.matchEpoch;

    if (isFiveMode()) renderCouncilStrip(null, true);

    const baseDelay = isFiveMode() ? 580 : state.mood === 'Hào hứng' ? 380 : state.mood === 'Tập trung' ? 560 : 480;
    state.botTimer = setTimeout(() => {
      if (epoch !== state.matchEpoch || state.gameOver || !state.inGame) return;
      let move = null;
      try {
        move = isFiveMode()
          ? pickFiveSistersMove(
              state.board,
              mode.winLength,
              state.botPlayer,
              Math.random,
              persist.fiveStrategy,
              persist.playerProfile,
              persist.councilMemory,
              state.humanMovesRecord
            )
          : pickBotMove(state.board, mode.winLength, getSister(state.sisterId).aiStyle, state.botPlayer, Math.random, persist.playerProfile);
      } catch (err) {
        console.error('bot AI error:', err);
      } finally {
        state.botBusy = false;
      }
      if (!move || state.board[move[0]][move[1]] !== 0) {
        outer: for (let rr = 0; rr < mode.size; rr++) {
          for (let cc = 0; cc < mode.size; cc++) {
            if (state.board[rr][cc] === 0) { move = [rr, cc]; break outer; }
          }
        }
      }
      if (!move) {
        finishGame({ winner: 0, cells: [] });
        return;
      }
      const [r, c] = move;
      state.matchHistory.push({ player: state.botPlayer, r, c, moveIndex: state.matchHistory.length });
      state.board[r][c] = state.botPlayer;
      state.lastMove = [r, c];
      state.moveCount++;
      AUDIO.playStone(false);

      if (isFiveMode()) renderCouncilStrip(state.speakerId, false);

      const res = checkWin(state.board, mode.winLength);
      if (res) {
        finishGame(res);
        return;
      }

      state.activePlayer = state.humanPlayer;
      refreshPrediction();
      renderBoard();
      updateTurnIndicator();
      scheduleSleepyTimer(SLEEPY_FIRST_MS);

      if (isFiveMode() && Math.random() < 0.72) {
        triggerFiveDistractions();
      }

      if (state.moveCount >= state.nextBanterMove && !state.banterActive) {
        state.nextBanterMove = state.moveCount + (mode.size <= 3 ? 2 : 4);
        triggerBanter();
      }
    }, baseDelay);
  }

  function scheduleBvBMove() {
    if (state.botTimer) clearTimeout(state.botTimer);
    state.botBusy = true;
    const mode = getMode();
    const epoch = state.matchEpoch;
    state.botTimer = setTimeout(() => {
      if (epoch !== state.matchEpoch || state.gameOver || !state.inGame || !isBvBMode()) return;
      const spec = state.activePlayer === 1 ? state.bvbBot1 : state.bvbBot2;
      let move = null;
      try {
        move = pickMoveForSpec(spec, state.activePlayer, mode.winLength);
      } catch (err) {
        console.error('bvb AI error:', err);
      } finally {
        state.botBusy = false;
      }
      if (!move || state.board[move[0]][move[1]] !== 0) {
        outer: for (let rr = 0; rr < mode.size; rr++) {
          for (let cc = 0; cc < mode.size; cc++) {
            if (state.board[rr][cc] === 0) { move = [rr, cc]; break outer; }
          }
        }
      }
      if (!move) {
        finishGame({ winner: 0, cells: [] });
        return;
      }
      const [r, c] = move;
      state.board[r][c] = state.activePlayer;
      state.lastMove = [r, c];
      state.moveCount++;
      AUDIO.playStone(state.activePlayer === 1);

      const res = checkWin(state.board, mode.winLength);
      if (res) {
        finishGame(res);
        return;
      }

      state.activePlayer = state.activePlayer === 1 ? 2 : 1;
      renderBoard();
      updateTurnIndicator();
      scheduleBvBMove();
    }, 220);
  }

  function startMatch() {
    AUDIO.clearQueue();
    clearAllTimers();
    state.matchEpoch++;
    state.inGame = true;

    const mode = getMode();
    state.board = createBoard(mode.size);
    state.humanPlayer = 1;
    state.botPlayer = 2;
    const goFirst =
      state.turnPref === 'player' ? true : state.turnPref === 'bot' ? false : Math.random() < 0.5;
    state.activePlayer = goFirst ? 1 : 2;
    state.gameOver = false;
    state.botBusy = false;
    state.moveCount = 0;
    state.lastMove = null;
    state.predictedHumanMove = null;
    state.predictHits = 0;
    state.humanMovesRecord = [];
    state.matchHistory = [];
    state.winCells = new Set();
    state.nextBanterMove = mode.size <= 3 ? 2 : 4;
    state.mood = 'Bình tĩnh';
    resetZoom();

    el.modeBadge.textContent = `${mode.label} · ${mode.size}×${mode.size}`;
    el.menuScreen.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');

    if (isBvBMode()) {
      // Silent Bot vs Bot match: resolve chosen or random bots, zero voices/banter.
      const b1 = resolveBotChoice(persist.bot1Choice);
      const b2 = resolveBotChoice(persist.bot2Choice);
      state.bvbBot1 = b1;
      state.bvbBot2 = b2;
      applyTheme(b2);
      el.councilStrip.classList.add('hidden');
      el.distractTray.classList.add('hidden');
      el.distractTray.innerHTML = '';

      renderBotAvatar(el.gamePlayerPortrait, b1);
      el.gamePlayerName.textContent = `${b1.name}`;
      el.playerSymbolText.textContent = `X · ${b1.difficulty}`;
      el.scoreLine.textContent = `X ${state.bvbScore.p1} · O ${state.bvbScore.p2} · Hòa ${state.bvbScore.draw}`;

      renderBotAvatar(el.gameBotPortrait, b2);
      el.gameBotName.textContent = b2.name;
      el.gameBotDiff.textContent = b2.difficulty;
      el.gameBotExprLabel.textContent = 'Quân O';
      el.gameAffection.textContent = '—';
      el.gameMoodTag.textContent = 'Im lặng';

      el.banterKind.textContent = 'Bot đấu Bot';
      el.btnReplayVoice.classList.add('hidden');
      el.gameSpeechJp.textContent = `${b1.shortName} (X) vs ${b2.shortName} (O)`;
      el.gameSpeechVi.textContent = 'Hai bot đang thi đấu im lặng (không phát thoại).';
      el.gameSpeechVi.classList.remove('hidden');

      renderBoard();
      updateTurnIndicator();
      scheduleBvBMove();
      return;
    }

    const name = el.playerNameInput.value.trim() || 'Fuutarou';
    persist.playerName = name;
    savePersist();

    const meta = getOpponentMeta();
    applyTheme(meta);

    el.gameBotDiff.textContent = isFiveMode() ? getFiveStrategy().label : meta.difficulty;
    el.btnReplayVoice.classList.remove('hidden');
    el.gameMoodTag.textContent = state.mood;
    el.gamePlayerName.textContent = name;
    el.playerSymbolText.textContent = 'X';
    el.distractTray.innerHTML = '';
    el.distractTray.classList.toggle('hidden', !isFiveMode());
    renderPlayer(el.gamePlayerPortrait);
    updateAffectionUI();

    const startSister = isFiveMode() ? randomSister() : getSister(state.sisterId);
    renderCouncilStrip(startSister.id, false);
    showBotVisual(startSister, startSister.lines.start, isFiveMode() ? '5 chị em bắt đầu' : 'Bắt đầu');
    queueBotSpeech(startSister, 'start', startSister.lines.start, isFiveMode() ? '5 chị em bắt đầu' : 'Bắt đầu');

    renderBoard();
    updateTurnIndicator();

    if (state.activePlayer === state.botPlayer) {
      scheduleBotMove();
    } else {
      scheduleSleepyTimer(SLEEPY_FIRST_MS);
    }
  }

  function backToMenu() {
    state.inGame = false;
    state.matchEpoch++;
    AUDIO.clearQueue();
    clearAllTimers();
    el.gameScreen.classList.add('hidden');
    el.menuScreen.classList.remove('hidden');
    refreshMenu(false);
  }

  function renderGallery() {
    el.galleryTabs.innerHTML = '';
    for (const s of SISTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip${s.id === state.gallerySisterId ? ' active' : ''}`;
      btn.textContent = `${s.name.replace('Nakano ', '')} (${s.difficulty})`;
      btn.addEventListener('click', () => {
        state.gallerySisterId = s.id;
        renderGallery();
      });
      el.galleryTabs.appendChild(btn);
    }

    const sister = getSister(state.gallerySisterId);
    el.galleryGrid.innerHTML = '';
    for (const expr of EXPRESSIONS) {
      const item = document.createElement('div');
      item.className = 'gallery-item';
      const thumb = document.createElement('div');
      thumb.className = 'gallery-thumb';
      renderPortrait(thumb, sister.id, expr.id);
      const title = document.createElement('strong');
      title.textContent = expr.label;
      const sub = document.createElement('span');
      sub.textContent = `${expr.jp} · ${expr.id}.png`;
      item.append(thumb, title, sub);
      el.galleryGrid.appendChild(item);
    }
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    el.galleryDialog.addEventListener('click', (event) => {
      if (event.target !== el.galleryDialog) return;
      const rect = el.galleryDialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) el.galleryDialog.close();
    });
  }

  // Event wiring
  el.playerNameInput.value = persist.playerName;

  el.turnGrid.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.turnPref = chip.dataset.turn;
      renderMenuSelectors();
    });
  });

  el.btnTouchSister.addEventListener('click', () => {
    if (isBvBMode()) return;
    const sister = isFiveMode() ? randomSister() : getSister(state.sisterId);
    state.touchCursor = (state.touchCursor % 3) + 1;
    bumpAffection(sister.id, 1);
    setMenuDialogue(sister, `touch_${state.touchCursor}`, true);
    AUDIO.playChime('banter');
  });

  el.btnStartGame.addEventListener('click', startMatch);
  el.btnRematch.addEventListener('click', startMatch);
  el.btnBackMenu.addEventListener('click', backToMenu);
  el.btnZoomReset.addEventListener('click', resetZoom);

  // Mouse-wheel zoom, two-finger pinch zoom & drag-to-pan confined strictly inside .board-viewport.
  const activePointers = new Map();
  let dragStart = null;
  let pinchStart = null;

  function applyZoomAt(nextZoom, cx, cy) {
    const clamped = Math.max(1, Math.min(3.5, nextZoom));
    if (clamped === state.zoom) return;
    const ratio = clamped / state.zoom;
    state.panX = cx - (cx - state.panX) * ratio;
    state.panY = cy - (cy - state.panY) * ratio;
    state.zoom = clamped;
    if (state.zoom <= 1.001) {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
    }
    applyBoardTransform();
  }

  el.boardViewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = el.boardViewport.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    applyZoomAt(state.zoom * factor, e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });

  el.boardViewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      const [a, b] = Array.from(activePointers.values());
      const rect = el.boardViewport.getBoundingClientRect();
      pinchStart = {
        dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
        zoom: state.zoom,
        cx: (a.x + b.x) / 2 - rect.left,
        cy: (a.y + b.y) / 2 - rect.top
      };
      dragStart = null;
      state.suppressClick = true;
    } else if (activePointers.size === 1 && state.zoom > 1.001) {
      dragStart = { x: e.clientX, y: e.clientY, panX: state.panX, panY: state.panY, moved: false };
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2 && pinchStart) {
      const [a, b] = Array.from(activePointers.values());
      const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      applyZoomAt(pinchStart.zoom * (dist / pinchStart.dist), pinchStart.cx, pinchStart.cy);
      return;
    }
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (!dragStart.moved && Math.hypot(dx, dy) > 5) {
      dragStart.moved = true;
      el.boardViewport.classList.add('is-dragging');
    }
    if (dragStart.moved) {
      state.panX = dragStart.panX + dx;
      state.panY = dragStart.panY + dy;
      applyBoardTransform();
    }
  });

  function endPointer(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchStart = null;
    if (dragStart && activePointers.size === 0) {
      if (dragStart.moved) {
        state.suppressClick = true;
        setTimeout(() => { state.suppressClick = false; }, 0);
      }
      dragStart = null;
      el.boardViewport.classList.remove('is-dragging');
    } else if (activePointers.size === 0 && state.suppressClick) {
      setTimeout(() => { state.suppressClick = false; }, 0);
    }
  }

  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  window.addEventListener('resize', () => {
    if (state.zoom > 1.001) applyBoardTransform();
  });

  el.playModeSwitch.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      persist.playMode = chip.dataset.play === 'bvb' ? 'bvb' : 'human';
      state.bvbScore = { p1: 0, p2: 0, draw: 0 };
      savePersist();
      refreshMenu(false);
    });
  });

  el.bot1Select.addEventListener('change', () => {
    persist.bot1Choice = el.bot1Select.value;
    state.bvbScore = { p1: 0, p2: 0, draw: 0 };
    savePersist();
  });

  el.bot2Select.addEventListener('change', () => {
    persist.bot2Choice = el.bot2Select.value;
    state.bvbScore = { p1: 0, p2: 0, draw: 0 };
    savePersist();
  });

  el.btnResetProfile.addEventListener('click', () => {
    persist.playerProfile = defaultPlayerProfile();
    persist.councilMemory = defaultCouncilMemory();
    savePersist();
    updateProfileUI();
  });

  el.btnReplayVoice.addEventListener('click', () => {
    if (isBvBMode()) return;
    if (state.lastVoiceLineId) {
      AUDIO.playNow(isFiveMode() ? state.speakerId : state.sisterId, state.lastVoiceLineId);
    }
  });

  el.btnMute.addEventListener('click', () => {
    const next = !AUDIO.isMuted();
    AUDIO.setMuted(next);
    el.btnMute.setAttribute('aria-pressed', String(next));
    el.btnMute.textContent = next ? '🔇 Đã tắt' : '🔊 Âm thanh';
  });

  el.voiceLangSwitch.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.lang;
      AUDIO.setLang(next);
      persist.voiceLang = next;
      savePersist();
      updateLangButtons();
      if (isBvBMode()) return;
      if (!el.menuScreen.classList.contains('hidden')) {
        setMenuDialogue(getSister(state.speakerId), state.lastMenuLineId || 'greet', true);
      } else if (state.lastBotLineObj) {
        renderSpeech(el.gameSpeechJp, el.gameSpeechVi, state.lastBotLineObj);
        if (state.lastVoiceLineId) {
          AUDIO.playNow(isFiveMode() ? state.speakerId : state.sisterId, state.lastVoiceLineId);
        }
      }
    });
  });

  el.btnGallery.addEventListener('click', () => {
    state.gallerySisterId = isFiveMode() ? SISTERS[0].id : state.sisterId;
    renderGallery();
    el.galleryDialog.showModal();
  });

  // Official Spotify Embed dock (playlist/album/track picker, seek bar, play/pause)
  function toSpotifyEmbedUrl(raw) {
    const s = String(raw || '').trim();
    const uriMatch = s.match(/^spotify:(playlist|album|track|episode|show):([A-Za-z0-9]+)$/);
    if (uriMatch) return `https://open.spotify.com/embed/${uriMatch[1]}/${uriMatch[2]}?utm_source=generator`;
    try {
      const u = new URL(s);
      if (u.hostname !== 'open.spotify.com') return null;
      const m = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(playlist|album|track|episode|show)\/([A-Za-z0-9]+)/);
      if (!m) return null;
      return `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator`;
    } catch (_) {
      return null;
    }
  }

  function setMusicOpen(open) {
    el.musicDock.classList.toggle('is-collapsed', !open);
    el.btnMusic.setAttribute('aria-pressed', String(open));
  }

  function loadSpotifyUrl(raw, save) {
    const embed = toSpotifyEmbedUrl(raw);
    if (!embed) {
      el.musicError.textContent = 'Link Spotify không hợp lệ. Dùng link dạng https://open.spotify.com/playlist/...';
      el.musicError.classList.remove('hidden');
      return false;
    }
    el.musicError.classList.add('hidden');
    if (el.spotifyFrame.getAttribute('src') !== embed) {
      el.spotifyFrame.setAttribute('src', embed);
    }
    el.spotifyUrlInput.value = raw;
    if (save) {
      persist.spotifyUrl = raw.trim();
      savePersist();
    }
    return true;
  }

  el.btnMusic.addEventListener('click', () => {
    setMusicOpen(el.musicDock.classList.contains('is-collapsed'));
  });
  el.btnMusicClose.addEventListener('click', () => setMusicOpen(false));
  el.btnSpotifyLoad.addEventListener('click', () => loadSpotifyUrl(el.spotifyUrlInput.value, true));
  el.spotifyUrlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadSpotifyUrl(el.spotifyUrlInput.value, true);
  });
  el.btnMusicDefault.addEventListener('click', () => loadSpotifyUrl(DEFAULT_SPOTIFY_URL, true));

  // Initialize
  loadSpotifyUrl(persist.spotifyUrl || DEFAULT_SPOTIFY_URL, false);
  populateBvBSelects();
  AUDIO.setLang(persist.voiceLang);
  updateLangButtons();
  refreshMenu(false);
})();
