/* Gomoku rules + 5 distinct Nakano sister AI strategies. Zero cheating: every move is legal. */
(function (root) {
  const DIRS = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1]
  ];

  function createBoard(size) {
    return Array.from({ length: size }, () => Array(size).fill(0));
  }

  function inBounds(size, r, c) {
    return r >= 0 && c >= 0 && r < size && c < size;
  }

  function checkWin(board, winLength) {
    const size = board.length;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = board[r][c];
        if (p === 0) continue;
        for (const [dr, dc] of DIRS) {
          const cells = [[r, c]];
          for (let k = 1; k < winLength; k++) {
            const nr = r + dr * k;
            const nc = c + dc * k;
            if (!inBounds(size, nr, nc) || board[nr][nc] !== p) break;
            cells.push([nr, nc]);
          }
          if (cells.length === winLength) {
            return { winner: p, cells };
          }
        }
      }
    }
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] === 0) return null;
      }
    }
    return { winner: 0, cells: [] };
  }

  function hasImmediateWin(board, winLength, player, r, c) {
    const size = board.length;
    for (const [dr, dc] of DIRS) {
      let count = 1;
      for (let s = 1; s < winLength; s++) {
        const nr = r + dr * s;
        const nc = c + dc * s;
        if (!inBounds(size, nr, nc) || board[nr][nc] !== player) break;
        count++;
      }
      for (let s = 1; s < winLength; s++) {
        const nr = r - dr * s;
        const nc = c - dc * s;
        if (!inBounds(size, nr, nc) || board[nr][nc] !== player) break;
        count++;
      }
      if (count >= winLength) return true;
    }
    return false;
  }

  function countOpenThreats(board, winLength, player) {
    // Count how many distinct empty candidate cells would give `player` an immediate win.
    const cands = getCandidates(board, 1);
    let threats = 0;
    for (const [r, c] of cands) {
      if (hasImmediateWin(board, winLength, player, r, c)) {
        threats++;
        if (threats >= 2) return threats;
      }
    }
    return threats;
  }

  function getCandidates(board, radius) {
    const size = board.length;
    const hasPiece = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] !== 0) hasPiece.push([r, c]);
      }
    }
    if (hasPiece.length === 0) {
      const mid = Math.floor(size / 2);
      return [[mid, mid]];
    }
    if (size <= 5) {
      const all = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (board[r][c] === 0) all.push([r, c]);
        }
      }
      return all;
    }
    const seen = new Set();
    const out = [];
    for (const [pr, pc] of hasPiece) {
      for (let dr = -radius; dr <= radius; dr++) {
        for (let dc = -radius; dc <= radius; dc++) {
          const nr = pr + dr;
          const nc = pc + dc;
          if (!inBounds(size, nr, nc) || board[nr][nc] !== 0) continue;
          const key = nr * size + nc;
          if (!seen.has(key)) {
            seen.add(key);
            out.push([nr, nc]);
          }
        }
      }
    }
    return out;
  }

  function patternScore(len, openEnds, winLength) {
    if (len >= winLength) return 10000000;
    if (openEnds === 0) return 0;
    const diff = winLength - len;
    if (diff === 1) return openEnds === 2 ? 250000 : 25000;
    if (diff === 2) return openEnds === 2 ? 12000 : 1200;
    if (diff === 3) return openEnds === 2 ? 700 : 80;
    return openEnds === 2 ? 40 : 6;
  }

  function scoreMoveAt(board, winLength, player, r, c) {
    const size = board.length;
    let total = 0;
    for (const [dr, dc] of DIRS) {
      let count = 1;
      let open = 0;
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(size, nr, nc) && board[nr][nc] === player) {
        count++;
        nr += dr;
        nc += dc;
      }
      if (inBounds(size, nr, nc) && board[nr][nc] === 0) open++;

      nr = r - dr;
      nc = c - dc;
      while (inBounds(size, nr, nc) && board[nr][nc] === player) {
        count++;
        nr -= dr;
        nc -= dc;
      }
      if (inBounds(size, nr, nc) && board[nr][nc] === 0) open++;

      total += patternScore(count, open, winLength);
    }
    // Slight preference for central cells on ties.
    const center = (size - 1) / 2;
    total += Math.max(0, 6 - (Math.abs(r - center) + Math.abs(c - center)) * 0.5);
    return total;
  }

  function evaluateBoard(board, winLength, botPlayer) {
    const human = botPlayer === 1 ? 2 : 1;
    const size = board.length;
    let score = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = board[r][c];
        if (p === 0) continue;
        const sign = p === botPlayer ? 1 : -1.08;
        for (const [dr, dc] of DIRS) {
          // Score each contiguous segment once at its start.
          const pr = r - dr;
          const pc = c - dc;
          if (inBounds(size, pr, pc) && board[pr][pc] === p) continue;
          let count = 0;
          let nr = r;
          let nc = c;
          while (inBounds(size, nr, nc) && board[nr][nc] === p) {
            count++;
            nr += dr;
            nc += dc;
          }
          let open = 0;
          if (inBounds(size, pr, pc) && board[pr][pc] === 0) open++;
          if (inBounds(size, nr, nc) && board[nr][nc] === 0) open++;
          score += sign * patternScore(count, open, winLength);
        }
      }
    }
    return score;
  }

  function rankedMoves(board, winLength, botPlayer, atkWeight, defWeight, limit) {
    const human = botPlayer === 1 ? 2 : 1;
    const cands = getCandidates(board, 2);
    const scored = cands.map(([r, c]) => {
      const atk = scoreMoveAt(board, winLength, botPlayer, r, c);
      const def = scoreMoveAt(board, winLength, human, r, c);
      return { r, c, atk, def, score: atk * atkWeight + def * defWeight };
    });
    scored.sort((a, b) => b.score - a.score);
    return limit ? scored.slice(0, limit) : scored;
  }

  function minimax(board, winLength, depth, alpha, beta, maximizing, botPlayer, maxBranch) {
    const state = checkWin(board, winLength);
    if (state) {
      if (state.winner === botPlayer) return 90000000 + depth * 1000;
      if (state.winner === 0) return 0;
      return -90000000 - depth * 1000;
    }
    if (depth === 0) return evaluateBoard(board, winLength, botPlayer);

    const active = maximizing ? botPlayer : botPlayer === 1 ? 2 : 1;
    const moves = rankedMoves(board, winLength, active, 1.05, 1.0, maxBranch);
    if (maximizing) {
      let best = -Infinity;
      for (const m of moves) {
        board[m.r][m.c] = active;
        const val = minimax(board, winLength, depth - 1, alpha, beta, false, botPlayer, maxBranch);
        board[m.r][m.c] = 0;
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (const m of moves) {
        board[m.r][m.c] = active;
        const val = minimax(board, winLength, depth - 1, alpha, beta, true, botPlayer, maxBranch);
        board[m.r][m.c] = 0;
        if (val < best) best = val;
        if (val < beta) beta = val;
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function findWinningMove(board, winLength, player) {
    const cands = getCandidates(board, 2);
    for (const [r, c] of cands) {
      if (hasImmediateWin(board, winLength, player, r, c)) return [r, c];
    }
    return null;
  }

  function pickBotMove(board, winLength, style, botPlayer, rng) {
    const rand = rng || Math.random;
    const human = botPlayer === 1 ? 2 : 1;
    const size = board.length;
    const cands = getCandidates(board, 2);
    if (cands.length === 0) return null;
    if (cands.length === 1) return cands[0];

    // Always grab an immediate winning move except Yotsuba occasionally misses one.
    const winMove = findWinningMove(board, winLength, botPlayer);
    if (winMove && !(style === 'easy' && rand() < 0.35)) return winMove;

    const blockMove = findWinningMove(board, winLength, human);
    if (blockMove) {
      if (style === 'easy' && rand() < 0.55) {
        // Yotsuba may miss blocks happily.
      } else if (style === 'medium' && rand() < 0.12) {
        // Nino occasionally rushes past a block.
      } else {
        return blockMove;
      }
    }

    if (style === 'easy') {
      const top = rankedMoves(board, winLength, botPlayer, 0.9, 0.75, Math.min(6, cands.length));
      const idx = rand() < 0.45 ? 0 : Math.floor(rand() * top.length);
      return [top[idx].r, top[idx].c];
    }

    if (style === 'medium') {
      // Confident offensive play, slight impulsiveness.
      const top = rankedMoves(board, winLength, botPlayer, 1.28, 0.95, Math.min(4, cands.length));
      const pick = rand() < 0.72 ? top[0] : top[Math.min(top.length - 1, 1 + Math.floor(rand() * 2))];
      return [pick.r, pick.c];
    }

    if (style === 'hard') {
      // Miku: balanced defensive-counterattacking search.
      const depth = size <= 3 ? 5 : size <= 5 ? 3 : 2;
      const branch = size <= 3 ? 9 : size >= 20 ? 6 : 8;
      const top = rankedMoves(board, winLength, botPlayer, 1.0, 1.18, branch);
      let best = top[0];
      let bestVal = -Infinity;
      for (const m of top) {
        board[m.r][m.c] = botPlayer;
        const val = minimax(board, winLength, depth - 1, -Infinity, Infinity, false, botPlayer, Math.max(4, branch - 2));
        board[m.r][m.c] = 0;
        if (val > bestVal) {
          bestVal = val;
          best = m;
        }
      }
      return [best.r, best.c];
    }

    if (style === 'hardest') {
      // Itsuki: deepest studious alpha-beta search.
      const depth = size <= 3 ? 9 : size <= 5 ? 4 : size >= 20 ? 2 : 3;
      const branch = size <= 3 ? 9 : size <= 5 ? 10 : size >= 20 ? 8 : 7;
      const top = rankedMoves(board, winLength, botPlayer, 1.08, 1.12, branch);
      let best = top[0];
      let bestVal = -Infinity;
      for (const m of top) {
        board[m.r][m.c] = botPlayer;
        const val = minimax(board, winLength, depth - 1, -Infinity, Infinity, false, botPlayer, Math.max(5, branch - 2));
        board[m.r][m.c] = 0;
        if (val > bestVal) {
          bestVal = val;
          best = m;
        }
      }
      return [best.r, best.c];
    }

    // 'cunning' — Ichika: hunts double-threat forks & subtle misdirection, completely legal.
    const pool = rankedMoves(board, winLength, botPlayer, 1.15, 1.1, size <= 5 ? 14 : size >= 20 ? 8 : 10);
    // 1. Grab any legal fork (creates >= 2 simultaneous winning threats).
    for (const m of pool) {
      board[m.r][m.c] = botPlayer;
      const threats = countOpenThreats(board, winLength, botPlayer);
      board[m.r][m.c] = 0;
      if (threats >= 2) return [m.r, m.c];
    }
    // 2. Evaluate moves with fork-prevention & slight bonus for unexpected non-obvious angles.
    const depth = size <= 3 ? 7 : size <= 5 ? 3 : 2;
    let best = pool[0];
    let bestVal = -Infinity;
    for (const m of pool) {
      board[m.r][m.c] = botPlayer;
      let val = minimax(board, winLength, depth - 1, -Infinity, Infinity, false, botPlayer, 6);
      // Small bonus for building flexible diagonal lines (harder to spot).
      if (size >= 5) {
        const diagNeighbors =
          (inBounds(size, m.r - 1, m.c - 1) && board[m.r - 1][m.c - 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r + 1, m.c + 1) && board[m.r + 1][m.c + 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r - 1, m.c + 1) && board[m.r - 1][m.c + 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r + 1, m.c - 1) && board[m.r + 1][m.c - 1] === botPlayer ? 1 : 0);
        val += diagNeighbors * 45;
      }
      // Subtle misdirection tie-breaker between near-equal strong moves.
      val += (rand() - 0.5) * 40;
      board[m.r][m.c] = 0;
      if (val > bestVal) {
        bestVal = val;
        best = m;
      }
    }
    return [best.r, best.c];
  }

  function pickFiveSistersMove(board, winLength, botPlayer, rng, strategy) {
    // Secret 5-sister council: every sister plays at cunning strength & votes silently for the selected strategy.
    const rand = rng || Math.random;
    const mode = strategy === 'super_defense' || strategy === 'strong_attack' ? strategy : 'balanced';
    const human = botPlayer === 1 ? 2 : 1;
    const size = board.length;
    const cands = getCandidates(board, 2);
    if (cands.length === 0) return null;
    if (cands.length === 1) return cands[0];

    // 1. Always grab an immediate winning move together.
    const winMove = findWinningMove(board, winLength, botPlayer);
    if (winMove) return winMove;

    // 2. Always block an immediate player win.
    const blockMove = findWinningMove(board, winLength, human);
    if (blockMove) return blockMove;

    const atkBias = mode === 'strong_attack' ? 1.85 : mode === 'super_defense' ? 0.92 : 1.22;
    const defBias = mode === 'super_defense' ? 1.85 : mode === 'strong_attack' ? 0.98 : 1.24;
    const pool = rankedMoves(board, winLength, botPlayer, atkBias, defBias, size <= 5 ? 14 : size >= 20 ? 10 : 12);

    // Super defense blocks opponent forks FIRST; strong attack seizes its own forks FIRST.
    const checkHumanForks = () => {
      const humanPool = rankedMoves(board, winLength, human, 1.2, 1.0, size <= 5 ? 12 : 10);
      for (const m of humanPool) {
        board[m.r][m.c] = human;
        const hThreats = countOpenThreats(board, winLength, human);
        board[m.r][m.c] = 0;
        if (hThreats >= 2) return [m.r, m.c];
      }
      return null;
    };

    const checkBotForks = () => {
      for (const m of pool) {
        board[m.r][m.c] = botPlayer;
        const threats = countOpenThreats(board, winLength, botPlayer);
        board[m.r][m.c] = 0;
        if (threats >= 2) return [m.r, m.c];
      }
      return null;
    };

    if (mode === 'super_defense') {
      const blockFork = checkHumanForks();
      if (blockFork) return blockFork;
      const takeFork = checkBotForks();
      if (takeFork) return takeFork;
    } else {
      const takeFork = checkBotForks();
      if (takeFork) return takeFork;
      const blockFork = checkHumanForks();
      if (blockFork) return blockFork;
    }

    // 5. Silent 5-sister council vote scaled by active strategy.
    const councilWeights =
      mode === 'super_defense'
        ? [
            { id: 'yotsuba', atk: 0.95, def: 1.55, diag: 20 },
            { id: 'nino', atk: 1.05, def: 1.5, diag: 15 },
            { id: 'miku', atk: 0.85, def: 1.95, diag: 30 },
            { id: 'itsuki', atk: 0.95, def: 1.75, diag: 25 },
            { id: 'ichika', atk: 1.0, def: 1.65, diag: 35 }
          ]
        : mode === 'strong_attack'
          ? [
              { id: 'yotsuba', atk: 1.65, def: 0.88, diag: 40 },
              { id: 'nino', atk: 1.95, def: 0.9, diag: 35 },
              { id: 'miku', atk: 1.45, def: 1.05, diag: 40 },
              { id: 'itsuki', atk: 1.65, def: 0.98, diag: 35 },
              { id: 'ichika', atk: 1.85, def: 0.92, diag: 80 }
            ]
          : [
              { id: 'yotsuba', atk: 1.2, def: 1.15, diag: 30 },
              { id: 'nino', atk: 1.38, def: 1.12, diag: 22 },
              { id: 'miku', atk: 1.1, def: 1.42, diag: 35 },
              { id: 'itsuki', atk: 1.24, def: 1.26, diag: 28 },
              { id: 'ichika', atk: 1.3, def: 1.2, diag: 65 }
            ];

    const depth = size <= 3 ? 7 : size <= 5 ? 3 : 2;
    const branch = size <= 3 ? 8 : size >= 20 ? 6 : 7;
    const votes = new Map();

    for (const m of pool) {
      board[m.r][m.c] = botPlayer;
      const searchVal = minimax(board, winLength, depth - 1, -Infinity, Infinity, false, botPlayer, branch);
      let diagBonus = 0;
      if (size >= 5) {
        diagBonus =
          (inBounds(size, m.r - 1, m.c - 1) && board[m.r - 1][m.c - 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r + 1, m.c + 1) && board[m.r + 1][m.c + 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r - 1, m.c + 1) && board[m.r - 1][m.c + 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r + 1, m.c - 1) && board[m.r + 1][m.c - 1] === botPlayer ? 1 : 0);
      }
      // Extra immediate threat-reduction / pressure bias so each strategy feels distinctly different.
      const pressure = mode === 'strong_attack' ? m.atk * 0.6 : mode === 'super_defense' ? m.def * 0.75 : (m.atk + m.def) * 0.25;
      board[m.r][m.c] = 0;

      const key = `${m.r},${m.c}`;
      let totalScore = pressure;
      for (const sis of councilWeights) {
        totalScore += searchVal + m.atk * sis.atk * 0.14 + m.def * sis.def * 0.14 + diagBonus * sis.diag;
      }
      totalScore += (rand() - 0.5) * 16;
      votes.set(key, { r: m.r, c: m.c, score: totalScore });
    }

    let best = null;
    for (const v of votes.values()) {
      if (!best || v.score > best.score) best = v;
    }
    return best ? [best.r, best.c] : [pool[0].r, pool[0].c];
  }

  const api = { createBoard, checkWin, pickBotMove, pickFiveSistersMove, getCandidates, hasImmediateWin };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NAKANO_AI = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
