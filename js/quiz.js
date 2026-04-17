(function () {
  "use strict";

  const content = window.QUIZ_CONTENT;
  if (!content) {
    console.error("QUIZ_CONTENT не загружен");
    return;
  }

  const TYPES = ["A", "B", "C"];

  /** Подсчёт голосов и выбор преобладающего типа; при ничьей — приоритет A → B → C */
  function resolveResult(counts) {
    let max = -1;
    let winner = "A";
    for (const t of TYPES) {
      const n = counts[t] || 0;
      if (n > max) {
        max = n;
        winner = t;
      }
    }
    return winner;
  }

  const screenIntro = document.getElementById("screen-intro");
  const screenQuestion = document.getElementById("screen-question");
  const screenResult = document.getElementById("screen-result");
  const progressCurrent = document.getElementById("progress-current");
  const progressTotal = document.getElementById("progress-total");
  const progressFill = document.getElementById("progress-fill");
  const questionText = document.getElementById("question-text");
  const optionsEl = document.getElementById("question-options");
  const resultTitle = document.getElementById("result-title");
  const resultDesc = document.getElementById("result-description");
  const resultCta = document.getElementById("result-cta");
  const ctaBtn = document.getElementById("cta-button");

  let step = -1;
  const answers = [];

  function show(el) {
    [screenIntro, screenQuestion, screenResult].forEach((node) => {
      node.hidden = node !== el;
      node.setAttribute("aria-hidden", node.hidden ? "true" : "false");
    });
  }

  function renderQuestion(index) {
    const q = content.questions[index];
    const total = content.questions.length;
    progressCurrent.textContent = String(index + 1);
    progressTotal.textContent = String(total);
    if (progressFill) {
      progressFill.style.width =
        String(((index + 1) / total) * 100) + "%";
    }
    questionText.textContent = q.text;
    optionsEl.innerHTML = "";

    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-card";
      btn.dataset.type = opt.type;
      btn.setAttribute("aria-label", opt.text);
      btn.innerHTML =
        '<span class="option-card__inner"><span class="option-card__text">' +
        escapeHtml(opt.text) +
        "</span></span>";
      btn.addEventListener("click", () => selectOption(index, opt.type, btn));
      optionsEl.appendChild(btn);
    });
  }

  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function selectOption(questionIndex, type, buttonEl) {
    const cards = optionsEl.querySelectorAll(".option-card");
    cards.forEach((c) => {
      c.classList.remove("option-card--selected", "option-card--pulse");
    });
    buttonEl.classList.add("option-card--selected", "option-card--pulse");
    answers[questionIndex] = type;

    window.setTimeout(() => {
      if (questionIndex + 1 < content.questions.length) {
        step = questionIndex + 1;
        screenQuestion.classList.add("screen--exit");
        window.setTimeout(() => {
          screenQuestion.classList.remove("screen--exit");
          renderQuestion(step);
        }, 220);
      } else {
        finishQuiz();
      }
    }, 280);
  }

  function finishQuiz() {
    const counts = { A: 0, B: 0, C: 0 };
    answers.forEach((t) => {
      if (counts[t] !== undefined) counts[t]++;
    });
    const key = resolveResult(counts);
    const res = content.results[key];

    resultTitle.textContent = res.title;
    resultDesc.textContent = res.description;
    resultCta.textContent = content.cta.hint;
    ctaBtn.textContent = content.cta.button;
    ctaBtn.href = content.cta.href || "#";

    screenQuestion.classList.add("screen--exit");
    window.setTimeout(() => {
      show(screenResult);
      screenResult.classList.add("screen--enter");
      window.requestAnimationFrame(() => {
        screenResult.classList.remove("screen--enter");
      });
    }, 200);
  }

  document.getElementById("btn-start").addEventListener("click", () => {
    step = 0;
    answers.length = 0;
    renderQuestion(0);
    show(screenQuestion);
  });

  document.getElementById("btn-retry").addEventListener("click", () => {
    step = -1;
    show(screenIntro);
  });

  show(screenIntro);
})();
