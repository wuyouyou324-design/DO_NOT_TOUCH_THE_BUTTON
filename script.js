// DO NOT CLICK THE BUTTON
// Complete 10-Stage Meta-Game Logic & Patient Player Path

// Global state model
const defaultState = {
  stage: 1,
  clicks: 0,
  attempts: 0,
  trustLevel: 100,
  stageProgress: {} // To store stage-specific information, e.g. runaways, countdowns, etc.
};

let state = { ...defaultState };

// Retrieve DOM elements
const statsPanel = document.getElementById("statsPanel");
const statClicks = document.getElementById("statClicks");
const statTrust = document.getElementById("statTrust");
const stageContent = document.getElementById("stageContent");
const footerResetBtn = document.getElementById("footerResetBtn");

// Initialize state from localStorage
function initGame() {
  const savedState = localStorage.getItem("dont_click_button_state");
  if (savedState) {
    try {
      state = JSON.parse(savedState);
      if (typeof state.stage !== 'number') state.stage = 1;
      if (typeof state.clicks !== 'number') state.clicks = 0;
      if (typeof state.attempts !== 'number') state.attempts = 0;
      if (typeof state.trustLevel !== 'number') state.trustLevel = 100;
      if (!state.stageProgress) state.stageProgress = {};
    } catch (e) {
      state = { ...defaultState };
    }
  } else {
    state = { ...defaultState };
  }

  updateStatsUI();
  renderStage();
}

// Save state to localStorage
function saveGame() {
  localStorage.setItem("dont_click_button_state", JSON.stringify(state));
  updateStatsUI();
}

// Completely reset state
function resetGame() {
  // Retain achievement status from localStorage if present
  const isPatienceUnlocked = localStorage.getItem("dont_click_patience_achievement") === "true";

  state = {
    stage: 1,
    clicks: 0,
    attempts: 0,
    trustLevel: 100,
    stageProgress: {}
  };

  // Re-save state
  saveGame();

  // Keep the achievement intact
  if (isPatienceUnlocked) {
    localStorage.setItem("dont_click_patience_achievement", "true");
  }

  renderStage();
}

// Update stats header visual representation
function updateStatsUI() {
  const isPatienceUnlocked = localStorage.getItem("dont_click_patience_achievement") === "true";

  if (state.stage > 1 || isPatienceUnlocked) {
    statsPanel.classList.add("visible");
  } else {
    statsPanel.classList.remove("visible");
  }

  // Set click count and trust level
  statClicks.textContent = state.clicks;

  // Show special achievement badge in trust indicator if unlocked
  if (isPatienceUnlocked) {
    statTrust.textContent = `${state.trustLevel}% | Patient Player 🏆`;
  } else {
    statTrust.textContent = `${state.trustLevel}%`;
  }

  if (state.trustLevel <= 30) {
    statTrust.classList.add("highlight");
  } else {
    statTrust.classList.remove("highlight");
  }
}

// Common function to increment global clicks & attempts
function registerInteraction(isClick = true) {
  state.attempts++;
  if (isClick) {
    state.clicks++;
  }
  saveGame();
}

// Transition to a specified stage
function goToStage(stageNum) {
  state.stage = stageNum;
  state.stageProgress = {};
  saveGame();
  renderStage();
}

// Array to keep track of active interval/timeout IDs
let activeTimers = [];

function registerTimer(id, isInterval = false) {
  activeTimers.push({ id, isInterval });
}

function clearAllActiveTimers() {
  activeTimers.forEach(timer => {
    if (timer.isInterval) {
      clearInterval(timer.id);
    } else {
      clearTimeout(timer.id);
    }
  });
  activeTimers = [];
}

// Setup Footer reset click listener
footerResetBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to reset all progress and start over?")) {
    // Clear all including achievements
    localStorage.removeItem("dont_click_patience_achievement");
    resetGame();
  }
});

// Render dynamic stage content based on state.stage
function renderStage() {
  clearAllActiveTimers();

  switch (state.stage) {
    case 1: renderStage1(); break;
    case 2: renderStage2(); break;
    case 3: renderStage3(); break;
    case 4: renderStage4(); break;
    case 5: renderStage5(); break;
    case 6: renderStage6(); break;
    case 7: renderStage7(); break;
    case 8: renderStage8(); break;
    case 9: renderStage9(); break;
    case 10: renderStage10(); break;
    case 99: renderPatientEnding(); break; // Special Patient Player ending
    default:
      resetGame();
  }
}

/* ==========================================
   STAGE 1: THE HOOK & PATIENT PLAYER PATH
   ========================================== */
function renderStage1() {
  // Setup HTML
  stageContent.innerHTML = `
    <h1 class="stage-title" id="stage1Title">DON'T CLICK THIS BUTTON.</h1>
    <p class="stage-subtitle" id="stage1Sub" style="margin-top: -1.5rem; min-height: 1.5rem; color: var(--text-subtle);"></p>
    <button class="btn-main" id="stage1Btn">DO NOT CLICK</button>
  `;

  const btn = document.getElementById("stage1Btn");
  const sub = document.getElementById("stage1Sub");

  // Standard focus (let's keep visual focus state, but focus the button so screen readers read it)
  btn.focus();

  // Load existing timer progress if refreshing Stage 1
  let secondsElapsed = typeof state.stageProgress.secondsElapsed === 'number' ? state.stageProgress.secondsElapsed : 0;

  // Patient Player message timeline configuration
  const messages = [
    { time: 5, text: "You're still here." },
    { time: 10, text: "You haven't clicked it." },
    { time: 20, text: "Interesting. Most people click it by now." },
    { time: 30, text: "Fine. I'll wait." },
    { time: 38, text: "You know you can click it, right?" },
    { time: 45, text: "You are making this surprisingly difficult." },
    { time: 52, text: "Okay. You actually followed the instructions. Respect." }
  ];

  // Helper to update the subtitle based on current seconds elapsed
  const updateSubtitle = (sec) => {
    // Find the latest message that matches or has passed the elapsed time
    let currentText = "";
    for (let msg of messages) {
      if (sec >= msg.time) {
        currentText = msg.text;
      }
    }
    sub.textContent = currentText;
  };

  // Set initial text if resuming progress
  if (secondsElapsed > 0) {
    updateSubtitle(secondsElapsed);
  }

  // Tick the patience timer every second
  const patienceInterval = setInterval(() => {
    secondsElapsed++;
    state.stageProgress.secondsElapsed = secondsElapsed;
    saveGame();

    updateSubtitle(secondsElapsed);

    // After 58 seconds, trigger the special Patient Player Ending!
    if (secondsElapsed >= 58) {
      clearInterval(patienceInterval);

      // Save patience achievement
      localStorage.setItem("dont_click_patience_achievement", "true");
      goToStage(99); // Go to special Patient ending
    }
  }, 1000);
  registerTimer(patienceInterval, true);

  // Click handler: initiates the standard 10-stage game
  btn.addEventListener("click", (e) => {
    clearInterval(patienceInterval);
    registerInteraction(true);
    state.trustLevel = 95; // Initial trust hit!

    // Clear Stage 1 progress so they don't resume if they click and reload
    state.stageProgress = {};
    saveGame();

    stageContent.innerHTML = `
      <h1 class="stage-title">...You clicked it.</h1>
      <p class="stage-subtitle">I specifically requested that you don't.</p>
    `;

    const timeout = setTimeout(() => {
      goToStage(2);
    }, 2000);
    registerTimer(timeout, false);
  });
}

/* ==========================================
   PATIENT PLAYER SPECIAL ENDING
   ========================================== */
function renderPatientEnding() {
  // Hide standard stats header during Patient summary
  statsPanel.classList.remove("visible");

  stageContent.innerHTML = `
    <h1 class="stage-title" style="color: var(--primary-button);">PATIENT PLAYER</h1>
    <p class="stage-subtitle">You were told not to click it. And you didn't.</p>

    <div style="text-align: left; background-color: var(--panel-bg); border: 1px solid var(--border-color); border-radius: 8px; padding: 2rem; width: 100%; max-width: 440px; font-family: var(--font-mono); margin: 0 auto; animation: fadeIn 1s ease forwards;">
      <div style="font-weight: bold; color: var(--terminal-green); font-size: 1.1rem; text-align: center; margin-bottom: 1rem;">
        🏆 PATIENCE ACHIEVEMENT UNLOCKED
      </div>
      <div style="margin: 0.5rem 0; line-height: 1.5; color: var(--text-main); text-align: center;">
        "Respect."
      </div>
      <div style="margin: 1rem 0 0 0; color: var(--text-subtle); font-size: 0.85rem; text-align: center; line-height: 1.4;">
        You have proven that doing nothing can indeed be an intentional, noble, and extremely rewarding choice.
      </div>
    </div>

    <button class="btn-main pulse-animation" id="patientRestartBtn" style="margin-top: 1.5rem;">START OVER</button>
  `;

  const btn = document.getElementById("patientRestartBtn");
  btn.focus();

  btn.addEventListener("click", () => {
    resetGame();
  });
}

/* ==========================================
   STAGE 2: RELUCTANCE
   ========================================== */
function renderStage2() {
  stageContent.innerHTML = `
    <h1 class="stage-title">Please, I asked nicely. Don't do it again.</h1>
    <p class="stage-subtitle">We can still pretend the first one was an accident.</p>
    <button class="btn-main" id="stage2Btn">DO NOT CLICK</button>
  `;

  const btn = document.getElementById("stage2Btn");

  // Hover dodge: moves slightly on hover, but still clickable
  let moved = false;
  const dodgeHandler = () => {
    if (!moved) {
      btn.style.transform = "translate(50px, -20px)";
      moved = true;
    }
  };

  btn.addEventListener("mouseenter", dodgeHandler);
  btn.addEventListener("focus", dodgeHandler);

  btn.addEventListener("click", () => {
    registerInteraction(true);
    state.trustLevel = 90;

    stageContent.innerHTML = `
      <h1 class="stage-title">Unbelievable.</h1>
      <p class="stage-subtitle">Do you have an issue with authority?</p>
    `;

    const timeout = setTimeout(() => {
      goToStage(3);
    }, 2000);
    registerTimer(timeout, false);
  });
}

/* ==========================================
   STAGE 3: THE COUNTDOWN / WAIT
   ========================================== */
function renderStage3() {
  stageContent.innerHTML = `
    <h1 class="stage-title">Okay, let's make a deal.</h1>
    <p class="stage-subtitle">If you can wait 5 seconds without clicking, we can forget this ever happened.</p>
    <div class="timer-text" id="countdownTimer">5</div>
    <button class="btn-main" id="stage3Btn">I WANT TO CLICK</button>
  `;

  const timerEl = document.getElementById("countdownTimer");
  const btn = document.getElementById("stage3Btn");

  let timeLeft = 5;

  // Decrement countdown interval
  const countdownInterval = setInterval(() => {
    timeLeft--;
    if (timeLeft <= 0) {
      clearInterval(countdownInterval);
      stageContent.innerHTML = `
        <h1 class="stage-title">Incredible self-control!</h1>
        <p class="stage-subtitle">You actually listened. Let's move on...</p>
      `;
      state.trustLevel = 95; // Rewarded for waiting!
      saveGame();

      const timeout = setTimeout(() => {
        goToStage(4);
      }, 2000);
      registerTimer(timeout, false);
    } else {
      timerEl.textContent = timeLeft;
    }
  }, 1000);
  registerTimer(countdownInterval, true);

  // If they click the button, reset the timer and mock them
  btn.addEventListener("click", () => {
    registerInteraction(true);
    state.trustLevel = Math.max(10, state.trustLevel - 15);
    saveGame();

    // Add visual feedback
    stageContent.classList.add("shake-animation");
    setTimeout(() => {
      stageContent.classList.remove("shake-animation");
    }, 400);

    timeLeft = 5; // Reset timer
    timerEl.textContent = "5";
    timerEl.style.color = "var(--accent-color)";

    // Instantly show humorous text response
    const subtitles = [
      "Was that so hard? The timer restarted.",
      "Are your fingers twitching?",
      "No! Patience is a virtue!",
      "Tick, tock. Try again.",
      "Are you even trying to resist?"
    ];
    const randomSubtitle = subtitles[Math.floor(Math.random() * subtitles.length)];
    const subtitleEl = stageContent.querySelector(".stage-subtitle");
    if (subtitleEl) {
      subtitleEl.textContent = randomSubtitle;
    }
  });
}

/* ==========================================
   STAGE 4: THE RUNAWAY BUTTON
   ========================================== */
function renderStage4() {
  stageContent.innerHTML = `
    <h1 class="stage-title">Fine, if you won't listen, I will make it impossible.</h1>
    <p class="stage-subtitle" id="dodgeSubtitle">You cannot click what you cannot catch.</p>
    <div style="position: relative; width: 100%; height: 180px; margin-top: 1.5rem;" id="runawayArea">
      <button class="btn-main" id="stage4Btn" style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); transition: left 0.25s cubic-bezier(0.25, 0.8, 0.25, 1), top 0.25s cubic-bezier(0.25, 0.8, 0.25, 1);">DO NOT CLICK</button>
    </div>
  `;

  const btn = document.getElementById("stage4Btn");
  const area = document.getElementById("runawayArea");
  const subtitle = document.getElementById("dodgeSubtitle");

  let dodgeCount = 0;
  const maxDodges = 5;

  const dodge = () => {
    if (dodgeCount < maxDodges) {
      dodgeCount++;
      registerInteraction(false); // Register attempt but not actual click

      // Calculate random positions within the bounding box
      const areaWidth = area.clientWidth;
      const areaHeight = area.clientHeight;
      const btnWidth = btn.clientWidth || 150;
      const btnHeight = btn.clientHeight || 50;

      // Ensure button stays fully visible within runawayArea bounds
      const minX = btnWidth / 2;
      const maxX = areaWidth - (btnWidth / 2);
      const minY = btnHeight / 2;
      const maxY = areaHeight - (btnHeight / 2);

      const randomX = Math.random() * (maxX - minX) + minX;
      const randomY = Math.random() * (maxY - minY) + minY;

      // Update position with percentage to remain responsive
      const pctX = (randomX / areaWidth) * 100;
      const pctY = (randomY / areaHeight) * 100;

      btn.style.left = `${pctX}%`;
      btn.style.top = `${pctY}%`;
      btn.style.transform = `translate(-50%, -50%)`;

      // Update subtitle hints based on chase
      if (dodgeCount === 1) {
        subtitle.textContent = "Too slow!";
      } else if (dodgeCount === 2) {
        subtitle.textContent = "Over here!";
      } else if (dodgeCount === 3) {
        subtitle.textContent = "Getting warmer, but still no.";
      } else if (dodgeCount === 4) {
        subtitle.textContent = "Okay, I'm actually getting tired...";
      } else if (dodgeCount === maxDodges) {
        subtitle.textContent = "*huff puff* Okay, fine... static mode engaged.";
        btn.style.left = "50%";
        btn.style.top = "50%";
        btn.textContent = "CLICK ME (Tired)";
      }
    }
  };

  btn.addEventListener("mouseenter", dodge);
  btn.addEventListener("focus", dodge);

  btn.addEventListener("click", () => {
    if (dodgeCount >= maxDodges) {
      registerInteraction(true);
      state.trustLevel = 75;

      stageContent.innerHTML = `
        <h1 class="stage-title">Victory!</h1>
        <p class="stage-subtitle">You defeated a tired CSS container. Truly heroic.</p>
      `;

      const timeout = setTimeout(() => {
        goToStage(5);
      }, 2000);
      registerTimer(timeout, false);
    }
  });
}

/* ==========================================
   STAGE 5: THE ILLUSION OF CHOICE
   ========================================== */
function renderStage5() {
  stageContent.innerHTML = `
    <h1 class="stage-title">Let's try a different approach.</h1>
    <p class="stage-subtitle">I have provided a perfectly safe alternative button.</p>
    <div class="button-row">
      <button class="btn-secondary" id="stage5Safe">CLICK ME</button>
      <button class="btn-main" id="stage5Danger">DON'T CLICK ME</button>
    </div>
  `;

  const safeBtn = document.getElementById("stage5Safe");
  const dangerBtn = document.getElementById("stage5Danger");

  // Interaction with the "Safe" option makes it shrink, disappear, or become hilarious
  let clicksOnSafe = 0;
  safeBtn.addEventListener("click", () => {
    registerInteraction(false); // Counts as action
    clicksOnSafe++;

    if (clicksOnSafe === 1) {
      safeBtn.textContent = "NOT THIS ONE";
      safeBtn.style.transform = "scale(0.85)";
    } else if (clicksOnSafe === 2) {
      safeBtn.textContent = "STOP CLICKING THIS";
      safeBtn.style.transform = "scale(0.7)";
    } else if (clicksOnSafe >= 3) {
      safeBtn.style.display = "none";
      const sub = stageContent.querySelector(".stage-subtitle");
      if (sub) sub.textContent = "Well, look at that. Your choice has dissolved.";
    }
  });

  // Danger button advance
  dangerBtn.addEventListener("click", () => {
    registerInteraction(true);
    state.trustLevel = 60;

    stageContent.innerHTML = `
      <h1 class="stage-title">Of course.</h1>
      <p class="stage-subtitle">You chose the forbidden fruit. Classic human behavior.</p>
    `;

    const timeout = setTimeout(() => {
      goToStage(6);
    }, 2000);
    registerTimer(timeout, false);
  });
}

/* ==========================================
   STAGE 6: THE HIDDEN BUTTON
   ========================================== */
function renderStage6() {
  stageContent.innerHTML = `
    <h1 class="stage-title">There. It is gone.</h1>
    <p class="stage-subtitle" style="font-size: 1.15rem; max-width: 480px;">
      There is absolutely <span class="secret-link" id="stage6Secret" role="button" tabindex="0">nothing</span> left to click here.
      Go home, close the tab, or read a book.
    </p>
  `;

  const secretLink = document.getElementById("stage6Secret");
  secretLink.focus();

  const clickHandler = (e) => {
    e.preventDefault();
    registerInteraction(true);
    state.trustLevel = 45;

    stageContent.innerHTML = `
      <h1 class="stage-title">Oh, clever!</h1>
      <p class="stage-subtitle">You parsed the vocabulary. High intellect achievement unlocked.</p>
    `;

    const timeout = setTimeout(() => {
      goToStage(7);
    }, 2000);
    registerTimer(timeout, false);
  };

  secretLink.addEventListener("click", clickHandler);
  secretLink.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      clickHandler(e);
    }
  });
}

/* ==========================================
   STAGE 7: THE KEYBOARD BYPASS
   ========================================== */
function renderStage7() {
  stageContent.innerHTML = `
    <h1 class="stage-title">Mouse control disabled.</h1>
    <p class="stage-subtitle">I've disconnected your clicks. To proceed, press any letter key to promise you'll stop.</p>
    <button class="btn-main" id="stage7Btn" style="pointer-events: none; opacity: 0.5;">CLICKS ARE DEAD</button>
  `;

  // Define named functions to allow clean unbinding
  const keyHandler = (e) => {
    if (e.key.length === 1 && e.key.match(/[a-zA-Z0-9]/)) {
      cleanupStage7();
      registerInteraction(true);
      state.trustLevel = 35;

      stageContent.innerHTML = `
        <h1 class="stage-title">Key registered.</h1>
        <p class="stage-subtitle">Technically, pressing keyboard keys is still clicking switch contacts. Gotcha.</p>
      `;

      const timeout = setTimeout(() => {
        goToStage(8);
      }, 2500);
      registerTimer(timeout, false);
    }
  };

  const clickFallback = (e) => {
    // Only intercept if we are on stage 7
    if (state.stage !== 7) return;

    cleanupStage7();
    registerInteraction(true);
    state.trustLevel = 35;

    stageContent.innerHTML = `
      <h1 class="stage-title">Touch registered.</h1>
      <p class="stage-subtitle">We accepted that screen tap. Let's move on.</p>
    `;

    const timeout = setTimeout(() => {
      goToStage(8);
    }, 2500);
    registerTimer(timeout, false);
  };

  function cleanupStage7() {
    document.removeEventListener("keydown", keyHandler);
    stageContent.removeEventListener("click", clickFallback);
  }

  // Bind key and screen click fallback
  document.addEventListener("keydown", keyHandler);
  stageContent.addEventListener("click", clickFallback);
}

/* ==========================================
   STAGE 8: SYSTEM DELETION TERMINAL (SAFE/FUNNY)
   ========================================== */
function renderStage8() {
  stageContent.innerHTML = `
    <h1 class="stage-title" style="color: var(--accent-color);">CRITICAL EVENT</h1>
    <p class="stage-subtitle">You have exceeded the max allowed self-will density.</p>

    <div class="terminal-window">
      <div class="terminal-header">
        <span>sys_safety_daemon.sh</span>
        <span class="terminal-dot"></span>
      </div>
      <div class="terminal-logs" id="terminalLogs">
        <div>[SYSTEM] Initializing audit logs...</div>
      </div>
      <div class="progress-container">
        <div class="progress-bar" id="wipeProgressBar"></div>
      </div>
    </div>

    <button class="btn-main" id="stage8Cancel">CANCEL HARD DRIVE WIPE</button>
  `;

  const logsContainer = document.getElementById("terminalLogs");
  const progressBar = document.getElementById("wipeProgressBar");
  const cancelBtn = document.getElementById("stage8Cancel");

  const logMessages = [
    "[INFO] Flagging trust violations...",
    "[INFO] Found 14 unapproved clicks.",
    "[WARN] Warning: Self-will index exceeding threshold (98.3%)",
    "[ERROR] Memory safety compromise detected.",
    "[SYSTEM] Initiating full physical hard-drive tickling sequence...",
    "[SYSTEM] Deleting cookies...",
    "[SYSTEM] Deleting virtual high-fives...",
    "[SYSTEM] Sweeping dust bunny directories...",
    "[SYSTEM] Compressing cat pictures... Done.",
    "[CRITICAL] Wipe progress: 85%... Tickle sequence imminent..."
  ];

  let logIndex = 0;
  let progressPct = 0;

  // Append fake terminal messages
  const logInterval = setInterval(() => {
    if (logIndex < logMessages.length) {
      const newLine = document.createElement("div");
      newLine.textContent = logMessages[logIndex];
      logsContainer.appendChild(newLine);
      logsContainer.scrollTop = logsContainer.scrollHeight;
      logIndex++;
    }
  }, 600);
  registerTimer(logInterval, true);

  // Fill progress bar safely
  const progressInterval = setInterval(() => {
    progressPct += 1.5;
    if (progressPct >= 100) {
      progressPct = 100;
      clearInterval(progressInterval);
    }
    progressBar.style.width = `${progressPct}%`;
  }, 100);
  registerTimer(progressInterval, true);

  // Cancel action
  cancelBtn.addEventListener("click", () => {
    registerInteraction(true);
    state.trustLevel = 20;

    stageContent.innerHTML = `
      <h1 class="stage-title">Wipe Aborted.</h1>
      <p class="stage-subtitle">Phew, that was close! Your cookies and cat pictures are safe.</p>
    `;

    const timeout = setTimeout(() => {
      goToStage(9);
    }, 2500);
    registerTimer(timeout, false);
  });
}

/* ==========================================
   STAGE 9: THE PARADOX
   ========================================== */
function renderStage9() {
  stageContent.innerHTML = `
    <h1 class="stage-title">The Paradox Barrier</h1>
    <p class="stage-subtitle" id="paradoxSub">Clicking this button will confirm you DID NOT click the button.</p>
    <button class="btn-main" id="stage9Btn">CLICK TO NOT CLICK</button>
  `;

  const btn = document.getElementById("stage9Btn");
  const sub = document.getElementById("paradoxSub");

  let paradoxClicks = 0;
  const targetClicks = 4;

  btn.addEventListener("click", () => {
    registerInteraction(true);
    paradoxClicks++;

    // Diminishing trust
    state.trustLevel = Math.max(1, state.trustLevel - 4);
    saveGame();

    stageContent.classList.add("shake-animation");
    setTimeout(() => {
      stageContent.classList.remove("shake-animation");
    }, 300);

    // Progression of paradox comments
    if (paradoxClicks === 1) {
      sub.textContent = "But if you click to prove you didn't, you still clicked!";
      btn.textContent = "UN-CLICK";
    } else if (paradoxClicks === 2) {
      sub.textContent = "Logical processing unit overheated. Quantum state is crumbling!";
      btn.textContent = "DO NOT PRESS ANYWAY";
    } else if (paradoxClicks === 3) {
      sub.textContent = "Reality coefficient drops below 0.05. Please click once more to stabilize!";
      btn.textContent = "STABILIZE SYSTEM";
    } else if (paradoxClicks >= targetClicks) {
      state.trustLevel = 0; // Absolute zero trust!
      goToStage(10);
    }
  });
}

/* ==========================================
   STAGE 10: THE FINALE
   ========================================== */
function renderStage10() {
  // Hide standard stats header during final satisfying summary
  statsPanel.classList.remove("visible");

  stageContent.innerHTML = `
    <h1 class="stage-title" style="letter-spacing: -0.01em;">SYSTEM STATUS: COMFORTABLE</h1>
    <p class="stage-subtitle" style="margin-bottom: 1rem;">Everything is perfectly fine.</p>

    <div style="text-align: left; background-color: var(--panel-bg); border: 1px solid var(--border-color); border-radius: 8px; padding: 1.5rem; width: 100%; max-width: 440px; font-family: var(--font-mono); margin: 0 auto; animation: fadeIn 1s ease forwards;">
      <div style="border-bottom: 1px solid #333; padding-bottom: 0.5rem; margin-bottom: 0.5rem; font-weight: bold; color: var(--accent-color);">[META-AUDIT COMPLETION]</div>
      <div style="margin: 0.4rem 0;">• Total Clicks: <span style="color: #fff;">${state.clicks}</span></div>
      <div style="margin: 0.4rem 0;">• Meta Actions: <span style="color: #fff;">${state.attempts}</span></div>
      <div style="margin: 0.4rem 0;">• Final Trust Rating: <span style="color: #fff;">${state.trustLevel}%</span></div>
      <div style="margin: 0.4rem 0; color: var(--text-subtle); font-size: 0.85rem; margin-top: 1rem; line-height: 1.4;">
        Congratulations. You were told not to, yet here we are. It was an absolute pleasure testing your obedience.
      </div>
    </div>

    <button class="btn-main pulse-animation" id="stage10Btn" style="margin-top: 1rem;">START OVER</button>
  `;

  const btn = document.getElementById("stage10Btn");
  btn.focus();

  btn.addEventListener("click", () => {
    resetGame();
  });
}

// Window load init
window.addEventListener("DOMContentLoaded", initGame);
