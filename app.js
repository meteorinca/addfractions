/**
 * 🔢 MASTERING FRACTIONS - CORE LOGIC
 * Refactored for Add, Subtract, Multiply, and Divide
 */

// --- Math Utilities ---

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    a %= b;
    [a, b] = [b, a];
  }
  return a;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function simplify(n, d) {
  const common = gcd(n, d);
  return { n: n / common, d: d / common };
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// --- App State ---

let currentMode = 'add';
let problems = [];

const MODE_CONFIG = {
  add: {
    title: "Adding Fractions",
    icon: "➕",
    video: "https://www.youtube.com/embed/5juto2ze8Lg",
    next: "subtract",
    hints: `
            <div class="step">
                <div><span class="step-number">1</span> <strong>Find the LCD</strong></div>
                <div class="example">The Least Common Denominator is the smallest number both denominators divide into.</div>
            </div>
            <div class="step">
                <div><span class="step-number">2</span> <strong>Equivalent Fractions</strong></div>
                <div class="example">Multiply top and bottom so both fractions have the same denominator.</div>
            </div>
            <div class="step">
                <div><span class="step-number">3</span> <strong>Add Numerators</strong></div>
                <div class="example">Add the tops, keep the bottom the same!</div>
            </div>
        `,
    reference: [
      { title: "Same Denominators", formula: "a/c + b/c = (a+b)/c", example: "1/4 + 2/4 = 3/4" },
      { title: "Different Denominators", formula: "a/b + c/d = (ad+bc)/bd", example: "1/2 + 1/3 = 5/6" }
    ]
  },
  subtract: {
    title: "Subtracting Fractions",
    icon: "➖",
    video: "https://www.youtube.com/embed/SZAviL0i-Ek",
    next: "multiply",
    hints: `
            <div class="step">
                <div><span class="step-number">1</span> <strong>LCD First</strong></div>
                <div class="example">Just like adding, you need the same size slices (denominators).</div>
            </div>
            <div class="step">
                <div><span class="step-number">2</span> <strong>Subtract Numerators</strong></div>
                <div class="example">Only subtract the top numbers.</div>
            </div>
        `,
    reference: [
      { title: "Formula", formula: "a/c - b/c = (a-b)/c", example: "3/4 - 1/4 = 2/4 = 1/2" },
      { title: "Tip", formula: "Butterfly Method works here too!", example: "Right diag - Left diag" }
    ]
  },
  multiply: {
    title: "Multiplying Fractions",
    icon: "✖️",
    video: "https://www.youtube.com/embed/qmfXyL7D688",
    next: "divide",
    hints: `
            <div class="step">
                <div><span class="step-number">1</span> <strong>Straight Across</strong></div>
                <div class="example">Multiply numerators. Then multiply denominators.</div>
            </div>
            <div class="step">
                <div><span class="step-number">2</span> <strong>Simplify</strong></div>
                <div class="example">Look for common factors to make the fraction smaller.</div>
            </div>
        `,
    reference: [
      { title: "Basic Rule", formula: "(a/b) × (c/d) = (ac)/(bd)", example: "2/3 × 4/5 = 8/15" },
      { title: "Cross-Cancelling", formula: "Reduce before you multiply", example: "Faster and easier!" }
    ]
  },
  divide: {
    title: "Dividing Fractions",
    icon: "➗",
    video: "https://www.youtube.com/embed/4lkq3DgvmGw",
    next: "add", // Loop back or stop
    hints: `
            <div class="step">
                <div><span class="step-number">1</span> <strong>Keep-Change-Flip (KCF)</strong></div>
                <div class="example">Keep the first fraction, Change ÷ to ×, Flip the second fraction.</div>
            </div>
            <div class="step">
                <div><span class="step-number">2</span> <strong>Multiply</strong></div>
                <div class="example">Now just multiply straight across.</div>
            </div>
        `,
    reference: [
      { title: "Formula", formula: "(a/b) ÷ (c/d) = (a/b) × (d/c)", example: "1/2 ÷ 1/3 = 1/2 × 3/1 = 3/2" },
      { title: "Visual", formula: "How many (c/d) fit into (a/b)?", example: "It's about grouping!" }
    ]
  }
};

// --- Problem Generation ---

function generateProblem(mode, difficulty) {
  const range = difficulty === 'easy' ? [2, 6] : (difficulty === 'medium' ? [2, 10] : [3, 15]);

  let n1 = randInt(1, range[1] - 1);
  let d1 = randInt(range[0], range[1]);
  let n2 = randInt(1, range[1] - 1);
  let d2 = randInt(range[0], range[1]);

  // Ensure proper fractions for easy/medium
  if (difficulty !== 'hard') {
    if (n1 >= d1) n1 = d1 - 1;
    if (n2 >= d2) n2 = d2 - 1;
  }

  let targetN, targetD;

  switch (mode) {
    case 'add':
      targetN = n1 * d2 + n2 * d1;
      targetD = d1 * d2;
      break;
    case 'subtract':
      // Ensure positive result for easy
      if (n1 * d2 < n2 * d1) {
        [n1, d1, n2, d2] = [n2, d2, n1, d1];
      }
      targetN = n1 * d2 - n2 * d1;
      targetD = d1 * d2;
      break;
    case 'multiply':
      targetN = n1 * n2;
      targetD = d1 * d2;
      break;
    case 'divide':
      targetN = n1 * d2;
      targetD = d1 * n2;
      break;
  }

  const res = simplify(targetN, targetD);
  return { n1, d1, n2, d2, targetN: res.n, targetD: res.d, mode };
}

// --- UI Rendering ---

function renderReference() {
  const container = document.getElementById('reference-cards');
  const config = MODE_CONFIG[currentMode];
  container.innerHTML = config.reference.map(ref => `
        <div class="ref-card">
            <div class="ref-title">${ref.title}</div>
            <div class="ref-formula">${ref.formula}</div>
            <div class="ref-example">${ref.example}</div>
        </div>
    `).join('');
}

function renderHints() {
  const config = MODE_CONFIG[currentMode];
  document.getElementById('hints-title').textContent = config.title + " Tips";
  document.getElementById('method-content').innerHTML = config.hints;
  document.getElementById('hint-video').src = config.video;
}

function renderQuiz() {
  const quiz = document.getElementById('quiz');
  quiz.innerHTML = '';

  problems.forEach((prob, index) => {
    const opMap = { add: '+', subtract: '-', multiply: '×', divide: '÷' };

    const card = document.createElement('div');
    card.className = 'problem';
    card.innerHTML = `
            <div class="qnum">${index + 1}</div>
            <div class="problem-content">
                <div class="fraction-display">
                    <div class="fraction">
                        <div class="num">${prob.n1}</div>
                        <div class="den">${prob.d1}</div>
                    </div>
                    <div class="operator">${opMap[prob.mode]}</div>
                    <div class="fraction">
                        <div class="num">${prob.n2}</div>
                        <div class="den">${prob.d2}</div>
                    </div>
                    <div class="operator">=</div>
                    <div class="answer-input">
                        <div class="fraction-input">
                            <input type="number" class="ans-n" placeholder="?" data-index="${index}">
                            <div class="input-divider"></div>
                            <input type="number" class="ans-d" placeholder="?" data-index="${index}">
                        </div>
                    </div>
                </div>
                <div class="problem-feedback" id="feedback-${index}"></div>
            </div>
        `;
    quiz.appendChild(card);
  });
}

function updateMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  // Update hash for deep linking
  window.location.hash = mode;

  renderReference();
  renderHints();
  newSet();
}

function newSet() {
  const count = parseInt(document.getElementById('count').value);
  const difficulty = document.getElementById('difficulty').value;
  problems = [];
  for (let i = 0; i < count; i++) {
    problems.push(generateProblem(currentMode, difficulty));
  }
  renderQuiz();
  document.getElementById('globalFeedback').textContent = '';
}

// --- Validation Logic ---

function checkAll() {
  let allCorrect = true;
  const entries = document.querySelectorAll('.problem');

  entries.forEach((entry, index) => {
    const prob = problems[index];
    const inputN = entry.querySelector('.ans-n');
    const inputD = entry.querySelector('.ans-d');
    const feedback = entry.querySelector('.problem-feedback');

    const userN = parseInt(inputN.value);
    const userD = parseInt(inputD.value);

    if (isNaN(userN) || isNaN(userD)) {
      allCorrect = false;
      feedback.textContent = "Please fill both numbers.";
      feedback.style.color = "var(--error)";
      inputN.classList.add('wrong');
      inputD.classList.add('wrong');
      return;
    }

    if (userD === 0) {
      allCorrect = false;
      feedback.textContent = "Denominator cannot be zero.";
      feedback.style.color = "var(--error)";
      inputD.classList.add('wrong');
      return;
    }

    // Check equivalence and simplification
    const isEquivalent = (userN * prob.targetD === prob.targetN * userD);
    const isSimplified = (gcd(userN, userD) === 1);

    inputN.classList.remove('correct', 'wrong');
    inputD.classList.remove('correct', 'wrong');

    if (isEquivalent && isSimplified) {
      inputN.classList.add('correct');
      inputD.classList.add('correct');
      feedback.textContent = "✅ Correct!";
      feedback.style.color = "var(--success)";
    } else if (isEquivalent && !isSimplified) {
      allCorrect = false;
      inputN.classList.add('wrong');
      inputD.classList.add('wrong');
      feedback.textContent = "Close! Simplify your answer.";
      feedback.style.color = "var(--warning)";
    } else {
      allCorrect = false;
      inputN.classList.add('wrong');
      inputD.classList.add('wrong');
      feedback.textContent = "Not quite. Try again!";
      feedback.style.color = "var(--error)";
    }
  });

  if (allCorrect) {
    showFireworks();
  } else {
    document.getElementById('globalFeedback').textContent = "Keep going! Some answers need a little fix.";
    document.getElementById('globalFeedback').style.color = "var(--error)";
  }
}

// --- Fireworks & Progression ---

function showFireworks() {
  const overlay = document.getElementById('fireworksOverlay');
  overlay.style.display = 'flex';
  startFireworksTask();
}

function startFireworksTask() {
  const canvas = document.getElementById('fireworksCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  let particles = [];
  const colors = ['#ff0000', '#ffa500', '#ffff00', '#008000', '#0000ff', '#4b0082', '#ee82ee'];

  class Particle {
    constructor(x, y, color) {
      this.x = x;
      this.y = y;
      this.color = color;
      this.velocity = {
        x: (Math.random() - 0.5) * 8,
        y: (Math.random() - 0.5) * 8
      };
      this.alpha = 1;
      this.friction = 0.95;
    }
    draw() {
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2, false);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
    update() {
      this.velocity.x *= this.friction;
      this.velocity.y *= this.friction;
      this.x += this.velocity.x;
      this.y += this.velocity.y;
      this.alpha -= 0.01;
    }
  }

  function animate() {
    if (overlay.style.display === 'none') return;
    requestAnimationFrame(animate);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (Math.random() < 0.1) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 30; i++) {
        particles.push(new Particle(x, y, color));
      }
    }

    particles.forEach((p, i) => {
      if (p.alpha <= 0) {
        particles.splice(i, 1);
      } else {
        p.update();
        p.draw();
      }
    });
  }
  animate();
}

const overlay = document.getElementById('fireworksOverlay');
document.getElementById('fireworksClose').onclick = () => {
  overlay.style.display = 'none';
  const nextMode = MODE_CONFIG[currentMode].next;
  updateMode(nextMode);
};

// --- Initial Setup ---

document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.onclick = () => updateMode(btn.dataset.mode);
});

document.getElementById('btnNew').onclick = newSet;
document.getElementById('btnCheck').onclick = checkAll;

// Handle deep linking
window.onhashchange = () => {
  const hash = window.location.hash.slice(1);
  if (MODE_CONFIG[hash]) updateMode(hash);
};

// Initialize
const initialHash = window.location.hash.slice(1);
if (MODE_CONFIG[initialHash]) {
  updateMode(initialHash);
} else {
  updateMode('add');
}
