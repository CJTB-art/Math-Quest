document.addEventListener("DOMContentLoaded", () => {
  // ==========================
  // BACKGROUND MUSIC CONTROL
  // ==========================
  const bgMusic = document.getElementById("bg-music");
  const soundToggle = document.createElement("button");
  soundToggle.textContent = "Toggle Sound";
  soundToggle.style.display = "none"; // hidden by default (we’ll use Settings modal instead)

  // Start playing after any user interaction (bypass autoplay block)
  document.addEventListener(
    "click",
    () => {
      if (bgMusic.paused) {
        bgMusic.volume = 0.5; // 50% volume
        bgMusic.play().catch(() => {});
      }
    },
    { once: true }
  ); // runs only once

  // ==========================
  // SETTINGS MUSIC TOGGLE
  // ==========================
  const musicToggle = document.getElementById("music-toggle");

  musicToggle.addEventListener("change", () => {
    if (musicToggle.checked) {
      bgMusic.play().catch((err) => console.log(err));
      localStorage.setItem(`${currentUser}_music`, "true");
    } else {
      bgMusic.pause();
      localStorage.setItem(`${currentUser}_music`, "false");
    }
  });

  // On load, restore music state
  window.addEventListener("load", () => {
    const musicSaved = localStorage.getItem(`${currentUser}_music`);
    if (musicSaved === "false") {
      musicToggle.checked = false;
      bgMusic.pause();
    } else {
      musicToggle.checked = true;
      bgMusic.play().catch(() => {});
    }
  });

  // Restore previous state when reopening
  window.addEventListener("load", () => {
    const saved = localStorage.getItem("soundOn");
    if (saved === "false") {
      soundOn = false;
      bgMusic.pause();
    } else {
      soundOn = true;
      bgMusic.play().catch(() => {});
    }
  });

  // ------------------------------
  // Display saved In-Game Name
  // ------------------------------
  // Grab profile elements
  const profileBox = document.querySelector(".profile-box");
  const pointsSpan = document.getElementById("user-points");
  const rankSpan = document.getElementById("user-rank");

  // Read from localStorage using same key as login
  const ign = localStorage.getItem("eg_igname") || "Player";
  const savedUsername = localStorage.getItem("eg_username") || "";

  // Insert or update IG Name display (always put on top)
  if (profileBox) {
    // If an existing element was previously added, remove it first
    const existing = profileBox.querySelector(".profile-igname");
    if (existing) existing.remove();

    const ignLine = document.createElement("p");
    ignLine.className = "profile-igname";
    ignLine.innerHTML = `In-Game Name: <strong>${escapeHtml(ign)}</strong>`;
    ignLine.style.color = "#00ffff";
    ignLine.style.fontWeight = "700";
    ignLine.style.textShadow = "0 0 8px #00ffff";
    profileBox.insertBefore(ignLine, profileBox.firstChild);
  }

  // Optional: show username (from account) below
  if (profileBox && savedUsername) {
    const existingUser = profileBox.querySelector(".profile-username");
    if (existingUser) existingUser.remove();
    const userLine = document.createElement("p");
    userLine.className = "profile-username";
    userLine.style.opacity = "0.9";
    profileBox.insertBefore(userLine, profileBox.children[1] || null);
  }

  // simple helper to avoid HTML injection
  function escapeHtml(str) {
    return str.replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[m])
    );
  }

  // --- Simulated user points (for now, just to test the rank visuals) ---
  let userPoints = 0;
  const pointsDisplay = document.getElementById("user-points");

  function updateRank(points) {
    const rankSpan = document.getElementById("user-rank");
    const profileBox = document.querySelector(".profile-box");
    const centerBox = document.querySelector(".center-box");
    const ignLine = profileBox.querySelector(".profile-igname"); // ← in-game name element

    let rank = "Novice";
    let rankClass = "rank-novice";
    let glowColor = "#00ffff"; // default cyan glow

    if (points >= 50 && points < 150) {
      rank = "Apprentice";
      rankClass = "rank-apprentice";
      glowColor = "#7fff00"; // greenish glow
    } else if (points >= 150 && points < 300) {
      rank = "Adept";
      rankClass = "rank-adept";
      glowColor = "#ffcc00"; // gold glow
    } else if (points >= 300 && points < 500) {
      rank = "Expert";
      rankClass = "rank-expert";
      glowColor = "#ff66ff"; // magenta glow
    } else if (points >= 500) {
      rank = "Legend";
      rankClass = "rank-legend";
      glowColor = "#ff4500"; // fiery orange glow
    }

    rankSpan.textContent = rank;

    // Reset all rank classes first
    [profileBox, centerBox].forEach((el) => {
      el.classList.remove(
        "rank-novice",
        "rank-apprentice",
        "rank-adept",
        "rank-expert",
        "rank-legend"
      );
      el.classList.add(rankClass);
    });

    // 🌟 Apply glow to in-game name dynamically
    if (ignLine) {
      ignLine.style.color = glowColor;
      ignLine.style.textShadow = `0 0 8px ${glowColor}, 0 0 16px ${glowColor}`;
      ignLine.style.transition = "all 0.4s ease";
    }
  }

  // Manual testing: ↑ adds points, ↓ subtracts points
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      userPoints += 50;
    } else if (e.key === "ArrowDown") {
      userPoints -= 50;
      if (userPoints < 0) userPoints = 0;
    }

    pointsDisplay.textContent = userPoints;
    updateRank(userPoints);
    saveProgress(); // <-- Save after updating
  });

  const currentUser = localStorage.getItem("eg_username") || "default_user";

  // Load previous points
  const savedPoints = localStorage.getItem(`${currentUser}_points`);
  if (savedPoints) userPoints = parseInt(savedPoints);

  // Load previous rank
  const savedRank = localStorage.getItem(`${currentUser}_rank`);
  if (savedRank) updateRank(parseInt(savedPoints) || 0); // update glow and text

  // Save progress whenever points change
  function saveProgress() {
    localStorage.setItem(`${currentUser}_points`, userPoints);
    localStorage.setItem(`${currentUser}_rank`, rankSpan.textContent);
  }

  // Display it in your game UI
  if (pointsDisplay) {
    pointsDisplay.textContent = userPoints;
  }

  updateRank(userPoints);

  const infoBtn = document.getElementById("info-btn");
  const infoModal = document.getElementById("info-modal");
  const closeInfo = document.getElementById("close-info");

  infoBtn.addEventListener("click", () => infoModal.classList.add("show"));
  closeInfo.addEventListener("click", () => infoModal.classList.remove("show"));
  window.addEventListener("click", (e) => {
    if (e.target === infoModal) infoModal.classList.remove("show");
  });

  // ==========================
  // SETTINGS MODAL (new)
  // ==========================
  const settingsBtn = document.getElementById("settings-btn");
  const settingsModal = document.getElementById("settings-modal");
  const closeSettings = document.getElementById("close-settings");

  // Open settings modal
  settingsBtn.addEventListener("click", () => {
    document.getElementById(
      "settings-email"
    ).textContent = `Email: ${currentUser}`;
    document.getElementById(
      "settings-points"
    ).textContent = `Points: ${userPoints}`;
    document.getElementById(
      "settings-rank"
    ).textContent = `Rank: ${rankSpan.textContent}`;
    if (infoModal.classList.contains("show"))
      infoModal.classList.remove("show");
    settingsModal.classList.add("show");
  });

  // Close with × button
  closeSettings.addEventListener("click", () => {
    settingsModal.classList.remove("show");
  });

  // Close when clicking outside modal content
  window.addEventListener("click", (e) => {
    // Only close if clicking the background (not the content)
    if (e.target === settingsModal) settingsModal.classList.remove("show");
  });

  // Keep progress
  document.getElementById("logout-keep").addEventListener("click", () => {
    settingsModal.classList.remove("show");
    alert("You have logged out. Your progress is saved!");
    window.location.href = "index.html"; // Redirect to login page
  });

  // Reset progress
  document.getElementById("logout-reset").addEventListener("click", () => {
    localStorage.removeItem(`${currentUser}_points`);
    localStorage.removeItem(`${currentUser}_rank`);
    localStorage.removeItem(`${currentUser}_igname`);
    settingsModal.classList.remove("show");
    alert("You have logged out and your progress has been reset.");
    window.location.href = "index.html"; // Redirect to login page
  });

  // ===============================
  // STORY SCREEEEEEEEEEEEEEEEEEEEEN
  // ===============================
  const storyTextEl = document.getElementById("story-text");
  const storyScreen = document.getElementById("story-screen");
  const homeScreen = document.getElementById("home");

  const storyLines = [
    "Welcome to the mystical Kingdom of Exponentia.",
    "A land where numbers hold power.",
    "Where equations shape reality.",
    "For centuries, the Crystals of Power have maintained balance across the kingdom.",
    "But now… a shadow threatens Exponentia.",
    "Three ancient doors stand before you.",
    "Each guards a Crystal of Power.",
    "Only those who master the Laws of Exponents can unlock them.",
    "Your knowledge, logic, and courage will be tested.",
    "Prepare yourself…",
    "The journey to restore balance begins now.",
    "Inventors: Besinan, Dacera, Edullantes, Galindo, Mag-aso, Manual, Nodalo",
  ];

  let lineIndex = 0;
  const typingSpeed = 40;
  const dotDelay = 1000;
  let typingTimeout;
  let dotInterval;

  function typeSentence(sentence, callback) {
    clearTimeout(typingTimeout);
    clearInterval(dotInterval);

    storyTextEl.textContent = "";
    let i = 0;

    function typeChar() {
      if (i < sentence.length) {
        storyTextEl.textContent += sentence[i];
        i++;
        typingTimeout = setTimeout(typeChar, typingSpeed);
      } else {
        showLoadingDots(callback);
      }
    }

    typeChar();
  }

  function showLoadingDots(next) {
    const dots = document.createElement("span");
    dots.textContent = "";
    storyTextEl.appendChild(dots);

    let count = 0;
    dotInterval = setInterval(() => {
      dots.textContent += ".";
      count++;
      if (count === 3) {
        clearInterval(dotInterval);
        typingTimeout = setTimeout(next, dotDelay);
      }
    }, 300);
  }

  function playStory() {
    clearTimeout(typingTimeout);
    clearInterval(dotInterval);

    if (lineIndex < storyLines.length) {
      typeSentence(storyLines[lineIndex], () => {
        lineIndex++;
        playStory();
      });
    } else {
      fadeToHome();
    }
  }

  function fadeToHome() {
    storyScreen.style.transition = "opacity 1s ease";
    storyScreen.style.opacity = 0;
    setTimeout(() => {
      storyScreen.remove();
      document.getElementById("home").classList.add("active");
    }, 1000);
  }

  // --- Controls ---

  // Click to skip current line

  storyTextEl.addEventListener("click", () => {
    clearTimeout(typingTimeout);
    clearInterval(dotInterval);
    storyTextEl.textContent = ""; // clear previous text
    lineIndex++;
    if (lineIndex < storyLines.length) {
      typeSentence(storyLines[lineIndex], () => {
        lineIndex++;
        playStory();
      });
    } else {
      fadeToHome();
    }
  });

  // Skip button — instantly go to home
  document.getElementById("skip-btn").addEventListener("click", () => {
    clearTimeout(typingTimeout);
    clearInterval(dotInterval);
    fadeToHome();
  });

  // Start story
  playStory();

  // =================
  // SCREEN MANAGEMENT
  // =================
  function renderMathJax() {
    if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise().catch((e) =>
        console.warn("MathJax render failed:", e)
      );
    }
  }

  const screens = document.querySelectorAll(".screen");
  const show = (id) => {
    screens.forEach((s) => s.classList.remove("active"));
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
    // re-render MathJax if needed
    if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise().catch((e) => console.warn("MathJax:", e));
    }
  };

  // simple btn helper: btn("id", handler)
  const btn = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  };

  function loadReviewButtons() {
    const container = document.getElementById("review-options");
    container.innerHTML = "";

    for (let lesson in reviewLessons) {
      const button = document.createElement("button");
      button.className = "primary";
      button.textContent = lesson;

      // ✅ Show the section (no more new page)
      button.onclick = () => {
        show(reviewLessons[lesson]);
      };

      container.appendChild(button);
    }
  }

  // LESSON MENU BUTTONS
  document
    .getElementById("l1-btn")
    .addEventListener("click", () => show("lesson1"));
  document
    .getElementById("l2-btn")
    .addEventListener("click", () => show("lesson2"));
  document
    .getElementById("l3-btn")
    .addEventListener("click", () => show("lesson3"));
  document
    .getElementById("l4-btn")
    .addEventListener("click", () => show("lesson4"));
  document
    .getElementById("l5-btn")
    .addEventListener("click", () => show("lesson5"));

  // BACK TO HOME from lesson menu
  document
    .getElementById("l8-btn")
    .addEventListener("click", () => show("home-screen"));

  function loadNewTopicButtons() {
    container.innerHTML = "";
    for (let topic in newTopics) {
      const button = document.createElement("button");
      button.className = "primary";
      button.textContent = topic;
      button.onclick = () => alert(`You selected: ${topic}`);
      container.appendChild(button);
    }
  }

  // LESSON 1 EXAMPLES (Professional sequence)
  const exponentExamples = [
    "\\( 2^3 = 2 \\times 2 \\times 2 = 8 \\)",
    "\\( 3^4 = 81 \\)",
    "\\( 5^2 = 25 \\)",
    "\\( a^5 = a \\times a \\times a \\times a \\times a \\)",
    "\\( (2x)^3 = 8x^3 \\)",
    "\\( \\frac{1}{a^{-3}} = a^3 \\)",
    "\\( a^0 = 1 \\text{ (for } a \\neq 0) \\)",
  ];

  let currentExample = 0;

  function showExample() {
    const box = document.getElementById("currentExample");
    box.innerHTML = `<strong>Example:</strong> ${exponentExamples[currentExample]}`;
    MathJax.typesetPromise();
  }

  document.getElementById("nextExampleBtn").addEventListener("click", () => {
    currentExample = (currentExample + 1) % exponentExamples.length;
    showExample();
  });

  showExample();

  // ===== LESSON 2: Product & Quotient RULES - examples (one-by-one viewer) =====
  (function () {
    const vars = ["a", "b", "x", "y", "m", "n"];
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const randInt = (min, max) =>
      Math.floor(Math.random() * (max - min + 1)) + min;

    // Create formatted example object {title, steps: [...] } where each step is LaTeX string
    function genProductExampleNumeric() {
      const base = randInt(2, 6);
      const m = randInt(2, 5);
      const n = randInt(2, 5);
      const before = `\\( ${base}^{${m}} \\times ${base}^{${n}} \\)`;
      const combined = `\\( ${base}^{${m + n}} \\)`;
      const numeric = `\\( ${base}^${m} = ${Math.pow(
        base,
        m
      )}, \\quad ${base}^${n} = ${Math.pow(base, n)} \\)`;
      const numericCombined = `\\( ${Math.pow(base, m)} \\times ${Math.pow(
        base,
        n
      )} = ${Math.pow(base, m + n)} \\)`;
      return {
        title: `Product Rule (numeric) — combine exponents`,
        steps: [
          `Given: ${before}`,
          `Apply product rule: ${before} = ${combined}`,

          numeric,
          numericCombined,
        ],
      };
    }

    function genProductExampleVariable() {
      const v = pick(vars);
      const m = randInt(2, 6);
      const n = randInt(2, 6);
      const before = `\\( ${v}^{${m}} \\times ${v}^{${n}} \\)`;
      const combined = `\\( ${v}^{${m + n}} \\)`;
      // Expanded: actually write v * v * ... m times
      const expandedArray = Array(m).fill(v);
      const expanded = `\\( ${v}^{${m}} = ${expandedArray.join(
        " \\times "
      )} \\)`;
      const note = `Therefore ${before} = ${combined}`;
      return {
        title: `Product Rule (variable)`,
        steps: [
          `Given: ${before}`,
          expanded,
          `Apply rule: ${note}`,
          `Result: ${combined}`,
        ],
      };
    }

    function genQuotientExampleNumeric() {
      const base = randInt(2, 8);
      const m = randInt(2, 6);
      const n = randInt(0, m); // ensure m>=n to show non-negative exponent example
      const before = `\\( \\dfrac{${base}^{${m}}}{${base}^{${n}}} \\)`;
      const combined = `\\( ${base}^{${m - n}} \\)`;
      const numeric = `\\( ${base}^{${m}} = ${Math.pow(
        base,
        m
      )}, \\quad ${base}^{${n}} = ${Math.pow(base, n)} \\)`;
      const numericCombined = `\\( \\dfrac{${Math.pow(base, m)}}{${Math.pow(
        base,
        n
      )}} = ${Math.pow(base, m - n)} \\)`;
      return {
        title: `Quotient Rule (numeric)`,
        steps: [
          `Given: ${before}`,
          `Apply quotient rule: ${before} = ${combined}`,
          numeric,
          numericCombined,
        ],
      };
    }

    function genQuotientExampleNegative() {
      const base = randInt(2, 6);
      const m = randInt(0, 3);
      const n = randInt(m + 1, m + 4); // m < n to produce negative exponent
      const before = `\\( \\dfrac{${base}^{${m}}}{${base}^{${n}}} \\)`;
      const combined = `\\( ${base}^{${m - n}} = ${base}^{-${
        n - m
      }} = \\dfrac{1}{${base}^{${n - m}}} \\)`;
      return {
        title: `Quotient Rule (gives negative exponent)`,
        steps: [
          `Given: ${before}`,
          `Apply quotient rule: ${before} = ${combined}`,
          `Interpretation: the result is a reciprocal.`,
        ],
      };
    }

    function genMixedExample() {
      // combine product & quotient and power-of-product
      const v = pick(vars); // choose a variable
      const m = randInt(2, 4);
      const n = randInt(2, 4);
      const k = randInt(0, 2, 3);

      // plain LaTeX (no \\(...\\) here)
      const before = `\\frac{${v}^{${m}} \\times ${v}^{${n}}}{${v}^{${k}}}`;
      const combined = `${v}^{${m + n - k}}`;

      const step1 = `\\( \\text{Given: } ${before} \\)`;
      const step2 = `\\( \\text{Combine product: } ${v}^{${m}} \\times ${v}^{${n}} = ${v}^{${
        m + n
      }} \\)`;
      const step3 = `\\( \\text{Now divide by } ${v}^{${k}}: \\frac{${v}^{${
        m + n
      }}}{${v}^{${k}}} = ${combined} \\)`;
      const step4 = `\\( \\text{Result: } ${combined} \\)`;

      return {
        title: `Mixed: Product then Quotient`,
        steps: [step1, step2, step3, step4],
      };
    }

    // Build an examples array with a variety
    const lesson2Examples = [];
    for (let i = 0; i < 4; i++)
      lesson2Examples.push(genProductExampleNumeric());
    for (let i = 0; i < 3; i++)
      lesson2Examples.push(genProductExampleVariable());
    for (let i = 0; i < 4; i++)
      lesson2Examples.push(genQuotientExampleNumeric());
    lesson2Examples.push(genQuotientExampleNegative());
    lesson2Examples.push(genMixedExample());

    // Shuffle slightly for variety (non-cryptographic)
    function shuffle(arr) {
      return arr.sort(() => Math.random() - 0.5);
    }
    const examples2 = shuffle(lesson2Examples);

    // Viewer state
    let currentIdx2 = 0;
    const box2 = document.getElementById("currentExample2");
    const nextBtn2 = document.getElementById("nextExample2Btn");

    function renderExample2() {
      if (!box2) return;
      const ex = examples2[currentIdx2];
      // build HTML: title + each step displayed as LaTeX block
      let html = `<strong style="display:block;margin-bottom:.4rem">${ex.title}</strong>`;
      ex.steps.forEach((s, i) => {
        html += `<div style="margin-top:.5rem"><span style="opacity:.9">Step ${
          i + 1
        }:</span> ${s}</div>`;
      });
      box2.innerHTML = html;
      // typeset math
      if (window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise().catch(() => {
          /* swallow */
        });
      }
    }

    if (nextBtn2)
      nextBtn2.addEventListener("click", () => {
        currentIdx2 = (currentIdx2 + 1) % examples2.length;
        renderExample2();
      });

    // initial render
    renderExample2();
  })();

  // =====================
  // Lesson 3 Enhanced: All Power Rules
  function generateLesson3Example() {
    const vars = ["x", "y", "a", "b"];
    const exp1 = Math.floor(Math.random() * 4 + 1);
    const exp2 = Math.floor(Math.random() * 3 + 1);

    let problem = "";
    let steps = [];
    let answer = "";

    const type = Math.floor(Math.random() * 5); // pick rule type

    switch (type) {
      case 0: // Power of a Product: (a*b)^n
        let b1 = vars[Math.floor(Math.random() * vars.length)];
        let b2 = vars[Math.floor(Math.random() * vars.length)];
        problem = `(${b1} ${b2})^{${exp1}}`;

        // Combine like bases if any
        const counts = {};
        [b1, b2].forEach((b) => (counts[b] = (counts[b] || 0) + 1));
        const combined = Object.entries(counts)
          .map(([b, c]) => (c > 1 ? `${b}^${c}` : b))
          .join(" ");

        steps.push(
          `Step 1: Combine like bases inside parentheses: \\(${b1} ${b2} = ${combined}\\)`
        );
        const powered = Object.entries(counts)
          .map(([b, c]) => `${b}^{${c * exp1}}`)
          .join(" ");
        steps.push(
          `Step 2: Apply power of a product: \\((${combined})^{${exp1}} = ${powered}\\)`
        );
        answer = powered;
        break;

      case 1: // Power of a Quotient: (a/b)^n
        let baseQ = vars[Math.floor(Math.random() * vars.length)];
        let denomQ = vars[Math.floor(Math.random() * vars.length)];
        problem = `(\\frac{${baseQ}}{${denomQ}})^{${exp1}}`;
        steps.push(
          `Step 1: Apply power to numerator and denominator: \\((\\frac{${baseQ}}{${denomQ}})^{${exp1}} = \\frac{${baseQ}^{${exp1}}}{${denomQ}^{${exp1}}}\\)`
        );
        answer = `\\frac{${baseQ}^{${exp1}}}{${denomQ}^{${exp1}}}`;
        break;

      case 2: // Power of a Power: (a^m)^n
        let baseP = vars[Math.floor(Math.random() * vars.length)];
        let innerExp = Math.floor(Math.random() * 4 + 1);
        problem = `(${baseP}^{${innerExp}})^{${exp1}}`;
        steps.push(
          `Step 1: Apply power of a power: \\((${baseP}^{${innerExp}})^{${exp1}} = ${baseP}^{${
            innerExp * exp1
          }}\\)`
        );
        answer = `${baseP}^{${innerExp * exp1}}`;
        break;

      case 3: // Zero Exponent: a^0
        let base0 = vars[Math.floor(Math.random() * vars.length)];
        problem = `${base0}^0`;
        steps.push(
          `Step 1: Any non-zero base to the zero power is 1: \\(${base0}^0 = 1\\)`
        );
        answer = "1";
        break;

      case 4: // One Exponent: a^1
        let base1pow = vars[Math.floor(Math.random() * vars.length)];
        problem = `${base1pow}^1`;
        steps.push(
          `Step 1: Any base to the power of 1 remains itself: \\(${base1pow}^1 = ${base1pow}\\)`
        );
        answer = base1pow;
        break;
    }

    return { problem, steps, answer };
  }

  // =====================
  // Example Viewer
  const currentExample3El = document.getElementById("currentExample3");

  function showExample3() {
    const ex = generateLesson3Example();

    let stepsHTML =
      '<div style="display: flex; flex-direction: column; gap: 0.5rem;">';
    ex.steps.forEach((step) => (stepsHTML += `<div>${step}</div>`));
    stepsHTML += "</div>";

    currentExample3El.innerHTML = `
      <div style="margin-bottom: 0.6rem;">Problem: \\(${ex.problem}\\)</div>
      ${stepsHTML}
      <div style="margin-top: 0.6rem;">Answer: \\(${ex.answer}\\)</div>
    `;

    MathJax.typesetPromise();
  }

  // Buttons
  document
    .getElementById("nextExample3Btn")
    .addEventListener("click", showExample3);
  // Initialize first example
  showExample3();

  // === LESSON 4 ENHANCED AUTO-GENERATED EXAMPLES ===
  let currentExampleIndex4 = 0;
  const currentExample4El = document.getElementById("currentExample4");

  // Function to generate a random integer between min and max (inclusive)
  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Function to generate Lesson 4 examples (Zero or Negative Exponents) with steps
  function generateLesson4Example() {
    const variable = ["x", "y", "z"][Math.floor(Math.random() * 3)];
    const baseNum = randomInt(1, 10);
    const useZeroExponent = Math.random() < 0.5; // 50% chance

    let problem = "";
    let steps = [];
    let answer = "";

    if (useZeroExponent) {
      // Zero exponent example
      const useVariable = Math.random() < 0.5;
      if (useVariable) {
        problem = `${variable}^0`;
        steps.push(`Step 1: Any non-zero base raised to 0 is 1.`);
        answer = "1";
      } else {
        problem = `${baseNum}^0`;
        steps.push(`Step 1: Any non-zero base raised to 0 is 1.`);
        answer = "1";
      }
    } else {
      // Negative exponent example
      const exp = -randomInt(2, 6); // negative exponent -1 to -5
      const useVariable = Math.random() < 0.5;

      if (useVariable) {
        problem = `${variable}^{${exp}}`;
        steps.push(
          `Step 1: Negative exponent rule → move base to denominator: \\(${variable}^{${exp}} = \\frac{1}{${variable}^${Math.abs(
            exp
          )}}\\)`
        );
        answer = `\\frac{1}{${variable}^${Math.abs(exp)}}`;
      } else {
        problem = `${baseNum}^{${exp}}`;

        // Step explaining the negative exponent rule
        steps.push(
          `Step 1: Negative exponent rule → move base to denominator: \\(${baseNum}^{${exp}} = \\frac{1}{${baseNum}^${Math.abs(
            exp
          )}}\\)`
        );

        // Calculate final evaluated answer
        const denominatorValue = Math.pow(baseNum, Math.abs(exp));
        answer = `\\frac{1}{${denominatorValue}}`;
      }
    }

    return { problem, steps, answer };
  }

  // Function to show the example
  function showExample4(index) {
    currentExampleIndex4 = index;

    const ex = generateLesson4Example();

    let stepsHTML =
      '<div style="display: flex; flex-direction: column; gap: 0.5rem;">';
    ex.steps.forEach((step) => (stepsHTML += `<div>${step}</div>`));
    stepsHTML += "</div>";

    currentExample4El.innerHTML = `
    <div style="margin-bottom: 0.6rem;">Problem: \\(${ex.problem}\\)</div>
    ${stepsHTML}
    <div style="margin-top: 0.6rem;">Answer: \\(${ex.answer}\\)</div>
  `;

    MathJax.typesetPromise();
  }

  // Next/Prev buttons
  document.getElementById("nextExample4Btn").addEventListener("click", () => {
    showExample4(currentExampleIndex4 + 1);
  });

  // Initialize first example
  showExample4(0);

  // === LESSON 5 AUTO-GENERATED EXAMPLES ===
  function generateLesson5Example() {
    const vars = ["x", "y", "a", "b"];
    const nums = [2, 3, 4, 5];
    const baseOptions = vars.concat(nums);

    const base1 = baseOptions[Math.floor(Math.random() * baseOptions.length)];
    const base2 = baseOptions[Math.floor(Math.random() * baseOptions.length)];
    const base3 = baseOptions[Math.floor(Math.random() * baseOptions.length)];

    const exp1 = Math.floor(Math.random() * 3 + 2); // 2-4
    const exp2 = Math.floor(Math.random() * 3 + 2); // 2-4
    const exp3 = Math.floor(Math.random() * 2 + 2); // 2-3
    const exp4 = Math.floor(Math.random() * 2 + 2); // 2-3

    let problem = "";
    let steps = [];
    let answer = "";

    function assembleAnswer(numPart, varsMap) {
      // numPart = numeric multiplier
      // varsMap = { x: 12, y: 5 }
      const varPart = Object.entries(varsMap)
        .map(([v, e]) => formatVar(v, e))
        .filter(Boolean)
        .join(" ");

      let result = numPart !== 1 ? `${numPart}` : "";
      if (varPart) result += result ? ` ${varPart}` : varPart;
      if (result === "") result = "1";
      return result;
    }

    // For case 3 (fractions)
    function assembleFraction(numericNum, varsNum, numericDen, varsDen) {
      const numerator = assembleAnswer(numericNum, varsNum);
      const denominator = assembleAnswer(numericDen, varsDen);
      return `${numerator} / ${denominator}`;
    }

    // --- Helper: format variable with proper MathJax exponent ---
    function formatVar(base, exp) {
      if (exp === 0) return ""; // anything^0 = 1
      if (exp === 1) return `${base}`; // exponent 1: just base
      return `${base}^{${exp}}`; // wrap exponent in {}
    }

    const type = Math.floor(Math.random() * 4);

    switch (type) {
      case 0: // ((a^m * b^n) / b^p)^q
        problem = `\\left(\\frac{${base1}^{${exp1}} \\cdot ${base2}^{${exp2}}}{${base2}^{${exp3}}}\\right)^{${exp4}}`;

        steps.push(
          `Step 1: Apply quotient rule for ${base2}: \\(\\frac{${base2}^{${exp2}}}{${base2}^{${exp3}}} = ${base2}^{${
            exp2 - exp3
          }}\\)`
        );
        steps.push(
          `Step 2: Rewrite inside parentheses: \\(${base1}^{${exp1}} ${base2}^{${
            exp2 - exp3
          }}\\)`
        );
        steps.push(
          `Step 3: Apply power of a product: \\((${base1}^{${exp1}} ${base2}^{${
            exp2 - exp3
          }})^{${exp4}} = ${base1}^{${exp1 * exp4}} ${base2}^{${
            (exp2 - exp3) * exp4
          }}\\)`
        );

        // --- Compute final answer ---
        let numPart0 = 1;
        let varsMap0 = {};

        if (typeof base1 === "number") numPart0 *= Math.pow(base1, exp1 * exp4);
        else varsMap0[base1] = (varsMap0[base1] || 0) + exp1 * exp4;

        const base2Exp0 = (exp2 - exp3) * exp4;
        if (typeof base2 === "number") numPart0 *= Math.pow(base2, base2Exp0);
        else varsMap0[base2] = (varsMap0[base2] || 0) + base2Exp0;

        const varPart0 = Object.entries(varsMap0)
          .map(([v, e]) => formatVar(v, e))
          .filter(Boolean)
          .join(" ");

        answer =
          (numPart0 !== 1 ? numPart0 : "") + (varPart0 ? ` ${varPart0}` : "");
        if (answer === "") answer = "1";

        answer = assembleAnswer(numPart0, varsMap0); // or numPart1/2 and varsMap1/2

        break;

      case 1: // ((a^m * b^n) / b^p)^q (same as case0, just different randomization)
        problem = `\\left(\\frac{${base1}^{${exp1}} \\cdot ${base2}^{${exp2}}}{${base2}^{${exp3}}}\\right)^{${exp4}}`;

        steps.push(
          `Step 1: Apply quotient rule for ${base2}: \\(\\frac{${base2}^{${exp2}}}{${base2}^{${exp3}}} = ${base2}^{${
            exp2 - exp3
          }}\\)`
        );
        steps.push(
          `Step 2: Rewrite inside parentheses: \\(${base1}^{${exp1}} ${base2}^{${
            exp2 - exp3
          }}\\)`
        );
        steps.push(
          `Step 3: Apply power of a product: \\((${base1}^{${exp1}} ${base2}^{${
            exp2 - exp3
          }})^{${exp4}} = ${base1}^{${exp1 * exp4}} ${base2}^{${
            (exp2 - exp3) * exp4
          }}\\)`
        );

        let numPart1 = 1;
        let varsMap1 = {};

        if (typeof base1 === "number") numPart1 *= Math.pow(base1, exp1 * exp4);
        else varsMap1[base1] = (varsMap1[base1] || 0) + exp1 * exp4;

        const base2Exp1 = (exp2 - exp3) * exp4;
        if (typeof base2 === "number") numPart1 *= Math.pow(base2, base2Exp1);
        else varsMap1[base2] = (varsMap1[base2] || 0) + base2Exp1;

        const varPart1 = Object.entries(varsMap1)
          .map(([v, e]) => formatVar(v, e))
          .filter(Boolean)
          .join(" ");

        answer =
          (numPart1 !== 1 ? numPart1 : "") + (varPart1 ? ` ${varPart1}` : "");
        if (answer === "") answer = "1";
        break;

      case 2: // ((a^m)^n * b^p)^q
        problem = `\\left((${base1}^{${exp1}})^{${exp2}} \\cdot ${base2}^{${exp3}}\\right)^{${exp4}}`;

        steps.push(
          `Step 1: Apply power of a power: \\((${base1}^{${exp1}})^{${exp2}} = ${base1}^{${
            exp1 * exp2
          }}\\)`
        );
        steps.push(
          `Step 2: Rewrite inside parentheses: \\(${base1}^{${
            exp1 * exp2
          }} ${base2}^{${exp3}}\\)`
        );
        steps.push(
          `Step 3: Apply power of a product: \\((${base1}^{${
            exp1 * exp2
          }} ${base2}^{${exp3}})^{${exp4}} = ${base1}^{${
            exp1 * exp2 * exp4
          }} ${base2}^{${exp3 * exp4}}\\)`
        );

        let numPart2 = 1;
        let varsMap2 = {};

        if (typeof base1 === "number")
          numPart2 *= Math.pow(base1, exp1 * exp2 * exp4);
        else varsMap2[base1] = (varsMap2[base1] || 0) + exp1 * exp2 * exp4;

        const base2Exp2 = exp3 * exp4;
        if (typeof base2 === "number") numPart2 *= Math.pow(base2, base2Exp2);
        else varsMap2[base2] = (varsMap2[base2] || 0) + base2Exp2;

        const varPart2 = Object.entries(varsMap2)
          .map(([v, e]) => formatVar(v, e))
          .filter(Boolean)
          .join(" ");

        answer =
          (numPart2 !== 1 ? numPart2 : "") + (varPart2 ? ` ${varPart2}` : "");
        if (answer === "") answer = "1";
        break;

      case 3: // ((a^m * b^n) / (c^p * a^q))^r
        const powerR = exp2; // outer exponent

        problem = `\\left(\\frac{${base1}^{${exp1}} \\cdot ${base2}^{${exp2}}}{${base3}^{${exp3}} \\cdot ${base1}^{${exp4}}}\\right)^{${powerR}}`;

        steps.push(
          `Step 1: Combine same bases in fraction: \\(${base1}^{${exp1}} / ${base1}^{${exp4}} = ${base1}^{${
            exp1 - exp4
          }}\\)`
        );
        steps.push(
          `Step 2: Apply outer exponent: raise each factor to ${powerR}`
        );

        // --- Step 1: compute exponent after outer power ---
        const numVars = {};
        const denomVars = {};

        // Numerator contributions
        if (typeof base1 === "number")
          numVars["_num1"] = Math.pow(base1, (exp1 - exp4) * powerR);
        else numVars[base1] = (exp1 - exp4) * powerR;

        if (typeof base2 === "number")
          numVars["_num2"] = Math.pow(base2, exp2 * powerR);
        else numVars[base2] = exp2 * powerR;

        // Denominator contributions
        if (typeof base3 === "number")
          denomVars["_num3"] = Math.pow(base3, exp3 * powerR);
        else denomVars[base3] = exp3 * powerR;

        // --- Step 2: compute net exponents for variables present in both ---
        const finalNumVars = {};
        const finalDenVars = {};
        let finalNum = 1;
        let finalDen = 1;

        for (const [v, e] of Object.entries(numVars)) {
          if (v.startsWith("_num")) finalNum *= e; // numeric
          else {
            const denomE = denomVars[v] || 0;
            const net = e - denomE;
            if (net > 0) finalNumVars[v] = net;
            else if (net < 0) finalDenVars[v] = -net;
            // remove zero exponents automatically
          }
        }

        for (const [v, e] of Object.entries(denomVars)) {
          if (v.startsWith("_num")) finalDen *= e;
          else if (!numVars[v]) finalDenVars[v] = e; // variables only in denominator
        }

        // --- Step 3: assemble final answer ---
        answer = assembleFraction(
          finalNum,
          finalNumVars,
          finalDen,
          finalDenVars
        );
        break;
    }

    return { problem, steps, answer };
  }

  // --- Example Viewer ---
  const currentExample5El = document.getElementById("currentExample5");
  function showExample5() {
    const ex = generateLesson5Example();
    let stepsHTML =
      '<div style="display: flex; flex-direction: column; gap: 0.5rem;">';
    ex.steps.forEach((step) => (stepsHTML += `<div>${step}</div>`));
    stepsHTML += "</div>";

    currentExample5El.innerHTML = `
    <div style="margin-bottom: 0.6rem;">Problem: \\(${ex.problem}\\)</div>
    ${stepsHTML}
    <div style="margin-top: 0.6rem;">Answer: \\(${ex.answer}\\)</div>
  `;

    MathJax.typesetPromise();
  }

  // Buttons
  document
    .getElementById("nextExample5Btn")
    .addEventListener("click", showExample5);
  showExample5();

  document
    .querySelectorAll(".back-btn")
    .forEach((b) => b.addEventListener("click", () => show("home")));
  document
    .querySelectorAll(".back1-btn")
    .forEach((b) =>
      b.addEventListener("click", () => show("level1-start-screen"))
    );
  document
    .querySelectorAll(".l-back-btn")
    .forEach((b) => b.addEventListener("click", () => show("lesson-menu")));
  document
    .querySelectorAll(".back-btn2")
    .forEach((b) =>
      b.addEventListener("click", () => show("level2-start-screen"))
    );
  document
    .querySelectorAll(".back-btn3")
    .forEach((b) =>
      b.addEventListener("click", () => show("level3-start-screen"))
    );
  // ============
  // LEVEL 1 GAME
  // ============
  const variables = ["a", "b", "x", "y", "m", "n"];
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => arr.slice().sort(() => Math.random() - 0.5); // non-destructive

  const laws = [
    {
      name: "Product Rule",
      generate: () => {
        const v = pick(variables);
        const a = rand(1, 5);
        const b = rand(1, 5);
        return {
          problem: `${v}<sup>${a}</sup> × ${v}<sup>${b}</sup>`,
          answer: `${v}<sup>${a + b}</sup>`,
        };
      },
    },
    {
      name: "Power Rule",
      generate: () => {
        const v = pick(variables);
        const a = rand(1, 5);
        const b = rand(1, 5);
        return {
          problem: `(${v}<sup>${a}</sup>)<sup>${b}</sup>`,
          answer: `${v}<sup>${a * b}</sup>`,
        };
      },
    },
    {
      name: "Quotient Rule",
      generate: () => {
        const v = pick(variables);
        const a = rand(4, 8);
        const b = rand(1, 3);
        return {
          problem: `${v}<sup>${a}</sup> ÷ ${v}<sup>${b}</sup>`,
          answer: `${v}<sup>${a - b}</sup>`,
        };
      },
    },
    {
      name: "Power of a Product Rule",
      generate: () => {
        const v = pick(variables);
        const x = rand(1, 5);
        const y = rand(1, 5);
        const n = rand(1, 5);
        return {
          problem: `(${v}<sup>${x}</sup> × ${v}<sup>${y}</sup>)<sup>${n}</sup>`,
          answer: `${v}<sup>${(x + y) * n}</sup>`,
        };
      },
    },
    {
      name: "Power of a Quotient Rule",
      generate: () => {
        const v = pick(variables);
        const x = rand(1, 5);
        const y = rand(1, 5);
        const n = rand(1, 5);
        return {
          problem: `(${v}<sup>${x}</sup> ÷ ${v}<sup>${y}</sup>)<sup>${n}</sup>`,
          answer: `${v}<sup>${(x - y) * n}</sup>`,
        };
      },
    },
  ];

  let score = 0;
  let maxScore = 50;
  let currentCorrectAnswer = null;

  function nextProblem() {
    currentCorrectAnswer = null;
    const selectedLaw = pick(laws);
    const prob = selectedLaw.generate();
    currentCorrectAnswer = selectedLaw.name;

    const problemEl = document.getElementById("problem");
    const choicesContainer = document.getElementById("choices-container");
    const feedbackEl = document.getElementById("feedback");
    const nextBtn = document.getElementById("next-btn");

    if (!problemEl || !choicesContainer || !feedbackEl || !nextBtn) {
      console.warn(
        "Missing DOM elements for level 1 game (problem, choices-container, feedback, next-btn)."
      );
      return;
    }

    problemEl.innerHTML = prob.problem;
    choicesContainer.innerHTML = "";
    feedbackEl.textContent = "";
    nextBtn.classList.add("hidden");

    shuffle(laws.map((l) => l.name)).forEach((lawName) => {
      const b = document.createElement("button");
      b.className = "secondary";
      b.textContent = lawName;
      b.type = "button";
      b.onclick = () => checkAnswer(lawName);
      choicesContainer.appendChild(b);
    });

    renderMathJax();
  }

  function checkAnswer(selected) {
    const fb = document.getElementById("feedback");
    const choicesContainer = document.getElementById("choices-container");

    if (!fb || !choicesContainer) return;

    // Disable all buttons so user can't click again
    choicesContainer
      .querySelectorAll("button")
      .forEach((b) => (b.disabled = true));

    fb.style.transition = "all 0.5s ease";
    fb.style.padding = "8px 15px";
    fb.style.borderRadius = "8px";
    fb.style.fontWeight = "bold";
    fb.style.fontFamily = "'Orbitron', sans-serif"; // futuristic font
    fb.style.textAlign = "center";
    fb.style.boxShadow = "0 0 15px rgba(0,0,0,0.3)";

    if (selected === currentCorrectAnswer) {
      fb.textContent = "✔ Correct!";
      fb.style.color = "#00ffea"; // neon cyan
      fb.style.backgroundColor = "rgba(0,0,0,0.2)"; // semi-transparent dark
      fb.style.textShadow = "0 0 8px #00ffea, 0 0 16px #00ffea";
      score += 1;

      // 🟢 Add points to global userPoints and update home display
      userPoints += 1; // example: +1 points per correct answer
      const pointsDisplay = document.getElementById("user-points");
      if (pointsDisplay) pointsDisplay.textContent = userPoints;
      updateRank(userPoints);
      localStorage.setItem(`${currentUser}_points`, userPoints);
    } else {
      fb.textContent = `✖ Correct: ${currentCorrectAnswer}`;
      fb.style.color = "#ff2d55"; // neon pink/red
      fb.style.backgroundColor = "rgba(0,0,0,0.2)";
      fb.style.textShadow = "0 0 8px #ff2d55, 0 0 16px #ff2d55";
    }

    updateProgress();

    const nextBtn = document.getElementById("next-btn");
    if (nextBtn) nextBtn.classList.remove("hidden");
  }

  function updateProgress() {
    const bar = document.getElementById("health-bar1");
    const text = document.getElementById("health-text1");
    if (bar) bar.style.width = `${(score / maxScore) * 100}%`;
    if (text) text.textContent = `${score} / ${maxScore}`;
  }

  // wire next button
  btn("next-btn", () => nextProblem());

  // =================
  // BUTTON NAVIGATION
  // =================
  btn("lesson-btn", () => show("lesson-menu"));
  btn("review-btn", loadReviewButtons);
  btn("new-topic-btn", loadNewTopicButtons);

  btn("level1-btn", () => show("level1-start-screen"));
  btn("level1-start-btn", () => {
    score = 0;
    updateProgress();
    show("level1-screen");
    nextProblem();
  });

  // === BACK BUTTONS ===
  // All buttons with class "back-btn":
  document.querySelectorAll(".back-btn").forEach((b) => {
    const id = b.id || "";
    if (id === "back-lesson-from-review" || id === "back-lesson-from-new") {
      b.addEventListener("click", () => show("lesson-menu"));
    } else {
      b.addEventListener("click", () => show("home"));
    }
  });

  // Optional old pattern: if you used .back-btn1 elsewhere, keep this safe
  document
    .querySelectorAll(".back-btn1")
    .forEach((b) =>
      b.addEventListener("click", () => show("level1-start-screen"))
    );

  renderMathJax();

  // =====================
  // LEVEL 2 — Fixed Module
  // =====================

  /* --- DOM references (guarded) --- */
  const level2StartBtn = document.getElementById("level2-start-btn");
  const nextBtn2 = document.getElementById("next-btn2");
  const healthBar2 = document.getElementById("health-bar2");
  const healthText2 = document.getElementById("health-text2");
  const choicesContainer2 = document.getElementById("choices-container2");
  const problem2El = document.getElementById("problem2");
  const phaseTitle2El = document.getElementById("phase-title2");

  /* quick guard — if HTML isn't present, warn and skip */
  if (!choicesContainer2 || !problem2El || !phaseTitle2El) {
    console.warn(
      "Level 2: Important DOM nodes missing (choices-container2, problem2, phase-title2). Level 2 module skipped."
    );
  } else {
    // state
    let currentLaw2 = "";
    let currentProblem2 = "";
    let correctAnswer2 = "";
    let phase2 = 1;
    let score2 = 0;
    const maxScore2 = 50;

    // helpers (local)
    const rand2 = (min, max) =>
      Math.floor(Math.random() * (max - min + 1)) + min;
    const pick2 = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const shuffle2 = (arr) => arr.slice().sort(() => Math.random() - 0.5);

    const variables2 = ["a", "b", "x", "y", "m", "n"];
    const randomVar2 = () =>
      variables2[Math.floor(Math.random() * variables2.length)];

    function randomWrongAnswer2(correct) {
      if (typeof correct !== "string") return correct;
      const match = correct.match(/<sup>(-?\d+)<\/sup>/);
      if (!match) {
        // fallback: append a small change
        return correct + " ";
      }
      const exp = parseInt(match[1], 10);
      let wrongExp = exp;
      while (wrongExp === exp) wrongExp = exp + rand2(-3, 3);
      return correct.replace(/<sup>-?\d+<\/sup>/, `<sup>${wrongExp}</sup>`);
    }

    const laws2 = [
      {
        name: "Product Rule",
        generate: () => {
          const v = randomVar2();
          const a = rand2(-6, 0),
            b = rand2(-2, 2);
          return {
            problem: `${v}<sup>${a}</sup> × ${v}<sup>${b}</sup>`,
            answer: `${v}<sup>${a + b}</sup>`,
          };
        },
      },
      {
        name: "Power Rule",
        generate: () => {
          const v = randomVar2();
          const a = rand2(-5, 5),
            b = rand2(-5, 1);
          return {
            problem: `(${v}<sup>${a}</sup>)<sup>${b}</sup>`,
            answer: `${v}<sup>${a * b}</sup>`,
          };
        },
      },
      {
        name: "Quotient Rule",
        generate: () => {
          const v = randomVar2();
          const a = rand2(-4, 4),
            b = rand2(-3, 1);
          return {
            problem: `${v}<sup>${a}</sup> ÷ ${v}<sup>${b}</sup>`,
            answer: `${v}<sup>${a - b}</sup>`,
          };
        },
      },
      {
        name: "Power of a Product Rule",
        generate: () => {
          const v = randomVar2();
          const x = rand2(-5, 1),
            y = rand2(-5, 2),
            n = rand2(-5, 2);
          return {
            problem: `(${v}<sup>${x}</sup> × ${v}<sup>${y}</sup>)<sup>${n}</sup>`,
            answer: `${v}<sup>${(x + y) * n}</sup>`,
          };
        },
      },
      {
        name: "Power of a Quotient Rule",
        generate: () => {
          const v = randomVar2();
          const x = rand2(-4, 3),
            y = rand2(-4, 3),
            n = rand2(-4, 3);
          return {
            problem: `(${v}<sup>${x}</sup> ÷ ${v}<sup>${y}</sup>)<sup>${n}</sup>`,
            answer: `${v}<sup>${(x - y) * n}</sup>`,
          };
        },
      },
    ];

    // UI helpers
    function showLevel2StartScreen() {
      // assume you use show("level2-start-screen") elsewhere (btn helper) — this is just convenience
      if (typeof show === "function") show("level2-start-screen");
    }
    btn("level2-btn", () => show("level2-start-screen"));
    function updateProgress2() {
      if (healthBar2) healthBar2.style.width = `${(score2 / maxScore2) * 100}%`;
      if (healthText2) healthText2.textContent = `${score2} / ${maxScore2}`;
    }

    function disableChoices2() {
      document
        .querySelectorAll("#choices-container2 button")
        .forEach((b) => (b.disabled = true));
    }

    // Phase flows
    function newProblem2() {
      if (!choicesContainer2) return;
      if (nextBtn2) nextBtn2.classList.add("hidden");
      phase2 = 1;

      const lawObj = pick2(laws2);
      currentLaw2 = String(lawObj.name || "").trim();
      const { problem, answer } = lawObj.generate();
      currentProblem2 = problem;
      correctAnswer2 = String(answer || "").trim();

      if (phaseTitle2El)
        phaseTitle2El.textContent =
          "Phase 1: Identify which Law applies to this expression";
      if (problem2El) problem2El.innerHTML = problem;
      choicesContainer2.innerHTML = "";
      showLawChoices2();
      if (typeof renderMathJax === "function") renderMathJax();
    }

    function showLawChoices2() {
      choicesContainer2.innerHTML = "";
      const names = shuffle2(laws2.map((l) => l.name));
      names.forEach((lawName) => {
        const btn = document.createElement("button");
        btn.className = "secondary";
        btn.type = "button";
        btn.textContent = lawName;
        btn.addEventListener("click", () => checkPhase1_2(lawName));
        choicesContainer2.appendChild(btn);
      });
    }

    function checkPhase1_2(selected) {
      // normalize strings for comparison
      const sel = String(selected || "").trim();
      const correct = String(currentLaw2 || "").trim();

      // color buttons and disable them
      document.querySelectorAll("#choices-container2 button").forEach((btn) => {
        const txt = String(btn.textContent || "").trim();
        btn.disabled = true;
        if (txt === correct) {
          btn.style.backgroundColor = "#00c853";
          btn.style.color = "#fff";
        } else if (txt === sel) {
          btn.style.backgroundColor = "#d50000";
          btn.style.color = "#fff";
        } else {
          btn.style.opacity = "0.6";
        }
      });

      if (sel === correct) {
        // after short delay, present phase 2
        setTimeout(() => {
          showPhase2Choices();
        }, 650);
      } else {
        // user was wrong → only show Next so they can continue
        if (nextBtn2) nextBtn2.classList.remove("hidden");
      }
    }

    function showPhase2Choices() {
      // build options (1 correct + 3 wrongs)
      if (!choicesContainer2) return;
      choicesContainer2.innerHTML = "";
      if (phaseTitle2El)
        phaseTitle2El.textContent = "Phase 2: Simplify the Expression";

      const optionsSet = new Set([correctAnswer2]);
      while (optionsSet.size < 4) {
        optionsSet.add(randomWrongAnswer2(correctAnswer2));
      }
      const options = shuffle2(Array.from(optionsSet));

      options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.className = "secondary";
        btn.type = "button";
        btn.innerHTML = opt;
        btn.addEventListener("click", () => checkPhase2_2(opt));
        choicesContainer2.appendChild(btn);
      });

      if (typeof renderMathJax === "function") renderMathJax();
    }

    function checkPhase2_2(selected) {
      const sel = String(selected || "").trim();
      const corr = String(correctAnswer2 || "").trim();

      // color and disable
      document.querySelectorAll("#choices-container2 button").forEach((btn) => {
        const inner = String(btn.innerHTML || "").trim();
        btn.disabled = true;
        if (inner === corr) {
          btn.style.backgroundColor = "#00c853";
          btn.style.color = "#fff";
        } else if (inner === sel) {
          btn.style.backgroundColor = "#d50000";
          btn.style.color = "#fff";
        } else {
          btn.style.opacity = "0.6";
        }
      });

      // scoring
      if (sel === corr) {
        score2 += 2;
        updateProgress2();

        // 🟢 Add points to global userPoints and update home display
        userPoints += 2; // example: +1 points per correct answer
        const pointsDisplay = document.getElementById("user-points");
        if (pointsDisplay) pointsDisplay.textContent = userPoints;
        updateRank(userPoints);
        localStorage.setItem(`${currentUser}_points`, userPoints);
      }

      // show next to continue
      if (nextBtn2) nextBtn2.classList.remove("hidden");
    }

    // button wiring
    // the main start button (from level2-start-screen)
    if (level2StartBtn) {
      level2StartBtn.addEventListener("click", () => {
        score2 = 0;
        updateProgress2();
        if (typeof show === "function") show("level2-screen");
        newProblem2();
      });
    } else {
      console.warn("Level 2: start button (level2-start-btn) not found.");
    }

    // next button
    if (nextBtn2) {
      nextBtn2.addEventListener("click", () => newProblem2());
    } else {
      console.warn("Level 2: next button (next-btn2) not found.");
    }

    // expose function in case you want to call it from console for testing
    window._level2_newProblem = newProblem2;
    window._level2_showPhase2 = showPhase2Choices;
    // initialize (optional) — comment out if you do not want it auto-ready
    // newProblem2();
  }

  // =========================
  // Level 3 GAME
  // =========================
  btn("level3-btn", () => show("level3-start-screen"));

  // --- DOM references ---
  const level3Btn = document.getElementById("level3-btn");
  const level3StartScreen = document.getElementById("level3-start-screen");
  const level3Screen = document.getElementById("level3-screen");
  const level3StartBtn = document.getElementById("level3-start-btn");
  const backLevel3Btn = document.getElementById("level3-back-btn");
  const nextBtn3 = document.getElementById("level3-next-btn");
  const healthBar3 = document.getElementById("level3-health-bar");
  const healthText3 = document.getElementById("level3-health-text");
  const choicesContainer3 = document.getElementById("level3-choices-container");
  const problem3El = document.getElementById("level3-problem");
  const phaseTitle3El = document.getElementById("level3-phase-title");
  const submitBtn3 = document.getElementById("level3-submit-btn");

  // --- Game state ---
  let health3 = 1000;
  let currentPhase3 = 1;
  let currentProblem3 = {};
  let score3 = 0;
  let maxScore3 = 30;

  // --- Helper functions ---
  function sup(val) {
    return `<sup>${val}</sup>`;
  }

  function shuffle3(arr) {
    return arr.sort(() => Math.random() - 0.5);
  }

  function rand3(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randomWrongAnswer3(correct) {
    let exponent = parseInt(correct.match(/\d+/)?.[0] || 1);
    let wrongExp = exponent + rand3(-3, 3);
    if (wrongExp === exponent) wrongExp += 1;
    return `x${sup(wrongExp)}`;
  }

  // --- Screen management ---
  function show3(id) {
    if (id === "level3-start-screen") {
      level3StartScreen.classList.remove("hidden");
      level3Screen.classList.add("hidden");
    } else if (id === "level3-screen") {
      level3StartScreen.classList.add("hidden");
      level3Screen.classList.remove("hidden");
    }
  }

  // --- Initialize game ---
  function initializeLevel3Game() {
    score3 = 0;
    health = 1000;
    currentPhase = 1;

    updateProgress3();
    nextBtn3.classList.add("hidden");

    show("level3-screen");
    generateNewProblem3();
  }

  // --- Problem generation ---
  function generateNewProblem3() {
    let v = "x";
    let e1 = rand3(1, 5);
    let e2 = rand3(1, 5);
    let e3 = rand3(1, 5);
    let e4 = rand3(1, 5);
    let type = [3, 5, 7, 9, 10, 11, 12, 13][rand3(0, 7)];

    let expr, display, simplified, correctSets;

    switch (type) {
      case 3:
        expr = `(${v}^${e1} × ${v}^${e2})^${e3} ÷ ${v}^${e2}`;
        display = `(${v}${sup(e1)} × ${v}${sup(e2)})${sup(e3)} ÷ ${v}${sup(
          e2
        )}`;
        simplified = `${v}${sup((e1 + e2) * e3 - e2)}`;
        correctSets = [
          ["Power of a Product Rule", "1 Quotient Rule"],
          ["1 Product Rule", "1 Power Rule", "1 Quotient Rule"],
        ];
        break;

      case 5:
        expr = `(${v}^${e1} ÷ ${v}^${e2})^${e3} ÷ ${v}^${e2}`;
        display = `(${v}${sup(e1)} ÷ ${v}${sup(e2)})${sup(e3)} ÷ ${v}${sup(
          e2
        )}`;
        simplified = `${v}${sup((e1 - e2) * e3 - e2)}`;
        correctSets = [
          ["Power of a Quotient Rule", "1 Quotient Rule"],
          ["2 Quotient Rule", "1 Power Rule"],
        ];
        break;

      case 7:
        expr = `(${v}^${e1} ÷ ${v}^${e2})^${e3} × ${v}^${e2}`;
        display = `(${v}${sup(e1)} ÷ ${v}${sup(e2)})${sup(e3)} × ${v}${sup(
          e2
        )}`;
        simplified = `${v}${sup((e1 - e2) * e3 + e2)}`;
        correctSets = [
          ["Power of a Quotient Rule", "1 Product Rule"],
          ["1 Quotient Rule", "1 Power Rule", "1 Product Rule"],
        ];
        break;

      case 9:
        expr = `(${v}^${e1} × ${v}^${e2})^${e3} × ${v}^${e2}`;
        display = `(${v}${sup(e1)} × ${v}${sup(e2)})${sup(e3)} × ${v}${sup(
          e2
        )}`;
        simplified = `${v}${sup((e1 + e2) * e3 + e2)}`;
        correctSets = [
          ["Power of a Product Rule", "1 Product Rule"],
          ["2 Product Rule", "1 Power Rule"],
        ];
        break;

      case 10:
        expr = `(( ${v}^${e1} × ${v}^${e2} )^${e3} ÷ ${v}^${e4})^${e2}`;
        display = `((${v}${sup(e1)} × ${v}${sup(e2)})${sup(e3)} ÷ ${v}${sup(
          e4
        )})${sup(e2)}`;
        simplified = `${v}${sup(((e1 + e2) * e3 - e4) * e2)}`;
        correctSets = [
          ["Power of a Product Rule", "1 Quotient Rule", "1 Power Rule"],
          ["1 Product Rule", "2 Power Rule", "1 Quotient Rule"],
        ];
        break;

      case 11:
        expr = `(( ${v}^${e1} ÷ ${v}^${e2} )^${e3} × ${v}^${e4})^${e2}`;
        display = `((${v}${sup(e1)} ÷ ${v}${sup(e2)})${sup(e3)} × ${v}${sup(
          e4
        )})${sup(e2)}`;
        simplified = `${v}${sup(((e1 - e2) * e3 + e4) * e2)}`;
        correctSets = [
          ["Power of a Quotient Rule", "1 Product Rule", "1 Power Rule"],
          ["1 Quotient Rule", "2 Power Rule", "1 Product Rule"],
        ];
        break;

      case 12:
        expr = `(( ${v}^${e1} × ${v}^${e2} ) ÷ ( ${v}^${e3} × ${v}^${e4} ))^${e2}`;
        display = `((${v}${sup(e1)} × ${v}${sup(e2)}) ÷ (${v}${sup(
          e3
        )} × ${v}${sup(e4)}))${sup(e2)}`;
        simplified = `${v}${sup((e1 + e2 - e3 - e4) * e2)}`;
        correctSets = [["2 Product Rule", "1 Quotient Rule", "1 Power Rule"]];
        break;

      case 13:
        expr = `(( ${v}^${e1} ÷ ${v}^${e2} )^${e3} ÷ ( ${v}^${e3} × ${v}^${e4} ))^${e4}`;
        display = `((${v}${sup(e1)} ÷ ${v}${sup(e2)})${sup(e3)} ÷ (${v}${sup(
          e3
        )} × ${v}${sup(e4)}))${sup(e4)}`;
        simplified = `${v}${sup(((e1 - e2) * e3 - e3 - e4) * e4)}`;
        correctSets = [
          [
            "Power of a Quotient Rule",
            "1 Quotient Rule",
            "1 Product Rule",
            "1 Power Rule",
          ],
          ["2 Quotient Rule", "1 Power Rule", "1 Product Rule", "1 Power Rule"],
        ];
        break;
    }

    currentProblem = { expr, display, simplified, correctSets };
    updateProblemDisplay3();
  }

  const allLaws = [
    "1 Product Rule",
    "2 Product Rule",
    "1 Quotient Rule",
    "2 Quotient Rule",
    "1 Power Rule",
    "2 Power Rule",
    "Power of a Product Rule",
    "Power of a Quotient Rule",
  ];

  let selectedLaws3 = [];
  const maxSelections3 = 4;

  // --- Display problem & choices ---
  function updateProblemDisplay3() {
    problem3El.innerHTML = currentProblem.display;
    phaseTitle3El.textContent =
      "Select the correct rules that must be applied to simplify the expression:";
    updateChoicesDisplay3(allLaws);
  }

  function updateChoicesDisplay3(laws) {
    choicesContainer3.innerHTML = "";
    laws.forEach((law) => {
      const btn = document.createElement("button");
      btn.textContent = law;
      btn.classList.add("choice-btn");
      btn.addEventListener("click", () => handleLawSelection3(law, btn));
      choicesContainer3.appendChild(btn);
      submitBtn3.classList.remove("hidden");
    });
  }

  function handleLawSelection3(law, btn) {
    const ruleType = law.includes("Power of")
      ? law
      : law.split(" ").slice(1).join(" ");

    const existing = selectedLaws3.find((l) => {
      const type = l.includes("Power of") ? l : l.split(" ").slice(1).join(" ");
      return type === ruleType;
    });

    if (existing && existing !== law) {
      const btns = document.querySelectorAll(
        "#level3-choices-container button"
      );
      btns.forEach((b) => {
        if (b.textContent === existing) {
          b.classList.remove("selected-law");
          b.style.backgroundColor = "";
          b.style.color = "";
        }
      });
      selectedLaws3 = selectedLaws3.filter((l) => l !== existing);
    }

    if (selectedLaws3.includes(law)) {
      selectedLaws3 = selectedLaws3.filter((l) => l !== law);
      btn.classList.remove("selected-law");
      btn.style.backgroundColor = "";
      btn.style.color = "";
    } else {
      if (selectedLaws3.length < 4) {
        selectedLaws3.push(law);
        btn.classList.add("selected-law");
        btn.style.backgroundColor = "#ffd600";
        btn.style.color = "#000";
      }
    }
  }

  submitBtn3.addEventListener("click", () => {
    if (selectedLaws3.length === 0) return;

    const correctSet = currentProblem.correctSets[0];
    let fullyCorrect = true;

    document
      .querySelectorAll("#level3-choices-container button")
      .forEach((b) => {
        const law = b.textContent;

        if (selectedLaws3.includes(law)) {
          if (correctSet.includes(law)) {
            b.style.backgroundColor = "#00c853";
            b.style.color = "#fff";
            submitBtn3.classList.add("hidden");
          } else {
            b.style.backgroundColor = "#d50000";
            b.style.color = "#fff";
            fullyCorrect = false;
            submitBtn3.classList.add("hidden");
          }
          b.disabled = true;
          submitBtn3.classList.add("hidden");
        } else {
          if (correctSet.includes(law)) {
            b.style.backgroundColor = "#2196f3";
            b.style.color = "#fff";
            submitBtn3.classList.add("hidden");
          }
          b.disabled = true;
          submitBtn3.classList.add("hidden");
        }
      });

    if (fullyCorrect) {
      currentPhase3 = 2;
      showPhase2Choices3();
    }

    submitBtn3.classList.add("hidden");
    nextBtn3.classList.remove("hidden");

    nextBtn3.onclick = () => {
      nextBtn3.classList.add("hidden");
      selectedLaws3 = [];
      generateNewProblem3();
    };
  });

  function handleChoiceSelection3(law, btn) {
    const ruleType = law.includes("Power of")
      ? law
      : law.split(" ").slice(1).join(" ");

    const existing = selectedLaws3.find((l) => {
      const type = l.includes("Power of") ? l : l.split(" ").slice(1).join(" ");
      return type === ruleType;
    });

    if (existing && existing !== law) {
      const btns = document.querySelectorAll(
        "#level3-choices-container button"
      );
      btns.forEach((b) => {
        if (b.textContent === existing) {
          b.classList.remove("selected-law");
          b.style.backgroundColor = "";
          b.style.color = "";
        }
      });
      selectedLaws3 = selectedLaws3.filter((l) => l !== existing);
    }

    // Toggle selection
    if (selectedLaws3.includes(law)) {
      selectedLaws3 = selectedLaws3.filter((l) => l !== law);
      btn.classList.remove("selected-law");
      btn.style.backgroundColor = "";
      btn.style.color = "";
    } else {
      if (selectedLaws3.length < maxSelections3) {
        selectedLaws3.push(law);
        btn.classList.add("selected-law");
        btn.style.backgroundColor = "#ffd600";
        btn.style.color = "#000";
      }
    }

    // Check if user has selected all required laws
    checkPhase1Selections3();
  }

  // --- Show Phase 2 Choices ---
  function showPhase2Choices3() {
    phaseTitle3El.textContent = "Select the simplified expression:";

    const correctAnswer = currentProblem.simplified;

    // Generate 3 unique distractors
    let distractors = [];
    while (distractors.length < 3) {
      const wrong = randomWrongAnswer3(correctAnswer);
      if (!distractors.includes(wrong) && wrong !== correctAnswer) {
        distractors.push(wrong);
      }
    }

    // Combine correct answer + distractors
    const phase2Choices = [correctAnswer, ...distractors];

    // Shuffle choices
    const shuffledChoices = shuffle3(phase2Choices);

    choicesContainer3.innerHTML = "";

    // Add buttons for Phase 2 choices
    shuffledChoices.forEach((answer) => {
      const btn = document.createElement("button");

      // Wrap the expression for MathJax
      btn.innerHTML = `${answer}`;
      btn.classList.add("choice-btn");

      // Handle selection
      btn.addEventListener("click", () => handlePhase2Answer3(answer, btn));

      choicesContainer3.appendChild(btn);
    });

    // Render MathJax
    MathJax.Hub.Queue(["Typeset", MathJax.Hub]);
  }

  // --- Handle Phase 2 Answer Selection ---
  function handlePhase2Answer3(selectedAnswer, btn) {
    // Disable all buttons once a choice is made
    document
      .querySelectorAll("#level3-choices-container button")
      .forEach((button) => {
        button.disabled = true;
      });

    // Check if the selected answer is correct
    const correctAnswer = currentProblem.simplified;
    if (selectedAnswer === correctAnswer) {
      btn.style.backgroundColor = "#00c853";
      btn.style.color = "#fff";
      score3 += 3;

      // 🟢 Add points to global userPoints and update home display
      userPoints += 3; // example: +10 points per correct answer
      const pointsDisplay = document.getElementById("user-points");
      if (pointsDisplay) pointsDisplay.textContent = userPoints;
      updateRank(userPoints);
      localStorage.setItem(`${currentUser}_points`, userPoints);
    } else {
      btn.style.backgroundColor = "#d50000";
      btn.style.color = "#fff";
    }

    updateProgress3();

    showNextBtn();
  }

  // --- Show Next Button ---
  function showNextBtn() {
    nextBtn3.classList.remove("hidden");
    level3Screen.classList.add("hidden");
  }

  // --- Event listeners ---

  nextBtn3.addEventListener("click", () => {
    generateNewProblem3();
    nextBtn3.classList.add("hidden");
  });

  function updateProgress3() {
    if (healthBar3) healthBar3.style.width = `${(score3 / maxScore3) * 100}%`;
    if (healthText3) healthText3.textContent = `${score3} / ${maxScore3}`;
  }

  function showNextBtn() {
    nextBtn3.classList.remove("hidden");
    level3Screen.classList.add("hidden");
  }

  // --- Event listeners ---
  level3Btn.addEventListener("click", () => show("level3-start-screen"));
  level3StartBtn.addEventListener("click", initializeLevel3Game);
  nextBtn3.addEventListener("click", () => {
    generateNewProblem3();
    nextBtn3.classList.add("hidden");
  });

  const LEVEL_THRESHOLDS = {
    2: 50, // Level 2 unlocked after 50 points in Level 1
    3: 50, // Level 3 unlocked after 50 points in Level 2
  };
});
