/* Main UI controller for Nakano Caro */
(function () {
  const { EXPRESSIONS, MODES, SISTERS } = window.NAKANO_DATA;
  const { createBoard, checkWin, pickBotMove } = window.NAKANO_AI;
  const { getBackgroundUrl, renderPortrait, renderPlayer } = window.NAKANO_ART;
  const AUDIO = window.NAKANO_AUDIO;

  const STORAGE_KEY = 'nakano_caro_state_v1';

  const defaultPersist = () => {
    const affection = {};
    const stats = {};
    for (const s of SISTERS) {
      affection[s.id] = 20;
      stats[s.id] = { win: 0, lose: 0, draw: 0 };
    }
    return { playerName: 'Fuutarou', voiceLang: 'ja', affection, stats };
  };

  function loadPersist() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultPersist();
      const parsed = JSON.parse(raw);
      const base = defaultPersist();
      const validLang = parsed.voiceLang === 'en' || parsed.voiceLang === 'vi' ? parsed.voiceLang : 'ja';
      return {
        playerName: typeof parsed.playerName === 'string' && parsed.playerName.trim() ? parsed.playerName.trim() : base.playerName,
        voiceLang: validLang,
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
    modeId: MODES[2].id, // Default 5 in a row on 20x20
    turnPref: 'player',
    touchCursor: 0,
    board: [],
    humanPlayer: 1,
    botPlayer: 2,
    activePlayer: 1,
    gameOver: false,
    botBusy: false,
    moveCount: 0,
    lastMove: null,
    winCells: new Set(),
    banterIdx: 0,
    banterActive: false,
    nextBanterMove: 4,
    lastVoiceLineId: null,
    mood: 'Bình tĩnh',
    gallerySisterId: SISTERS[0].id,
    botTimer: null,
    banterTimers: [],
    banterSeq: 0,
    lastMenuLineId: 'greet',
    lastBotLineObj: null,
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
    btnMute: document.getElementById('btnMute'),
    voiceLangSwitch: document.getElementById('voiceLangSwitch'),
    sisterGrid: document.getElementById('sisterGrid'),
    modeGrid: document.getElementById('modeGrid'),
    turnGrid: document.getElementById('turnGrid'),
    playerNameInput: document.getElementById('playerNameInput'),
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
    gameBotName: document.getElementById('gameBotName'),
    gameBotDiff: document.getElementById('gameBotDiff'),
    gameBotExprLabel: document.getElementById('gameBotExprLabel'),
    gameAffection: document.getElementById('gameAffection'),
    gameMoodTag: document.getElementById('gameMoodTag'),
    gamePlayerPortrait: document.getElementById('gamePlayerPortrait'),
    gamePlayerName: document.getElementById('gamePlayerName'),
    playerSymbolText: document.getElementById('playerSymbolText'),
    scoreLine: document.getElementById('scoreLine'),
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

  function getSister(id) {
    return SISTERS.find((s) => s.id === (id || state.sisterId)) || SISTERS[0];
  }

  function getMode() {
    return MODES.find((m) => m.id === state.modeId) || MODES[2];
  }

  function exprLabel(exprId) {
    const found = EXPRESSIONS.find((e) => e.id === exprId);
    return found ? `${found.label} (${found.jp})` : exprId;
  }

  function applyTheme(sister) {
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--accent', sister.colors.accent);
    rootStyle.setProperty('--accent-soft', sister.colors.accentSoft);
    rootStyle.setProperty('--accent-dark', sister.colors.accentDark);
    rootStyle.setProperty('--stone-bot', sister.colors.stone);
    el.bgLayer.style.backgroundImage = `url("${getBackgroundUrl(sister.id)}")`;
  }

  function clampAffection(val) {
    return Math.max(0, Math.min(100, val));
  }

  function bumpAffection(sisterId, delta) {
    persist.affection[sisterId] = clampAffection((persist.affection[sisterId] ?? 20) + delta);
    savePersist();
    updateAffectionUI();
  }

  function updateAffectionUI() {
    const sister = getSister();
    const val = persist.affection[sister.id] ?? 20;
    el.affectionFill.style.width = `${val}%`;
    el.affectionBarWrap.setAttribute('aria-valuenow', String(val));
    el.affectionValue.textContent = `${val}/100`;
    el.gameAffection.textContent = String(val);
    const st = persist.stats[sister.id] || { win: 0, lose: 0, draw: 0 };
    el.scoreLine.textContent = `Thắng ${st.win} · Thua ${st.lose} · Hòa ${st.draw}`;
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
    renderPortrait(el.menuPortrait, sister.id, line.expr);
    el.menuPortrait.classList.remove('expr-pop');
    void el.menuPortrait.offsetWidth;
    el.menuPortrait.classList.add('expr-pop');
    renderSpeech(el.menuSpeechJp, el.menuSpeechVi, line);
    if (speak) AUDIO.playVoice(sister.id, lineId);
  }

  function renderMenuSelectors() {
    // Sisters
    el.sisterGrid.innerHTML = '';
    for (const s of SISTERS) {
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
      renderPortrait(av, s.id, 'neutral');

      const nameEl = document.createElement('strong');
      nameEl.textContent = s.name.replace('Nakano ', '');

      const diffEl = document.createElement('span');
      diffEl.className = 'diff-label';
      diffEl.textContent = s.difficulty;

      btn.append(av, nameEl, diffEl);
      btn.addEventListener('click', () => {
        state.sisterId = s.id;
        state.touchCursor = 0;
        refreshMenu(true);
      });
      el.sisterGrid.appendChild(btn);
    }

    // Modes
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

    // Turn preference
    el.turnGrid.querySelectorAll('.chip').forEach((chip) => {
      const active = chip.dataset.turn === state.turnPref;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-checked', String(active));
    });
  }

  function refreshMenu(speak) {
    const sister = getSister();
    applyTheme(sister);
    el.menuDiffBadge.textContent = sister.difficulty;
    el.menuJpName.textContent = sister.jpName;
    el.menuSisterName.textContent = sister.name;
    el.menuTagline.textContent = sister.tagline;
    updateAffectionUI();
    renderMenuSelectors();
    setMenuDialogue(sister, 'greet', Boolean(speak));
  }

  function setBotSpeech(sister, lineId, lineObj, kindLabel, onVoiceDone) {
    renderPortrait(el.gameBotPortrait, sister.id, lineObj.expr);
    el.gameBotPortrait.classList.remove('expr-pop');
    void el.gameBotPortrait.offsetWidth;
    el.gameBotPortrait.classList.add('expr-pop');
    el.gameBotExprLabel.textContent = exprLabel(lineObj.expr);
    el.banterKind.textContent = kindLabel || 'Đối thoại';
    renderSpeech(el.gameSpeechJp, el.gameSpeechVi, lineObj);
    state.lastVoiceLineId = lineId;
    state.lastBotLineObj = lineObj;
    AUDIO.playVoice(sister.id, lineId, onVoiceDone);
  }

  function clearBanterTimers() {
    state.banterSeq++;
    for (const id of state.banterTimers) clearTimeout(id);
    state.banterTimers = [];
    state.banterActive = false;
    el.autoReplyBox.classList.add('hidden');
    el.playerCorner.classList.remove('speaking');
  }

  function triggerBanter() {
    if (state.gameOver || state.banterActive) return;
    const sister = getSister();
    const banter = sister.banters[state.banterIdx % sister.banters.length];
    state.banterIdx++;
    state.banterActive = true;
    const seq = ++state.banterSeq;
    el.autoReplyBox.classList.add('hidden');
    el.playerCorner.classList.remove('speaking');
    AUDIO.playChime('banter');

    const choiceIdx = Math.floor(Math.random() * banter.choices.length);
    const ch = banter.choices[choiceIdx];
    const playerClipId = `${sister.id}_${banter.id}_c${choiceIdx + 1}`;

    const runSisterReaction = () => {
      if (state.gameOver || seq !== state.banterSeq) return;
      el.playerCorner.classList.remove('speaking');
      bumpAffection(sister.id, ch.delta);
      state.mood = MOOD_LABELS[ch.mood] || 'Bình tĩnh';
      el.gameMoodTag.textContent = state.mood;
      setBotSpeech(
        sister,
        ch.reply.id,
        ch.reply,
        ch.delta >= 0 ? `Phản hồi (+${ch.delta} ♥)` : `Phản hồi (${ch.delta} ♥)`
      );
      state.banterActive = false;
    };

    const runPlayerReply = () => {
      if (state.gameOver || seq !== state.banterSeq) return;
      el.autoReplyAuthor.textContent = `${persist.playerName} (tự đáp lại)`;
      el.autoReplyText.textContent = playerChoiceText(ch);
      el.autoReplyBox.classList.remove('hidden');
      el.playerCorner.classList.add('speaking');

      const delayAfterPlayer = AUDIO.isMuted() ? 2200 : 420;
      AUDIO.playPlayerVoice(playerClipId, () => {
        if (state.gameOver || seq !== state.banterSeq) return;
        const t = setTimeout(runSisterReaction, delayAfterPlayer);
        state.banterTimers.push(t);
      });
    };

    const delayAfterSister = AUDIO.isMuted() ? 2400 : 420;
    setBotSpeech(sister, banter.id, banter, banter.kind, () => {
      if (state.gameOver || seq !== state.banterSeq) return;
      const t = setTimeout(runPlayerReply, delayAfterSister);
      state.banterTimers.push(t);
    });
  }

  function stoneSvg(player) {
    const isHuman = player === state.humanPlayer;
    if (isHuman) {
      // Hand-drawn warm ink X
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M16 16 Q32 31 48 48" stroke="#3E3530" stroke-width="6.5" stroke-linecap="round" fill="none"/>
        <path d="M48 16 Q31 33 16 48" stroke="#3E3530" stroke-width="6.5" stroke-linecap="round" fill="none"/>
      </svg>`;
    }
    // Hand-drawn sister-accent ink O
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
        } else if (state.gameOver || state.botBusy || state.activePlayer !== state.humanPlayer) {
          cell.disabled = true;
        } else {
          cell.addEventListener('click', () => handleHumanMove(r, c));
        }
        el.board.appendChild(cell);
      }
    }
  }

  function updateTurnIndicator() {
    if (state.gameOver) return;
    const sister = getSister();
    if (state.activePlayer === state.humanPlayer) {
      el.turnIndicator.textContent = `Lượt của ${persist.playerName}`;
    } else {
      el.turnIndicator.textContent = `${sister.name.replace('Nakano ', '')} đang suy nghĩ…`;
    }
  }

  function finishGame(result) {
    state.gameOver = true;
    state.botBusy = false;
    state.winCells = new Set(result.cells.map(([r, c]) => `${r},${c}`));
    clearBanterTimers();
    const sister = getSister();
    const st = persist.stats[sister.id] || (persist.stats[sister.id] = { win: 0, lose: 0, draw: 0 });

    if (result.winner === state.humanPlayer) {
      st.win++;
      bumpAffection(sister.id, 5);
      el.turnIndicator.textContent = `${persist.playerName} đã thắng!`;
      setBotSpeech(sister, 'lose', sister.lines.lose, 'Bạn thắng (+5 ♥)');
      AUDIO.playChime('win');
    } else if (result.winner === state.botPlayer) {
      st.lose++;
      bumpAffection(sister.id, 2);
      el.turnIndicator.textContent = `${sister.name} đã thắng!`;
      setBotSpeech(sister, 'win', sister.lines.win, 'Bot thắng (+2 ♥)');
      AUDIO.playChime('lose');
    } else {
      st.draw++;
      bumpAffection(sister.id, 3);
      el.turnIndicator.textContent = 'Hòa nhau!';
      setBotSpeech(sister, 'draw', sister.lines.draw, 'Hòa (+3 ♥)');
      AUDIO.playChime('banter');
    }
    savePersist();
    updateAffectionUI();
    renderBoard();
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

  function handleHumanMove(r, c) {
    if (state.suppressClick) {
      state.suppressClick = false;
      return;
    }
    if (state.gameOver || state.botBusy || state.activePlayer !== state.humanPlayer) return;
    if (state.board[r][c] !== 0) return;

    const mode = getMode();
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
    const sister = getSister();
    const mode = getMode();

    const baseDelay = state.mood === 'Hào hứng' ? 380 : state.mood === 'Tập trung' ? 560 : 480;
    state.botTimer = setTimeout(() => {
      if (state.gameOver) return;
      const move = pickBotMove(state.board, mode.winLength, sister.aiStyle, state.botPlayer);
      state.botBusy = false;
      if (!move) return;
      const [r, c] = move;
      state.board[r][c] = state.botPlayer;
      state.lastMove = [r, c];
      state.moveCount++;
      AUDIO.playStone(false);

      const res = checkWin(state.board, mode.winLength);
      if (res) {
        finishGame(res);
        return;
      }

      state.activePlayer = state.humanPlayer;
      renderBoard();
      updateTurnIndicator();

      if (state.moveCount >= state.nextBanterMove && !state.banterActive) {
        state.nextBanterMove = state.moveCount + (mode.size <= 3 ? 2 : 4);
        triggerBanter();
      }
    }, baseDelay);
  }

  function startMatch() {
    if (state.botTimer) clearTimeout(state.botTimer);
    const name = el.playerNameInput.value.trim() || 'Fuutarou';
    persist.playerName = name;
    savePersist();

    const sister = getSister();
    const mode = getMode();
    applyTheme(sister);

    state.board = createBoard(mode.size);
    state.humanPlayer = 1;
    state.botPlayer = 2;
    const goFirst =
      state.turnPref === 'player' ? true : state.turnPref === 'bot' ? false : Math.random() < 0.5;
    state.activePlayer = goFirst ? state.humanPlayer : state.botPlayer;
    state.gameOver = false;
    state.botBusy = false;
    state.moveCount = 0;
    state.lastMove = null;
    state.winCells = new Set();
    state.nextBanterMove = mode.size <= 3 ? 2 : 4;
    state.mood = 'Bình tĩnh';
    clearBanterTimers();
    resetZoom();

    el.gameBotName.textContent = sister.name;
    el.gameBotDiff.textContent = sister.difficulty;
    el.gameMoodTag.textContent = state.mood;
    el.gamePlayerName.textContent = name;
    el.playerSymbolText.textContent = 'X';
    el.modeBadge.textContent = `${mode.label} · ${mode.size}×${mode.size}`;
    renderPlayer(el.gamePlayerPortrait);
    updateAffectionUI();

    el.menuScreen.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');

    setBotSpeech(sister, 'start', sister.lines.start, 'Bắt đầu');
    renderBoard();
    updateTurnIndicator();

    if (state.activePlayer === state.botPlayer) {
      scheduleBotMove();
    }
  }

  function backToMenu() {
    if (state.botTimer) clearTimeout(state.botTimer);
    clearBanterTimers();
    AUDIO.stopVoice();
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

  // Fallback light-dismiss for browsers without <dialog closedby>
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
    const sister = getSister();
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

  el.btnReplayVoice.addEventListener('click', () => {
    if (state.lastVoiceLineId) {
      AUDIO.playVoice(state.sisterId, state.lastVoiceLineId);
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
      if (!el.menuScreen.classList.contains('hidden')) {
        setMenuDialogue(getSister(), state.lastMenuLineId || 'greet', true);
      } else if (state.lastBotLineObj) {
        renderSpeech(el.gameSpeechJp, el.gameSpeechVi, state.lastBotLineObj);
        if (state.lastVoiceLineId) AUDIO.playVoice(state.sisterId, state.lastVoiceLineId);
      }
    });
  });

  el.btnGallery.addEventListener('click', () => {
    state.gallerySisterId = state.sisterId;
    renderGallery();
    el.galleryDialog.showModal();
  });

  // Initialize
  AUDIO.setLang(persist.voiceLang);
  updateLangButtons();
  refreshMenu(false);
})();
