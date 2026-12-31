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

  function pickBotMove(board, winLength, style, botPlayer, rng, playerProfile) {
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

    // 'cunning' — Ichika: master-level tactical reading, gap threats, forced wins, & player-reply prediction.
    return pickMasterMove(board, winLength, botPlayer, rand, 1.24, 1.22, 65, 'balanced', playerProfile);
  }

  function gapScoreFor(len, openEnds, winLength) {
    if (len >= winLength) return 12000000;
    const rem = winLength - len;
    if (rem === 1) return openEnds === 2 ? 420000 : 48000;
    if (rem === 2) return openEnds === 2 ? 24000 : 2200;
    if (rem === 3) return openEnds === 2 ? 1200 : 120;
    if (rem === 4) return openEnds === 2 ? 120 : 18;
    return 10;
  }

  function gapPatternScoreAt(board, winLength, player, r, c) {
    // Sliding window scanner catches split threats (e.g. X _ X X) AND multi-direction killer hubs (e.g. cross intersections).
    const size = board.length;
    const opp = player === 1 ? 2 : 1;
    let total = 0;
    let activeDirs = 0;
    for (const [dr, dc] of DIRS) {
      let bestLine = 0;
      let maxMine = 0;
      for (let shift = -(winLength - 1); shift <= 0; shift++) {
        const sr = r + dr * shift;
        const sc = c + dc * shift;
        const er = sr + dr * (winLength - 1);
        const ec = sc + dc * (winLength - 1);
        if (!inBounds(size, sr, sc) || !inBounds(size, er, ec)) continue;
        let mine = 0;
        let existing = 0;
        let blocked = false;
        for (let k = 0; k < winLength; k++) {
          const cr = sr + dr * k;
          const cc = sc + dc * k;
          const v = board[cr][cc];
          if (v === opp) {
            blocked = true;
            break;
          }
          if (v === player) {
            mine++;
            existing++;
          } else if (cr === r && cc === c) {
            mine++;
          }
        }
        if (blocked) continue;
        if (existing > maxMine) maxMine = existing;
        let openEnds = 0;
        const br = sr - dr;
        const bc = sc - dc;
        if (inBounds(size, br, bc) && board[br][bc] !== opp) openEnds++;
        const ar = er + dr;
        const ac = ec + dc;
        if (inBounds(size, ar, ac) && board[ar][ac] !== opp) openEnds++;
        const scLine = gapScoreFor(mine, openEnds, winLength);
        if (scLine > bestLine) bestLine = scLine;
        else total += scLine * 0.14;
      }
      if (maxMine >= 1) activeDirs++;
      total += bestLine;
    }
    // Reward true multi-direction intersection hubs (e.g. extending 2-3 lines at once).
    if (activeDirs >= 2) {
      total *= 1 + (activeDirs - 1) * 0.35;
    }
    const center = (size - 1) / 2;
    total += Math.max(0, 8 - (Math.abs(r - center) + Math.abs(c - center)) * 0.5);
    return total;
  }

  function smartRankedMoves(board, winLength, player, atkW, defW, limit) {
    const opp = player === 1 ? 2 : 1;
    const cands = getCandidates(board, 2);
    const scored = cands.map(([r, c]) => {
      const atk = gapPatternScoreAt(board, winLength, player, r, c);
      const def = gapPatternScoreAt(board, winLength, opp, r, c);
      return { r, c, atk, def, score: atk * atkW + def * defW };
    });
    scored.sort((a, b) => b.score - a.score);
    return limit ? scored.slice(0, limit) : scored;
  }

  function smartEvaluate(board, winLength, botPlayer) {
    const human = botPlayer === 1 ? 2 : 1;
    let score = 0;
    const size = board.length;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = board[r][c];
        if (p === 0) continue;
        const sign = p === botPlayer ? 1 : -1.16;
        for (const [dr, dc] of DIRS) {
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
          // Count open ends AND peek 1 gap past each end to reward split lines like X X _ X!
          let open = 0;
          let gapBonus = 0;
          if (inBounds(size, pr, pc) && board[pr][pc] === 0) {
            open++;
            const p2r = pr - dr;
            const p2c = pc - dc;
            if (inBounds(size, p2r, p2c) && board[p2r][p2c] === p) gapBonus += 1;
          }
          if (inBounds(size, nr, nc) && board[nr][nc] === 0) {
            open++;
            const n2r = nr + dr;
            const n2c = nc + dc;
            if (inBounds(size, n2r, n2c) && board[n2r][n2c] === p) gapBonus += 1;
          }
          score += sign * patternScore(count, open, winLength);
          if (gapBonus > 0 && open > 0) {
            score += sign * patternScore(Math.min(winLength - 1, count + gapBonus), Math.max(1, open), winLength) * 0.45;
          }
        }
      }
    }
    return score;
  }

  function findImmediateThreatsList(board, winLength, player, maxCount) {
    const cands = getCandidates(board, 2);
    const hits = [];
    for (const [r, c] of cands) {
      if (hasImmediateWin(board, winLength, player, r, c)) {
        hits.push([r, c]);
        if (maxCount && hits.length >= maxCount) return hits;
      }
    }
    return hits;
  }

  function hasOpenLineAt(board, winLength, player, r, c, minLen) {
    // True if placing/having `player` at (r,c) forms an unblocked line of length >= minLen with both ends empty.
    const size = board.length;
    let lines = 0;
    for (const [dr, dc] of DIRS) {
      let count = 1;
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(size, nr, nc) && board[nr][nc] === player) { count++; nr += dr; nc += dc; }
      const open1 = inBounds(size, nr, nc) && board[nr][nc] === 0;
      nr = r - dr;
      nc = c - dc;
      while (inBounds(size, nr, nc) && board[nr][nc] === player) { count++; nr -= dr; nc -= dc; }
      const open2 = inBounds(size, nr, nc) && board[nr][nc] === 0;
      if (open1 && open2 && count >= minLen) lines++;
    }
    return lines;
  }

  function isFourThreeFork(board, winLength, player, r, c) {
    // Classic unstoppable Gomoku 4-3 / double-3 / double-4 fork detector (zero extra search cost!).
    if (winLength < 4 || board[r][c] !== 0) return false;
    board[r][c] = player;
    const imm = findImmediateThreatsList(board, winLength, player, 2).length;
    const open3 = hasOpenLineAt(board, winLength, player, r, c, winLength - 2);
    const open4 = hasOpenLineAt(board, winLength, player, r, c, winLength - 1);
    board[r][c] = 0;
    // Double immediate win (4-4), open-4 (guarantee), 4-3 (1 immediate win + 1 open-3), or double open-3 (3-3)
    return imm >= 2 || open4 >= 1 || (imm >= 1 && open3 >= 1) || open3 >= 2;
  }

  function findFourThreeMove(board, winLength, player) {
    const cands = smartRankedMoves(board, winLength, player, 1.0, 0.0, 12);
    for (const m of cands) {
      if (isFourThreeFork(board, winLength, player, m.r, m.c)) return [m.r, m.c];
    }
    return null;
  }

  function findBestBlockForThreat(board, winLength, human, fallbackMove, deadline) {
    // Instead of blindly stepping on the attacker's winning move, pick the defense that actually neutralizes
    // the attacker's forced-win / 4-3 fork threats!
    const bot = human === 1 ? 2 : 1;
    const cands = smartRankedMoves(board, winLength, bot, 0.85, 1.6, 8);
    if (fallbackMove && !cands.some((m) => m.r === fallbackMove[0] && m.c === fallbackMove[1])) {
      cands.unshift({ r: fallbackMove[0], c: fallbackMove[1], atk: 0, def: 0 });
    }
    let best = fallbackMove;
    let bestVal = -Infinity;
    for (const m of cands) {
      if (Date.now() > deadline) break;
      board[m.r][m.c] = bot;
      const humImm = findImmediateThreatsList(board, winLength, human, 2).length;
      const hum43 = findFourThreeMove(board, winLength, human) ? 1 : 0;
      const humForced = hum43 || humImm >= 2 ? 1 : findForcedWin(board, winLength, human, 2, deadline) ? 1 : 0;
      const myImm = findImmediateThreatsList(board, winLength, bot, 2).length;
      board[m.r][m.c] = 0;
      const score = -humImm * 500000 - hum43 * 200000 - humForced * 100000 + myImm * 25000 + m.def * 0.08 + m.atk * 0.05;
      if (score > bestVal) {
        bestVal = score;
        best = [m.r, m.c];
      }
    }
    return best;
  }

  function findForcedWin(board, winLength, player, maxDepth, deadline) {
    // Lightweight forcing-threat search (VCF): finds immediate wins, forks, and forced win-in-2/3 sequences.
    if (Date.now() > deadline) return null;
    const opp = player === 1 ? 2 : 1;
    const imm = findWinningMove(board, winLength, player);
    if (imm) return imm;
    if (maxDepth <= 0) return null;

    const pool = smartRankedMoves(board, winLength, player, 1.0, 0.0, 8);
    // 1. Direct double-threat fork
    for (const m of pool) {
      board[m.r][m.c] = player;
      const threats = findImmediateThreatsList(board, winLength, player, 2);
      board[m.r][m.c] = 0;
      if (threats.length >= 2) return [m.r, m.c];
    }
    if (maxDepth <= 1) return null;

    // 2. Forcing move: creates 1 immediate winning threat -> opponent MUST block -> recurse.
    for (const m of pool.slice(0, 5)) {
      if (Date.now() > deadline) return null;
      if (m.atk < gapScoreFor(winLength - 1, 1, winLength) * 0.85) continue;
      board[m.r][m.c] = player;
      const threats = findImmediateThreatsList(board, winLength, player, 2);
      if (threats.length >= 2) {
        board[m.r][m.c] = 0;
        return [m.r, m.c];
      }
      if (threats.length === 1) {
        const [br, bc] = threats[0];
        // Skip if opponent already wins by blocking elsewhere? No, block is forced unless opp wins now.
        if (!findWinningMove(board, winLength, opp)) {
          board[br][bc] = opp;
          const next = findForcedWin(board, winLength, player, maxDepth - 1, deadline);
          board[br][bc] = 0;
          if (next) {
            board[m.r][m.c] = 0;
            return [m.r, m.c];
          }
        }
      }
      board[m.r][m.c] = 0;
    }
    return null;
  }

  function defaultPlayerProfile() {
    return {
      games: 0,
      atkRatio: 0.5,
      centerBias: 0.5,
      diagBias: 0.5,
      jumpBias: 0.2,
      dirCounts: [0, 0, 0, 0], // [vertical, horizontal, diag-down-right, diag-down-left]
      openings: {} // relative "dr,dc" -> count for early moves
    };
  }

  function learnFromMatch(profile, moves, size, winLength) {
    // Updates player habit profile from a completed human match (EMA so recent habits adapt smoothly).
    const p = profile && typeof profile === 'object' ? profile : defaultPlayerProfile();
    if (!Array.isArray(moves) || moves.length === 0) return p;

    let atkSum = 0;
    let centerSum = 0;
    let diagSum = 0;
    let jumpSum = 0;
    const center = (size - 1) / 2;
    const maxDist = Math.max(1, center * 2);
    const dirCounts = Array.isArray(p.dirCounts) && p.dirCounts.length === 4 ? p.dirCounts : [0, 0, 0, 0];
    const openings = p.openings && typeof p.openings === 'object' ? p.openings : {};

    for (const m of moves) {
      const atk = m.atk || 0;
      const def = m.def || 0;
      const denom = atk + def;
      atkSum += denom > 0 ? atk / denom : 0.5;
      const dist = Math.abs(m.r - center) + Math.abs(m.c - center);
      centerSum += Math.max(0, 1 - dist / maxDist);
      if (m.bestDir === 2 || m.bestDir === 3) diagSum += 1;
      if (typeof m.bestDir === 'number' && m.bestDir >= 0 && m.bestDir < 4) {
        dirCounts[m.bestDir]++;
      }
      if (m.isJump) jumpSum += 1;
      if (m.moveIndex <= 2 && m.refR !== undefined && m.refC !== undefined) {
        const key = `${m.r - m.refR},${m.c - m.refC}`;
        openings[key] = (openings[key] || 0) + 1;
      }
    }

    const n = moves.length;
    const alpha = p.games === 0 ? 1 : 0.35;
    p.atkRatio = p.atkRatio * (1 - alpha) + (atkSum / n) * alpha;
    p.centerBias = p.centerBias * (1 - alpha) + (centerSum / n) * alpha;
    p.diagBias = p.diagBias * (1 - alpha) + (diagSum / n) * alpha;
    p.jumpBias = p.jumpBias * (1 - alpha) + (jumpSum / n) * alpha;
    p.dirCounts = dirCounts;
    p.openings = openings;
    p.games = (p.games || 0) + 1;

    // Keep openings map compact (top 16 most frequent patterns).
    const entries = Object.entries(p.openings);
    if (entries.length > 16) {
      entries.sort((a, b) => b[1] - a[1]);
      p.openings = Object.fromEntries(entries.slice(0, 16));
    }
    return p;
  }

  function profileMoveBonus(board, player, r, c, profile, refMove) {
    if (!profile || !profile.games) return 0;
    const conf = Math.min(1, profile.games / 6);
    const size = board.length;
    const center = (size - 1) / 2;
    const maxDist = Math.max(1, center * 2);
    let bonus = 0;

    // Center vs edge preference
    const closeness = Math.max(0, 1 - (Math.abs(r - center) + Math.abs(c - center)) / maxDist);
    bonus += (1 - Math.abs(closeness - (profile.centerBias ?? 0.5))) * 45 * conf;

    // Direction preference (straight vs diagonal)
    const dirCounts = profile.dirCounts || [0, 0, 0, 0];
    const totalDirs = dirCounts[0] + dirCounts[1] + dirCounts[2] + dirCounts[3];
    if (totalDirs > 0) {
      for (let d = 0; d < 4; d++) {
        const [dr, dc] = DIRS[d];
        const adj =
          (inBounds(size, r + dr, c + dc) && board[r + dr][c + dc] === player) ||
          (inBounds(size, r - dr, c - dc) && board[r - dr][c - dc] === player);
        if (adj) bonus += (dirCounts[d] / totalDirs) * 140 * conf;
      }
    }

    // Split/jump habit vs tight adjacent habit
    let hasAdj = false;
    let hasGap2 = false;
    for (const [dr, dc] of DIRS) {
      for (const s of [-1, 1]) {
        if (inBounds(size, r + dr * s, c + dc * s) && board[r + dr * s][c + dc * s] === player) hasAdj = true;
        if (inBounds(size, r + dr * s * 2, c + dc * s * 2) && board[r + dr * s * 2][c + dc * s * 2] === player) hasGap2 = true;
      }
    }
    if (!hasAdj && hasGap2) bonus += (profile.jumpBias ?? 0.2) * 160 * conf;

    // Learned favorite opening offset relative to the center/first stone
    if (refMove && profile.openings) {
      const key = `${r - refMove[0]},${c - refMove[1]}`;
      const hits = profile.openings[key] || 0;
      if (hits > 0) bonus += Math.min(260, hits * 65) * conf;
    }
    return bonus;
  }

  function analyzeHumanMove(board, winLength, humanPlayer, r, c, moveIndex, refMove) {
    const botPlayer = humanPlayer === 1 ? 2 : 1;
    const size = board.length;
    const atk = gapPatternScoreAt(board, winLength, humanPlayer, r, c);
    const def = gapPatternScoreAt(board, winLength, botPlayer, r, c);
    const center = (size - 1) / 2;
    const maxDist = Math.max(1, center * 2);
    const centerNorm = Math.max(0, 1 - (Math.abs(r - center) + Math.abs(c - center)) / maxDist);
    let bestDir = -1;
    let bestDirCount = 0;
    let activeDirs = 0;
    let hasAdj = false;
    for (let d = 0; d < 4; d++) {
      const [dr, dc] = DIRS[d];
      let cnt = 0;
      for (const s of [-1, 1]) {
        if (inBounds(size, r + dr * s, c + dc * s) && board[r + dr * s][c + dc * s] === humanPlayer) {
          cnt += 2;
          hasAdj = true;
        }
        if (inBounds(size, r + dr * s * 2, c + dc * s * 2) && board[r + dr * s * 2][c + dc * s * 2] === humanPlayer) {
          cnt += 1;
        }
      }
      if (cnt > 0) activeDirs++;
      if (cnt > bestDirCount) {
        bestDirCount = cnt;
        bestDir = d;
      }
    }
    return {
      r,
      c,
      atk,
      def,
      activeDirs,
      centerNorm,
      bestDir,
      isJump: !hasAdj && moveIndex > 0,
      moveIndex,
      refR: refMove ? refMove[0] : Math.floor(size / 2),
      refC: refMove ? refMove[1] : Math.floor(size / 2)
    };
  }

  function countUnblockedWindows(board, winLength, player, r, c) {
    // Yotsuba lens: measures how many live winning windows pass through (r, c) with existing allies.
    const size = board.length;
    const opp = player === 1 ? 2 : 1;
    let score = 0;
    for (const [dr, dc] of DIRS) {
      for (let shift = -(winLength - 1); shift <= 0; shift++) {
        const sr = r + dr * shift;
        const sc = c + dc * shift;
        const er = sr + dr * (winLength - 1);
        const ec = sc + dc * (winLength - 1);
        if (!inBounds(size, sr, sc) || !inBounds(size, er, ec)) continue;
        let mine = 0;
        let blocked = false;
        for (let k = 0; k < winLength; k++) {
          const v = board[sr + dr * k][sc + dc * k];
          if (v === opp) {
            blocked = true;
            break;
          }
          if (v === player) mine++;
        }
        if (!blocked && mine >= 1) score += mine * 2;
      }
    }
    return score;
  }

  function findStrongOpenThreat(board, winLength, player, minLen) {
    // Detects a move creating an unblocked open-(winLength-1) or open-(winLength-2) line.
    const size = board.length;
    const cands = smartRankedMoves(board, winLength, player, 1.0, 0.0, 10);
    const target = Math.max(2, minLen);
    for (const m of cands) {
      board[m.r][m.c] = player;
      for (const [dr, dc] of DIRS) {
        let count = 1;
        let nr = m.r + dr;
        let nc = m.c + dc;
        while (inBounds(size, nr, nc) && board[nr][nc] === player) { count++; nr += dr; nc += dc; }
        const open1 = inBounds(size, nr, nc) && board[nr][nc] === 0;
        nr = m.r - dr;
        nc = m.c - dc;
        while (inBounds(size, nr, nc) && board[nr][nc] === player) { count++; nr -= dr; nc -= dc; }
        const open2 = inBounds(size, nr, nc) && board[nr][nc] === 0;
        if (open1 && open2 && count >= target) {
          board[m.r][m.c] = 0;
          return [m.r, m.c];
        }
      }
      board[m.r][m.c] = 0;
    }
    return null;
  }

  function predictPlayerMove(board, winLength, humanPlayer, playerProfile) {
    // Upgraded predictor: checks wins, forced blocks, 3-ply VCF/forks, open-(K-1) threats,
    // and a 2-ply counterplay lookahead weighted by the learned player profile.
    const botPlayer = humanPlayer === 1 ? 2 : 1;
    const cands = getCandidates(board, 2);
    if (cands.length === 0) return null;
    if (cands.length === 1) return cands[0];

    const winMove = findWinningMove(board, winLength, humanPlayer);
    if (winMove) return winMove;

    const mustBlock = findWinningMove(board, winLength, botPlayer);
    if (mustBlock) return mustBlock;

    const deadline = Date.now() + 70;
    const forkOrVcf = findForcedWin(board, winLength, humanPlayer, 3, deadline);
    if (forkOrVcf) return forkOrVcf;

    const openFour = winLength >= 4 ? findStrongOpenThreat(board, winLength, humanPlayer, winLength - 1) : null;
    if (openFour) return openFour;

    // Personalize atk/def weighting from the learned player profile.
    const conf = playerProfile && playerProfile.games ? Math.min(1, playerProfile.games / 6) : 0;
    const learnedAtk = playerProfile ? 0.8 + (playerProfile.atkRatio ?? 0.5) * 0.9 : 1.18;
    const learnedDef = playerProfile ? 0.8 + (1 - (playerProfile.atkRatio ?? 0.5)) * 0.9 : 0.96;
    const atkW = 1.18 * (1 - conf) + learnedAtk * conf;
    const defW = 0.96 * (1 - conf) + learnedDef * conf;

    const mid = Math.floor(board.length / 2);
    const refMove = [mid, mid];
    const pool = smartRankedMoves(board, winLength, humanPlayer, atkW, defW, 8);

    let best = pool[0];
    let bestScore = -Infinity;
    for (const m of pool) {
      let sc = m.score + (conf ? profileMoveBonus(board, humanPlayer, m.r, m.c, playerProfile, refMove) : 0);
      if (Date.now() < deadline) {
        board[m.r][m.c] = humanPlayer;
        const threatsNow = findImmediateThreatsList(board, winLength, humanPlayer, 2).length;
        if (threatsNow >= 2) sc += 500000;
        else if (threatsNow === 1) sc += 18000;
        // Brief check of what the bot loses/gains after the player takes (r, c)
        sc += smartEvaluate(board, winLength, humanPlayer) * 0.16;
        board[m.r][m.c] = 0;
      }
      if (sc > bestScore) {
        bestScore = sc;
        best = m;
      }
    }
    return best ? [best.r, best.c] : cands[0];
  }

  function smartMinimax(board, winLength, depth, alpha, beta, maximizing, botPlayer, maxBranch, deadline) {
    const state = checkWin(board, winLength);
    if (state) {
      if (state.winner === botPlayer) return 90000000 + depth * 1000;
      if (state.winner === 0) return 0;
      return -90000000 - depth * 1000;
    }
    if (depth === 0 || Date.now() > deadline) {
      return smartEvaluate(board, winLength, botPlayer);
    }

    const active = maximizing ? botPlayer : botPlayer === 1 ? 2 : 1;
    const moves = smartRankedMoves(board, winLength, active, 1.1, 1.05, maxBranch);
    if (maximizing) {
      let best = -Infinity;
      for (const m of moves) {
        board[m.r][m.c] = active;
        const val = smartMinimax(board, winLength, depth - 1, alpha, beta, false, botPlayer, Math.max(4, maxBranch - 1), deadline);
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
        const val = smartMinimax(board, winLength, depth - 1, alpha, beta, true, botPlayer, Math.max(4, maxBranch - 1), deadline);
        board[m.r][m.c] = 0;
        if (val < best) best = val;
        if (val < beta) beta = val;
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function pickMasterMove(board, winLength, botPlayer, rng, atkBias, defBias, diagBonusWeight, mode, playerProfile) {
    const rand = rng || Math.random;
    const human = botPlayer === 1 ? 2 : 1;
    const size = board.length;
    const deadline = Date.now() + (size >= 20 ? 220 : 260);

    // 1. Immediate win & immediate block
    const winMove = findWinningMove(board, winLength, botPlayer);
    if (winMove) return winMove;
    const blockMove = findWinningMove(board, winLength, human);
    if (blockMove) return blockMove;

    // 2. 4-3 fork & VCF forcing sequences (with real verified defense blocking!)
    const my43 = findFourThreeMove(board, winLength, botPlayer);
    const hum43 = findFourThreeMove(board, winLength, human);
    if (mode === 'super_defense') {
      if (hum43) return findBestBlockForThreat(board, winLength, human, hum43, deadline);
      if (my43) return my43;
      const stopHumanForced = findForcedWin(board, winLength, human, 3, deadline);
      if (stopHumanForced) return findBestBlockForThreat(board, winLength, human, stopHumanForced, deadline);
      const myForced = findForcedWin(board, winLength, botPlayer, 3, deadline);
      if (myForced) return myForced;
    } else {
      if (my43) return my43;
      if (hum43) return findBestBlockForThreat(board, winLength, human, hum43, deadline);
      const myForced = findForcedWin(board, winLength, botPlayer, 3, deadline);
      if (myForced) return myForced;
      const stopHumanForced = findForcedWin(board, winLength, human, 3, deadline);
      if (stopHumanForced) return findBestBlockForThreat(board, winLength, human, stopHumanForced, deadline);
    }

    // 3. Explicitly predict the player's strongest next reply using their learned profile.
    const predictedHuman = predictPlayerMove(board, winLength, human, playerProfile);

    const poolSize = size <= 3 ? 9 : size <= 5 ? 10 : size >= 20 ? 9 : 10;
    const pool = smartRankedMoves(board, winLength, botPlayer, atkBias, defBias, poolSize);
    const depth = size <= 3 ? 9 : size <= 5 ? 4 : 4;
    const branch = size <= 3 ? 9 : size <= 5 ? 7 : 6;
    const perMoveBudget = Math.max(24, Math.floor((size >= 20 ? 320 : 280) / pool.length));

    let best = pool[0];
    let bestVal = -Infinity;

    for (const m of pool) {
      const moveDeadline = Math.min(deadline, Date.now() + perMoveBudget);
      board[m.r][m.c] = botPlayer;
      let val = smartMinimax(board, winLength, depth - 1, -Infinity, Infinity, false, botPlayer, branch, moveDeadline);

      // Explicitly evaluate the player's strongest predicted reply after this move (scaled to complement minimax).
      const reply = findWinningMove(board, winLength, human) || (() => {
        const t = smartRankedMoves(board, winLength, human, 1.15, 0.9, 1);
        return t.length ? [t[0].r, t[0].c] : null;
      })();
      if (reply) {
        const replyThreat = gapPatternScoreAt(board, winLength, human, reply[0], reply[1]);
        val -= replyThreat * (mode === 'super_defense' ? 0.14 : mode === 'strong_attack' ? 0.06 : 0.09);
      }
      // Bonus for proactively occupying/denying the player's pre-predicted best move.
      if (predictedHuman && m.r === predictedHuman[0] && m.c === predictedHuman[1]) {
        val += mode === 'super_defense' ? 900 : mode === 'strong_attack' ? 280 : 520;
      }

      if (size >= 5) {
        const diagNeighbors =
          (inBounds(size, m.r - 1, m.c - 1) && board[m.r - 1][m.c - 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r + 1, m.c + 1) && board[m.r + 1][m.c + 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r - 1, m.c + 1) && board[m.r - 1][m.c + 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r + 1, m.c - 1) && board[m.r + 1][m.c - 1] === botPlayer ? 1 : 0);
        val += diagNeighbors * diagBonusWeight;
      }
      // Gentle strategy tie-breaker so minimax + VCF ALWAYS dominate tactical decisions.
      val += m.atk * (mode === 'strong_attack' ? 0.06 : 0.015) + m.def * (mode === 'super_defense' ? 0.08 : 0.015);
      val += (rand() - 0.5) * 10;
      board[m.r][m.c] = 0;

      if (val > bestVal) {
        bestVal = val;
        best = m;
      }
    }
    return [best.r, best.c];
  }

  function defaultCouncilMemory() {
    return {
      losses: 0,
      dirPenalty: [0, 0, 0, 0], // extra caution per winning direction [vert, horiz, diag1, diag2]
      forkCaution: 0, // 0..1 ramped when losing to forks / 4-3 traps
      hubCaution: 0, // 0..1 ramped when losing to missed open-3 / cross-hubs
      splitCaution: 0, // 0..1 ramped when losing to split/gapped lines
      dangerOffsets: {}, // "dr,dc" -> count relative to win line center
      lastLesson: ''
    };
  }

  function buildLiveProfile(baseProfile, liveMoves) {
    // Blends long-term playerProfile with moves seen RIGHT NOW in the current match.
    const live = defaultPlayerProfile();
    const base = baseProfile && typeof baseProfile === 'object' ? baseProfile : defaultPlayerProfile();
    Object.assign(live, base, {
      dirCounts: Array.isArray(base.dirCounts) ? [...base.dirCounts] : [0, 0, 0, 0],
      openings: base.openings ? { ...base.openings } : {}
    });
    if (!Array.isArray(liveMoves) || liveMoves.length === 0) return live;

    const recent = liveMoves.slice(-6);
    let rAtk = 0;
    let rDiag = 0;
    let rJump = 0;
    let rCenter = 0;
    for (const m of recent) {
      const denom = (m.atk || 0) + (m.def || 0);
      rAtk += denom > 0 ? (m.atk || 0) / denom : 0.5;
      if (m.bestDir === 2 || m.bestDir === 3) rDiag++;
      if (m.bestDir >= 0 && m.bestDir < 4) live.dirCounts[m.bestDir] += 2; // live moves weigh double
      if (m.isJump) rJump++;
      rCenter += m.centerNorm ?? 0.5;
    }
    const n = recent.length;
    live.games = Math.max(live.games || 0, Math.min(6, Math.ceil(liveMoves.length / 2)));
    live.atkRatio = (live.atkRatio ?? 0.5) * 0.45 + (rAtk / n) * 0.55;
    live.diagBias = (live.diagBias ?? 0.5) * 0.45 + (rDiag / n) * 0.55;
    live.jumpBias = (live.jumpBias ?? 0.2) * 0.45 + (rJump / n) * 0.55;
    live.centerBias = (live.centerBias ?? 0.5) * 0.5 + (rCenter / n) * 0.5;
    return live;
  }

  function diagnoseAndLearnLoss(memory, matchHistory, winCells, size, winLength) {
    // Post-loss autopsy: determines WHY the 5 sisters lost and stores a lasting tactical lesson.
    const mem = memory && typeof memory === 'object' ? memory : defaultCouncilMemory();
    const dirNames = ['dọc', 'ngang', 'chéo chính', 'chéo phụ'];
    let winDir = -1;
    let hadSplit = false;
    let hadFork = false;
    let hadHub = false;
    let turningPoint = null;

    // 1. Identify winning direction
    if (Array.isArray(winCells) && winCells.length >= 2) {
      const dr = Math.sign(winCells[1][0] - winCells[0][0]);
      const dc = Math.sign(winCells[1][1] - winCells[0][1]);
      for (let d = 0; d < 4; d++) {
        if ((DIRS[d][0] === dr && DIRS[d][1] === dc) || (DIRS[d][0] === -dr && DIRS[d][1] === -dc)) {
          winDir = d;
          break;
        }
      }
      // Record relative danger offsets from the winning line center
      const midCell = winCells[Math.floor(winCells.length / 2)];
      const offsets = mem.dangerOffsets && typeof mem.dangerOffsets === 'object' ? mem.dangerOffsets : {};
      for (const [wr, wc] of winCells) {
        const key = `${wr - midCell[0]},${wc - midCell[1]}`;
        offsets[key] = (offsets[key] || 0) + 1;
      }
      const entries = Object.entries(offsets);
      if (entries.length > 12) {
        entries.sort((a, b) => b[1] - a[1]);
        mem.dangerOffsets = Object.fromEntries(entries.slice(0, 12));
      } else {
        mem.dangerOffsets = offsets;
      }
    }

    // 2. Replay lightweight history to spot split moves, fork setup, or missed block
    if (Array.isArray(matchHistory) && matchHistory.length > 0) {
      const sim = createBoard(size);
      for (let i = 0; i < matchHistory.length; i++) {
        const step = matchHistory[i];
        const prev = i > 0 ? matchHistory[i - 1] : null;
        if (step.player === 1) {
          // Check if the human's move created a fork / open-3 / split threat right after the bot's move
          const isFork = isFourThreeFork(sim, winLength, 1, step.r, step.c);
          if (isFork && !turningPoint) {
            hadFork = true;
            turningPoint = prev ? prev.moveIndex + 1 : i + 1;
          }
          if (step.isJump) hadSplit = true;
          if ((step.activeDirs || 0) >= 2 && !hadHub && i >= Math.max(0, matchHistory.length - 8)) {
            hadHub = true;
            if (!turningPoint) turningPoint = i + 1;
          }
        }
        sim[step.r][step.c] = step.player;
      }
    }

    mem.losses = (mem.losses || 0) + 1;
    mem.dirPenalty = Array.isArray(mem.dirPenalty) && mem.dirPenalty.length === 4 ? mem.dirPenalty : [0, 0, 0, 0];
    if (winDir >= 0) mem.dirPenalty[winDir] = Math.min(3, (mem.dirPenalty[winDir] || 0) + 1);
    if (hadFork) mem.forkCaution = Math.min(1, (mem.forkCaution || 0) + 0.35);
    if (hadHub) mem.hubCaution = Math.min(1, (mem.hubCaution || 0) + 0.3);
    if (hadSplit) mem.splitCaution = Math.min(1, (mem.splitCaution || 0) + 0.25);

    const reasons = [];
    if (hadFork) reasons.push('bỏ lọt bẫy nước đôi (4-3 / fork)');
    if (hadHub) reasons.push('chưa chặn sớm tâm giao cắt đa hướng');
    if (hadSplit) reasons.push('bị đánh lệch nhịp kiểu chừa lỗ (X _ X)');
    if (reasons.length === 0) reasons.push('mất quyền kiểm soát thế trận cuối');
    const dirTxt = winDir >= 0 ? ` theo đường ${dirNames[winDir]}` : '';
    const turnTxt = turningPoint ? ` (bước ngoặt quanh nước ${turningPoint})` : '';
    mem.lastLesson = `Thua${dirTxt} do ${reasons.join(', ')}${turnTxt}. Đã tăng cảnh giác phòng thủ & kiểm tra bẫy!`;
    return mem;
  }

  function pickFiveSistersMove(board, winLength, botPlayer, rng, strategy, playerProfile, councilMemory, liveHumanMoves) {
    // Deep 5-sister council: 5 analytical lenses + live in-match adaptation + lessons learned from past losses.
    const rand = rng || Math.random;
    const mode = strategy === 'super_defense' || strategy === 'strong_attack' ? strategy : 'balanced';
    const human = botPlayer === 1 ? 2 : 1;
    const size = board.length;
    const cands = getCandidates(board, 2);
    if (cands.length === 0) return null;
    if (cands.length === 1) return cands[0];

    const mem = councilMemory && typeof councilMemory === 'object' ? councilMemory : defaultCouncilMemory();
    const effectiveProfile = buildLiveProfile(playerProfile, liveHumanMoves);

    // Measure live momentum: if the player is building immediate pressure RIGHT NOW, tighten defense mid-match.
    let recentDanger = 0;
    if (Array.isArray(liveHumanMoves)) {
      for (const lm of liveHumanMoves.slice(-3)) {
        if ((lm.atk || 0) >= 20000) recentDanger += 0.2;
      }
    }
    const forkBoost = (mem.forkCaution || 0) * 0.4 + Math.min(0.4, recentDanger);
    const hubBoost = (mem.hubCaution || 0) * 0.3;

    const deadline = Date.now() + (size >= 20 ? 520 : 480);

    // 1. Immediate win & immediate block
    const winMove = findWinningMove(board, winLength, botPlayer);
    if (winMove) return winMove;
    const blockMove = findWinningMove(board, winLength, human);
    if (blockMove) return blockMove;

    // 2. Deeper 4-ply forced win / 4-3 fork search (verifies best real block, not blind step!).
    const my43 = findFourThreeMove(board, winLength, botPlayer);
    const hum43 = findFourThreeMove(board, winLength, human);
    if (mode === 'super_defense' || forkBoost >= 0.35) {
      if (hum43) return findBestBlockForThreat(board, winLength, human, hum43, deadline);
      if (my43) return my43;
      const stopHumanVcf = findForcedWin(board, winLength, human, 4, deadline);
      if (stopHumanVcf) return findBestBlockForThreat(board, winLength, human, stopHumanVcf, deadline);
      const myVcf = findForcedWin(board, winLength, botPlayer, 4, deadline);
      if (myVcf) return myVcf;
    } else {
      if (my43) return my43;
      if (hum43) return findBestBlockForThreat(board, winLength, human, hum43, deadline);
      const myVcf = findForcedWin(board, winLength, botPlayer, 4, deadline);
      if (myVcf) return myVcf;
      const stopHumanVcf = findForcedWin(board, winLength, human, 4, deadline);
      if (stopHumanVcf) return findBestBlockForThreat(board, winLength, human, stopHumanVcf, deadline);
    }

    // 3. Immediately seize an unblocked open-(K-1) or neutralize the player's open-(K-1).
    const myOpenFour = winLength >= 4 ? findStrongOpenThreat(board, winLength, botPlayer, winLength - 1) : null;
    const humOpenFour = winLength >= 4 ? findStrongOpenThreat(board, winLength, human, winLength - 1) : null;
    if (mode === 'super_defense') {
      if (humOpenFour) return humOpenFour;
      if (myOpenFour) return myOpenFour;
    } else {
      if (myOpenFour) return myOpenFour;
      if (humOpenFour) return humOpenFour;
    }

    // 4. Upgraded player-move prediction blended with live in-match habits!
    const predictedHuman = predictPlayerMove(board, winLength, human, effectiveProfile);

    const atkBias = mode === 'strong_attack' ? 1.55 : mode === 'super_defense' ? 1.12 : 1.24;
    const defBias = (mode === 'super_defense' ? 1.62 : mode === 'strong_attack' ? 1.08 : 1.26) + forkBoost * 0.45 + hubBoost * 0.35;
    const poolSize = size <= 3 ? 9 : size <= 5 ? 12 : 12;
    const pool = smartRankedMoves(board, winLength, botPlayer, atkBias, defBias, poolSize);
    const depth = size <= 3 ? 9 : size <= 5 ? 5 : 5;
    const branch = size <= 3 ? 9 : size <= 5 ? 8 : 7;
    const perMoveBudget = Math.max(30, Math.floor(Math.max(120, deadline - Date.now()) / pool.length));

    const yotsubaW = mode === 'strong_attack' ? 1.2 : mode === 'super_defense' ? 0.9 : 1.0;
    const ninoW = mode === 'strong_attack' ? 1.6 : mode === 'super_defense' ? 0.95 : 1.15;
    const mikuW = (mode === 'super_defense' ? 1.75 : mode === 'strong_attack' ? 0.95 : 1.2) + forkBoost * 0.5;
    const itsukiW = 1.0;
    const ichikaW = (mode === 'strong_attack' ? 1.35 : mode === 'super_defense' ? 1.25 : 1.3) + hubBoost * 0.35;

    let best = pool[0];
    let bestTotal = -Infinity;

    for (const m of pool) {
      const moveDeadline = Math.min(deadline, Date.now() + perMoveBudget);

      // Yotsuba lens: tempo & contested winning windows created
      const yotsubaScore = countUnblockedWindows(board, winLength, botPlayer, m.r, m.c) * 4;

      // Extra caution along directions that previously beat the 5 sisters (learned from past losses!).
      let lessonBonus = 0;
      const dp = mem.dirPenalty || [0, 0, 0, 0];
      for (let d = 0; d < 4; d++) {
        if (!dp[d]) continue;
        const [dr, dc] = DIRS[d];
        const nearEnemy =
          (inBounds(size, m.r + dr, m.c + dc) && board[m.r + dr][m.c + dc] === human) ||
          (inBounds(size, m.r - dr, m.c - dc) && board[m.r - dr][m.c - dc] === human);
        if (nearEnemy) lessonBonus += dp[d] * 180;
      }

      board[m.r][m.c] = botPlayer;

      // Itsuki lens: deep alpha-beta verification (depth 5!)
      const itsukiScore = smartMinimax(board, winLength, depth - 1, -Infinity, Infinity, false, botPlayer, branch, moveDeadline);

      // Nino lens: immediate offensive threat pressure created by placing (r, c)
      const myThreats = findImmediateThreatsList(board, winLength, botPlayer, 2).length;
      const ninoScore = myThreats * 12000 + m.atk * 0.045;

      // Miku lens: defense suppression — check how weak the player's strongest threat becomes after our move
      const humBest = findWinningMove(board, winLength, human) || (() => {
        const t = smartRankedMoves(board, winLength, human, 1.2, 0.9, 1);
        return t.length ? [t[0].r, t[0].c] : null;
      })();
      let mikuScore = m.def * 0.055;
      if (humBest) {
        const humMaxThreat = gapPatternScoreAt(board, winLength, human, humBest[0], humBest[1]);
        mikuScore -= humMaxThreat * (mode === 'super_defense' ? 0.14 : mode === 'strong_attack' ? 0.06 : 0.09);
      }

      // Ichika lens: fork & player-prediction counterplay + subtle diagonal trap potential
      let ichikaScore = lessonBonus;
      if (predictedHuman && m.r === predictedHuman[0] && m.c === predictedHuman[1]) {
        ichikaScore += mode === 'super_defense' ? 1400 : mode === 'strong_attack' ? 420 : 850;
      }
      if (size >= 5) {
        const diagNeighbors =
          (inBounds(size, m.r - 1, m.c - 1) && board[m.r - 1][m.c - 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r + 1, m.c + 1) && board[m.r + 1][m.c + 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r - 1, m.c + 1) && board[m.r - 1][m.c + 1] === botPlayer ? 1 : 0) +
          (inBounds(size, m.r + 1, m.c - 1) && board[m.r + 1][m.c - 1] === botPlayer ? 1 : 0);
        ichikaScore += diagNeighbors * 75;
      }

      board[m.r][m.c] = 0;

      const total =
        itsukiScore * itsukiW +
        yotsubaScore * yotsubaW +
        ninoScore * ninoW +
        mikuScore * mikuW +
        ichikaScore * ichikaW +
        (rand() - 0.5) * 12;

      if (total > bestTotal) {
        bestTotal = total;
        best = m;
      }
    }
    return [best.r, best.c];
  }

  const api = {
    createBoard,
    checkWin,
    pickBotMove,
    pickFiveSistersMove,
    predictPlayerMove,
    findForcedWin,
    defaultPlayerProfile,
    defaultCouncilMemory,
    buildLiveProfile,
    diagnoseAndLearnLoss,
    analyzeHumanMove,
    learnFromMatch,
    getCandidates,
    hasImmediateWin
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NAKANO_AI = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
