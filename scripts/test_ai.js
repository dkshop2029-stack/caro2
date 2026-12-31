/* Self-check tests for Gomoku win detection & all 5 sister AI personalities. */
const assert = require('assert');
const { MODES, SISTERS } = require('../js/data.js');
const {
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
  learnFromMatch
} = require('../js/ai.js');

// 1. Check win detection on all 4 board modes & all 4 directions
for (const mode of MODES) {
  const { size, winLength } = mode;
  // Horizontal
  let b = createBoard(size);
  for (let c = 0; c < winLength; c++) b[0][c] = 1;
  assert.strictEqual(checkWin(b, winLength).winner, 1, `horiz win failed on ${mode.id}`);

  // Vertical
  b = createBoard(size);
  for (let r = 0; r < winLength; r++) b[r][0] = 2;
  assert.strictEqual(checkWin(b, winLength).winner, 2, `vert win failed on ${mode.id}`);

  // Diagonal down-right
  b = createBoard(size);
  for (let k = 0; k < winLength; k++) b[k][k] = 1;
  assert.strictEqual(checkWin(b, winLength).winner, 1, `diag1 win failed on ${mode.id}`);

  // Diagonal down-left
  b = createBoard(size);
  for (let k = 0; k < winLength; k++) b[k][winLength - 1 - k] = 2;
  assert.strictEqual(checkWin(b, winLength).winner, 2, `diag2 win failed on ${mode.id}`);

  // Incomplete line should NOT win
  b = createBoard(size);
  for (let c = 0; c < winLength - 1; c++) b[1][c] = 1;
  assert.strictEqual(checkWin(b, winLength), null, `false win on ${mode.id}`);
}

// 2. Check draw detection on 3x3
const drawBoard = [
  [1, 2, 1],
  [1, 2, 2],
  [2, 1, 1]
];
assert.strictEqual(checkWin(drawBoard, 3).winner, 0, 'draw detection failed');

// 3. Verify all 5 sisters return legal moves on all 4 modes
const deterministicRng = () => 0.4;
for (const sister of SISTERS) {
  for (const mode of MODES) {
    const b = createBoard(mode.size);
    const mid = Math.floor(mode.size / 2);
    b[mid][mid] = 1;
    const move = pickBotMove(b, mode.winLength, sister.aiStyle, 2, deterministicRng);
    assert(Array.isArray(move) && move.length === 2, `${sister.id} returned invalid move on ${mode.id}`);
    const [r, c] = move;
    assert(r >= 0 && c >= 0 && r < mode.size && c < mode.size, `${sister.id} move out of bounds on ${mode.id}`);
    assert.strictEqual(b[r][c], 0, `${sister.id} played on occupied cell on ${mode.id}`);
  }
}

// 4. Hard/Hardest/Cunning must block immediate loss and take immediate win
for (const style of ['hard', 'hardest', 'cunning']) {
  const bWin = [
    [2, 2, 0],
    [1, 1, 0],
    [0, 0, 0]
  ];
  assert.deepStrictEqual(pickBotMove(bWin, 3, style, 2, deterministicRng), [0, 2], `${style} missed immediate win`);

  const bBlock = [
    [1, 1, 0],
    [2, 0, 0],
    [0, 0, 0]
  ];
  assert.deepStrictEqual(pickBotMove(bBlock, 3, style, 2, deterministicRng), [0, 2], `${style} missed immediate block`);
}

// 5. Ichika (cunning) should grab a fork creating two simultaneous threats on 5x5 (win=4)
const forkBoard = createBoard(5);
forkBoard[2][1] = 2;
forkBoard[2][3] = 2;
forkBoard[1][2] = 2;
forkBoard[3][2] = 2;
// Placing at (2,2) creates horizontal AND vertical threats simultaneously.
const ichikaMove = pickBotMove(forkBoard, 4, 'cunning', 2, deterministicRng);
assert.deepStrictEqual(ichikaMove, [2, 2], 'ichika should seize obvious double-threat center');

// 6. Five Sisters Secret Council (all 3 strategies: balanced, super_defense, strong_attack)
for (const strat of ['balanced', 'super_defense', 'strong_attack']) {
  for (const mode of MODES) {
    const b = createBoard(mode.size);
    const mid = Math.floor(mode.size / 2);
    b[mid][mid] = 1;
    const mv = pickFiveSistersMove(b, mode.winLength, 2, deterministicRng, strat);
    assert(Array.isArray(mv) && mv.length === 2, `five_sisters(${strat}) invalid move on ${mode.id}`);
    assert(b[mv[0]][mv[1]] === 0, `five_sisters(${strat}) played occupied cell on ${mode.id}`);
  }
  assert.deepStrictEqual(
    pickFiveSistersMove([[2, 2, 0], [1, 1, 0], [0, 0, 0]], 3, 2, deterministicRng, strat),
    [0, 2],
    `five_sisters(${strat}) missed immediate win`
  );
  assert.deepStrictEqual(
    pickFiveSistersMove([[1, 1, 0], [2, 0, 0], [0, 0, 0]], 3, 2, deterministicRng, strat),
    [0, 2],
    `five_sisters(${strat}) missed immediate block`
  );
  assert.deepStrictEqual(
    pickFiveSistersMove(forkBoard, 4, 2, deterministicRng, strat),
    [2, 2],
    `five_sisters(${strat}) should seize double-threat fork`
  );
}

// 7. Split/gap threat detection & player-move prediction (X _ X X on 10x10 / 20x20, win=5)
const gapBoard = createBoard(20);
gapBoard[10][8] = 1;
gapBoard[10][9] = 1;
gapBoard[10][11] = 1;
gapBoard[10][12] = 1;
// Placing at (10,10) wins immediately for player 1 -> predictPlayerMove & Ichika & Five Sisters MUST catch (10,10)!
assert.deepStrictEqual(predictPlayerMove(gapBoard, 5, 1), [10, 10], 'predictPlayerMove missed split winning move');
assert.deepStrictEqual(pickBotMove(gapBoard, 5, 'cunning', 2, deterministicRng), [10, 10], 'ichika missed split block');
assert.deepStrictEqual(pickFiveSistersMove(gapBoard, 5, 2, deterministicRng, 'balanced'), [10, 10], 'five_sisters missed split block');

// 8. Forced win-in-2 (VCF / fork setup) & speed check on crowded 20x20 and 25x25 boards
const vcfBoard = createBoard(5);
vcfBoard[2][1] = 2;
vcfBoard[2][3] = 2;
vcfBoard[1][2] = 2;
vcfBoard[3][2] = 2;
assert.deepStrictEqual(findForcedWin(vcfBoard, 4, 2, 2, Date.now() + 200), [2, 2], 'findForcedWin missed fork center');

for (const mode of MODES.slice(2)) {
  const b = createBoard(mode.size);
  const mid = Math.floor(mode.size / 2);
  for (let i = -3; i <= 3; i++) {
    b[mid][mid + i] = i % 2 === 0 ? 1 : 2;
    b[mid + 1][mid + i] = i % 2 === 0 ? 2 : 1;
  }
  const t0 = Date.now();
  const mIchika = pickBotMove(b, mode.winLength, 'cunning', 2, deterministicRng);
  const dtIchika = Date.now() - t0;
  const t1 = Date.now();
  const mFive = pickFiveSistersMove(b, mode.winLength, 2, deterministicRng, 'strong_attack');
  const dtFive = Date.now() - t1;
  assert(b[mIchika[0]][mIchika[1]] === 0 && b[mFive[0]][mFive[1]] === 0, 'master move occupied');
  assert(dtIchika < 800 && dtFive < 800, `master AI too slow on ${mode.id}: ${dtIchika}ms / ${dtFive}ms`);
  console.log(`PERF ${mode.id}: ichika=${dtIchika}ms, five_sisters=${dtFive}ms`);
}

// 9. Verify player habit learner updates profile and adapts predictions
let prof = defaultPlayerProfile();
const learnBoard = createBoard(20);
learnBoard[10][10] = 1;
const movesRec = [
  analyzeHumanMove(learnBoard, 5, 1, 11, 11, 0, [10, 10]),
  analyzeHumanMove(learnBoard, 5, 1, 12, 12, 1, [10, 10])
];
prof = learnFromMatch(prof, movesRec, 20, 5);
assert.strictEqual(prof.games, 1, 'profile games count did not increment');
assert(prof.diagBias > 0.4, 'profile should detect diagonal habit');
assert(prof.openings['1,1'] >= 1, 'profile should store opening offset');
const predLearned = predictPlayerMove(learnBoard, 5, 1, prof);
assert(Array.isArray(predLearned) && learnBoard[predLearned[0]][predLearned[1]] === 0, 'learned prediction invalid');

// 10. Verify live in-match adaptation & post-loss autopsy (councilMemory)
const liveP = buildLiveProfile(defaultPlayerProfile(), movesRec);
assert(liveP.games >= 1 && liveP.dirCounts[2] > 0, 'buildLiveProfile did not track live diagonal moves');
let mem = defaultCouncilMemory();
const lossHist = [
  { player: 1, r: 10, c: 10, moveIndex: 0, isJump: false, activeDirs: 1 },
  { player: 2, r: 11, c: 9, moveIndex: 1 },
  { player: 1, r: 11, c: 11, moveIndex: 2, isJump: false, activeDirs: 2 },
  { player: 2, r: 10, c: 8, moveIndex: 3 },
  { player: 1, r: 12, c: 12, moveIndex: 4, isJump: false, activeDirs: 2 },
  { player: 2, r: 9, c: 9, moveIndex: 5 },
  { player: 1, r: 13, c: 13, moveIndex: 6, isJump: false, activeDirs: 2 },
  { player: 2, r: 8, c: 8, moveIndex: 7 },
  { player: 1, r: 14, c: 14, moveIndex: 8, isJump: false, activeDirs: 2 }
];
mem = diagnoseAndLearnLoss(mem, lossHist, [[10,10],[11,11],[12,12],[13,13],[14,14]], 20, 5);
assert.strictEqual(mem.losses, 1, 'councilMemory losses did not increment');
assert(mem.dirPenalty[2] >= 1, 'councilMemory should record diag direction penalty');
assert(mem.lastLesson.includes('chéo'), 'councilMemory lesson should explain diagonal cause');
const mvAdapted = pickFiveSistersMove(createBoard(20), 5, 2, deterministicRng, 'balanced', prof, mem, movesRec);
assert(Array.isArray(mvAdapted) && mvAdapted.length === 2, 'adapted 5-sisters move invalid');

console.log('ALL AI SELF-CHECKS PASSED (' + SISTERS.length + ' sisters + five_sisters x 3 strategies x ' + MODES.length + ' modes + VCF/gap/live-learn/autopsy).');
