/* RIFTRUNNER EXPANSION ENGINE — additive upgrade
   Keeps the original game intact and extends its existing level generator.
*/
(function () {
  'use strict';

  const originalMk = mk;
  const originalStart = start;
  const originalWin = win;
  const originalUpd = upd;
  const originalMenu = menu;
  const originalLaunchStory = launchStory;
  const originalContinueGame = continueGame;
  const originalBeginStoryExpedition = beginStoryExpedition;
  const originalTogglePause = togglePause;

  // Expand every generated stage and each of the ten expedition regions.
  // Existing terrain, enemies, collectibles, checkpoints and boss arenas remain.
  mk = function (id) {
    const level = originalMk(id);
    const originalWidth = level.W || level.h.length;
    const extension = Math.max(36, Math.floor(originalWidth * 0.24));
    let floor = 11;
    for (let i = level.h.length - 1; i >= 0; i--) {
      if (level.h[i] < 99) { floor = level.h[i]; break; }
    }

    const startColumn = level.h.length;
    for (let i = 0; i < extension; i++) {
      const phase = i % 30;
      const col = startColumn + i;

      // Two carefully spaced traversal gaps with moving platforms.
      if ((phase >= 8 && phase <= 10) || (phase >= 22 && phase <= 23)) {
        level.h.push(99);
      } else {
        level.h.push(floor);
      }

      if (phase === 8) {
        const x = col * T;
        const y = (floor - 2) * T;
        level.pl.push({
          x, y, w: 72, h: 12, x0: x, x1: x + 24,
          dx: 1.1, m: 1, oy: y
        });
        for (let n = 0; n < 4; n++) {
          level.co.push({ x: x + 10 + n * 18, y: y - 18, got: 0 });
        }
      }

      if (phase === 22) {
        const x = col * T;
        const y = (floor - 2) * T;
        level.pl.push({
          x, y, w: 58, h: 12, x0: x, x1: x + 6,
          dx: 0.8, m: 1, oy: y
        });
      }

      // Optional elevated route with a small collectible trail.
      if (phase === 14) {
        const x = col * T;
        const y = (floor - 3) * T;
        level.pl.push({ x, y, w: 3 * T, h: 12, oy: y, fv: 0 });
        for (let n = 0; n < 3; n++) {
          level.co.push({ x: x + 16 + n * 28, y: y - 20, got: 0 });
        }
      }

      // Familiar platform hazards, reused in new combinations.
      if (phase === 18) {
        level.sp.push({ x: col * T + 4, y: floor * T - 20, w: 24, h: 20 });
      }

      // Longer coin trails reward exploring the expanded route.
      if (phase === 25 || phase === 26 || phase === 27) {
        level.co.push({
          x: col * T + 16,
          y: (floor - (phase === 26 ? 3 : 2)) * T,
          got: 0
        });
      }
    }

    level.W = level.h.length;
    const midX = (startColumn + Math.floor(extension * 0.48)) * T + 8;
    const lateX = (startColumn + Math.floor(extension * 0.84)) * T + 8;
    if (level.cp) {
      level.cp.push({ x: midX, y: floor * T });
      level.cp.push({ x: lateX, y: floor * T });
      level.cp.sort((a, b) => a.x - b.x);
    }

    if (level.goal) {
      level.goal.x = (level.W - 5) * T;
      level.goal.y = (floor - 3) * T;
    }
    return level;
  };

  // Required training: movement, double-jump timing and checkpoint use.
  let tutorialActive = false;
  let tutorialStartX = 0;
  let tutorialFlags = { move: false, doubleJump: false, checkpoint: false };
  const hud = document.createElement('div');
  hud.id = 'rr-expansion-hud';
  document.getElementById('w').appendChild(hud);

  const style = document.createElement('style');
  style.textContent =
    '#u{z-index:10}' +
    '#rr-expansion-hud{display:none;position:absolute;z-index:5;top:116px;left:50%;transform:translateX(-50%);width:min(610px,calc(100% - 24px));padding:12px 16px;border:1px solid #70d8ed;border-radius:14px;background:rgba(3,12,25,.94);box-shadow:0 12px 34px #000a;color:#eafaff;font:600 12px/1.5 Segoe UI,Arial,sans-serif;pointer-events:none;text-align:center}' +
    '#rr-expansion-hud strong{display:block;color:#8ff;font-size:14px;letter-spacing:.16em;margin-bottom:5px}' +
    '#rr-expansion-hud .rr-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:8px}' +
    '#rr-expansion-hud .rr-step{padding:7px 5px;border:1px solid #ffffff24;border-radius:8px;background:#ffffff09;color:#a8c0d0}' +
    '#rr-expansion-hud .rr-step.done{color:#aaffc8;border-color:#5be5a177;background:#1c795522}' +
    '@media(max-width:560px){#rr-expansion-hud{top:94px;font-size:10px;padding:8px}#rr-expansion-hud .rr-steps{gap:4px}}';
  document.head.appendChild(style);

  function renderTutorial() {
    if (!tutorialActive || st !== 'play') {
      hud.style.display = 'none';
      return;
    }
    hud.style.display = 'block';
    const items = [
      ['MOVE', 'Move at least 100 px', tutorialFlags.move],
      ['DOUBLE JUMP', 'Jump, then jump again in mid-air', tutorialFlags.doubleJump],
      ['CHECKPOINT', 'Reach the first glowing checkpoint', tutorialFlags.checkpoint]
    ];
    hud.innerHTML =
      '<strong>MANDATORY TRAINING · AHMED</strong>' +
      'Complete all three lessons, then finish the training stage to unlock the expedition.' +
      '<div class="rr-steps">' +
      items.map(item =>
        '<div class="rr-step ' + (item[2] ? 'done' : '') + '">' +
        (item[2] ? '✓ ' : '○ ') + item[0] + '<br>' + item[1] +
        '</div>'
      ).join('') +
      '</div>';
  }

  function startTutorial() {
    tutorialActive = true;
    tutorialFlags = { move: false, doubleJump: false, checkpoint: false };
    S.tutorialInProgress = 1;
    originalStart(0);
    tutorialStartX = p.x;
    save();
    renderTutorial();
  }

  // A new game always begins with the training stage.
  launchStory = function () {
    if (pendingMode === 'continue' && S.tutorialComplete) {
      originalLaunchStory();
      return;
    }
    if (pendingMode === 'continue' && !S.tutorialComplete) {
      startTutorial();
      return;
    }
    st = 'intro';
    ui(
      '<div class="menu-shell simple-menu">' +
      '<div class="menu-top"><span>CHAPTER 01</span><span>THE LAST BEACON</span></div>' +
      '<h2>TRAIN BEFORE THE EXPEDITION</h2>' +
      '<p class="menu-desc">Learn Ahmed’s movement, master the double jump and activate a checkpoint. This training stage is required before the ten-region Rift Expedition opens.</p>' +
      '<div class="menu-actions simple-actions">' +
      '<button class="g" onclick="startTutorial()">START REQUIRED TRAINING</button>' +
      '<button class="small-action" onclick="menu()">BACK</button>' +
      '</div></div>'
    );
  };

  continueGame = function () {
    if (!S.tutorialComplete) {
      startTutorial();
      return;
    }
    originalContinueGame();
  };

  // Do not allow level selection to bypass the required training.
  start = function (id) {
    if (!S.tutorialComplete && !tutorialActive) {
      startTutorial();
      return;
    }
    originalStart(id);
  };

  beginStoryExpedition = function () {
    if (!S.tutorialComplete) {
      startTutorial();
      return;
    }
    originalBeginStoryExpedition();
  };

  upd = function () {
    originalUpd();
    if (!tutorialActive || st !== 'play' || !p) {
      renderTutorial();
      return;
    }
    if (p.x - tutorialStartX >= 100) tutorialFlags.move = true;
    if ((p.jmp || 0) >= 2) tutorialFlags.doubleJump = true;
    if ((cpi || 0) >= 1) tutorialFlags.checkpoint = true;
    renderTutorial();
  };

  win = function () {
    if (!tutorialActive) {
      originalWin();
      return;
    }

    if (!tutorialFlags.move || !tutorialFlags.doubleJump || !tutorialFlags.checkpoint) {
      toast('TRAINING REQUIRED · COMPLETE ALL THREE LESSONS');
      renderTutorial();
      return;
    }

    tutorialActive = false;
    S.tutorialComplete = 1;
    S.tutorialInProgress = 0;
    S.s[0] = Math.max(S.s[0] || 0, 1);
    S.b[0] = Math.max(S.b[0] || 0, 1);
    S.c = (S.c || 0) + (coins || 0);
    S.k = (S.k || 0) + (kills || 0);
    S.resume = null;
    save();
    hud.style.display = 'none';
    st = 'tutorialComplete';
    ui(
      '<div class="menu-shell simple-menu">' +
      '<div class="menu-top"><span>RIFTRUNNER</span><span>TRAINING COMPLETE</span></div>' +
      '<h2>THE RIFT IS WAITING</h2>' +
      '<p class="menu-desc">Ahmed is ready. All ten regions are now open for the main expedition. Your training progress has been saved.</p>' +
      '<div class="menu-actions simple-actions">' +
      '<button class="g" onclick="beginStoryExpedition()">ENTER THE RIFT EXPEDITION</button>' +
      '<button class="small-action" onclick="menu()">MAIN MENU</button>' +
      '</div></div>'
    );
  };

  menu = function () {
    if (tutorialActive) {
      tutorialActive = false;
      S.tutorialInProgress = 1;
      save();
    }
    hud.style.display = 'none';
    originalMenu();
  };

  togglePause = function () {
    originalTogglePause();
    renderTutorial();
  };

  // Clear tutorial overlay if the window loses focus; the game keeps its save.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) hud.style.display = 'none';
    else renderTutorial();
  });

  // If an older save predates training, it remains compatible and simply receives
  // the required training gate before entering the main expedition.
  if (S.tutorialComplete) S.tutorialInProgress = 0;
})();