function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function reduceFraction(n, d) {
  const g = gcd(n, d);
  return { n: n / g, d: d / g, g };
}

function parseIntSafe(text) {
  const t = String(text).trim();
  if (!/^-?\d+$/.test(t)) return null;
  return parseInt(t, 10);
}

function makeProblem(difficulty) {
  const config = difficulty === "medium"
    ? { dens: [4, 5, 6, 8, 9, 10, 12, 14], maxNumBoost: 2 }
    : { dens: [3, 4, 5, 6, 8, 9, 10, 12], maxNumBoost: 1 };

  let d1 = config.dens[randInt(0, config.dens.length - 1)];
  let d2 = config.dens[randInt(0, config.dens.length - 1)];
  while (d1 === d2) d2 = config.dens[randInt(0, config.dens.length - 1)];

  const n1 = randInt(1, d1 - 1);
  const n2 = randInt(1, d2 - 1);

  const lcd = lcm(d1, d2);
  const eq1 = n1 * (lcd / d1);
  const eq2 = n2 * (lcd / d2);
  const sumN = eq1 + eq2;
  const sumD = lcd;
  const reduced = reduceFraction(sumN, sumD);

  return { n1, d1, n2, d2, lcd, eq1, eq2, sumN, sumD, reduced };
}

function buildProblem(index, prob) {
  const wrapper = document.createElement("div");
  wrapper.className = "problem";
  wrapper.dataset.sumN = String(prob.reduced.n);
  wrapper.dataset.sumD = String(prob.reduced.d);

  const top = document.createElement("div");
  top.className = "problem-top";

  const qnum = document.createElement("div");
  qnum.className = "qnum";
  qnum.textContent = `${index}.`;

  const prompt = document.createElement("div");
  prompt.className = "prompt";
  prompt.textContent = "Add the fractions:";

  top.appendChild(qnum);
  top.appendChild(prompt);

  const main = document.createElement("div");
  main.className = "problem-main";

  const panel = document.createElement("div");
  panel.className = "panel";

  const title = document.createElement("h3");
  title.textContent = "Compute the sum";

  const fracRow = document.createElement("div");
  fracRow.className = "fracRow";

  const frac1 = document.createElement("div");
  frac1.className = "frac";
  frac1.innerHTML = `<div class="num">${prob.n1}</div><div class="den">${prob.d1}</div>`;

  const plus = document.createElement("div");
  plus.textContent = "+";

  const frac2 = document.createElement("div");
  frac2.className = "frac";
  frac2.innerHTML = `<div class="num">${prob.n2}</div><div class="den">${prob.d2}</div>`;

  const equals = document.createElement("div");
  equals.textContent = "=";

  fracRow.appendChild(frac1);
  fracRow.appendChild(plus);
  fracRow.appendChild(frac2);
  fracRow.appendChild(equals);

  const answerRow = document.createElement("div");
  answerRow.className = "answerRow";

  const fracLabel = document.createElement("div");
  fracLabel.className = "fracLabel";
  fracLabel.textContent = "Answer:";

  const inN = document.createElement("input");
  inN.type = "text";
  inN.inputMode = "numeric";
  inN.placeholder = "top";
  inN.className = "ansN";

  const slash = document.createElement("div");
  slash.className = "slash";
  slash.textContent = "/";

  const inD = document.createElement("input");
  inD.type = "text";
  inD.inputMode = "numeric";
  inD.placeholder = "bottom";
  inD.className = "ansD";

  const qfb = document.createElement("div");
  qfb.className = "qfeedback";

  const btnHint = document.createElement("button");
  btnHint.type = "button";
  btnHint.className = "smallBtn";
  btnHint.textContent = "Hint";
  btnHint.addEventListener("click", () => {
    qfb.innerHTML = `LCD = <strong>${prob.lcd}</strong> | ${prob.n1}/${prob.d1} → ${prob.eq1}/${prob.lcd}, ${prob.n2}/${prob.d2} → ${prob.eq2}/${prob.lcd}`;
    qfb.style.color = "#6b7280";
  });

  const btnReset = document.createElement("button");
  btnReset.type = "button";
  btnReset.className = "smallBtn";
  btnReset.textContent = "Clear";
  btnReset.addEventListener("click", () => {
    inN.value = "";
    inD.value = "";
    clearMarks();
  });

  const clearMarks = () => {
    inN.classList.remove("correct", "wrong");
    inD.classList.remove("correct", "wrong");
    qfb.textContent = "";
    qfb.style.color = "";
  };

  inN.addEventListener("input", clearMarks);
  inD.addEventListener("input", clearMarks);

  answerRow.appendChild(fracLabel);
  answerRow.appendChild(inN);
  answerRow.appendChild(slash);
  answerRow.appendChild(inD);
  answerRow.appendChild(btnHint);
  answerRow.appendChild(btnReset);

  panel.appendChild(title);
  panel.appendChild(fracRow);
  panel.appendChild(answerRow);
  panel.appendChild(qfb);

  main.appendChild(panel);

  wrapper.appendChild(top);
  wrapper.appendChild(main);

  return wrapper;
}

function newSet() {
  const quiz = document.getElementById("quiz");
  const globalFeedback = document.getElementById("globalFeedback");
  quiz.innerHTML = "";
  globalFeedback.textContent = "";
  globalFeedback.style.color = "";

  const count = parseInt(document.getElementById("count").value, 10);
  const difficulty = document.getElementById("difficulty").value;

  for (let i = 1; i <= count; i++) {
    quiz.appendChild(buildProblem(i, makeProblem(difficulty)));
  }
}

function checkAll() {
  const rows = document.querySelectorAll(".problem");
  const globalFeedback = document.getElementById("globalFeedback");
  let allCorrect = true;
  let correctCount = 0;

  rows.forEach(row => {
    const targetN = parseInt(row.dataset.sumN, 10);
    const targetD = parseInt(row.dataset.sumD, 10);

    const inN = row.querySelector(".ansN");
    const inD = row.querySelector(".ansD");
    const qfb = row.querySelector(".qfeedback");

    const userN = parseIntSafe(inN.value);
    const userD = parseIntSafe(inD.value);

    if (userN === null || userD === null || userD === 0) {
      inN.classList.add("wrong");
      inD.classList.add("wrong");
      qfb.textContent = "Fix inputs";
      qfb.style.color = "#e74c3c";
      allCorrect = false;
      return;
    }

    const equivalent = (userN * targetD === targetN * userD);
    const simplest = (gcd(userN, userD) === 1);
    const matchesReduced = (userN === targetN && userD === targetD);

    if (equivalent && simplest && matchesReduced) {
      inN.classList.remove("wrong");
      inD.classList.remove("wrong");
      inN.classList.add("correct");
      inD.classList.add("correct");
      qfb.textContent = "✅ Correct";
      qfb.style.color = "#27ae60";
      correctCount++;
    } else {
      inN.classList.remove("correct");
      inD.classList.remove("correct");
      inN.classList.add("wrong");
      inD.classList.add("wrong");

      if (!equivalent) qfb.textContent = "Not equal to the sum";
      else if (!simplest) qfb.textContent = "Simplify your answer";
      else qfb.textContent = "Check numerator/denominator";

      qfb.style.color = "#e74c3c";
      allCorrect = false;
    }
  });

  if (allCorrect) {
    showFireworks();
  } else {
    globalFeedback.textContent = "Some are off. Fix the red ones and check again.";
    globalFeedback.style.color = "#e74c3c";
  }

  // Track quiz result
  if (window.MathlisAppTracker) {
    window.MathlisAppTracker.trackQuizResult({
      tab: 'addfractions',
      score: correctCount,
      total: rows.length,
      difficulty: document.getElementById('difficulty').value,
      durationMs: 0
    });
  }
}

// --- Fireworks & Progression ---

function showFireworks() {
  const overlay = document.getElementById('fireworksOverlay');
  if (overlay) overlay.style.display = 'flex';
  startFireworksAnimation();
}

function startFireworksAnimation() {
  const canvas = document.getElementById('fireworksCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  let particles = [];
  const colors = ['#ff0000', '#ffa500', '#ffff00', '#008000', '#0000ff', '#4b0082', '#ee82ee',
                  '#14b8a6', '#6366f1', '#ec4899', '#f59e0b'];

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

  const overlay = document.getElementById('fireworksOverlay');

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



document.getElementById("btnNew").addEventListener("click", newSet);
document.getElementById("btnCheck").addEventListener("click", checkAll);

if (document.getElementById('fireworksClose')) {
  document.getElementById('fireworksClose').onclick = () => {
    document.getElementById('fireworksOverlay').style.display = 'none';
  };
}


newSet();

if (window.MathlisAppTracker) {
  window.MathlisAppTracker.trackTabVisit('addfractions');
}
