// La ruta se guarda por separado: los quizzes antiguos no identificaban la lección.
const studyRoute = (() => {
  const key = "academia215_route_v1";
  const lessons = L.filter(lesson => !lesson.intro.includes("Próximamente"));
  const element = id => document.getElementById(id);
  const rows = [];
  let filter = "all";

  function readRoute() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(value?.done)) {
        return {
          last: Number(value.last),
          done: new Set(lessons.filter(lesson => value.done.includes(lesson.id)).map(lesson => lesson.id)),
        };
      }
    } catch {}
    return { last: null, done: new Set() };
  }
  let route = readRoute();

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ last: route.last, done: [...route.done] }));
    } catch {
      element("save-warning").hidden = false;
    }
  }

  function recommended() {
    const pending = lessons.filter(lesson => !route.done.has(lesson.id));
    return pending.find(lesson => lesson.id === route.last) || pending[0] || lessons[0];
  }

  function normalize(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function applyFilters() {
    const term = normalize(element("search").value.trim());
    let visible = 0;
    for (const { button, lesson, keywords } of rows) {
      const done = route.done.has(lesson.id);
      const statusMatches = filter === "all" || (filter === "done" ? done : !done);
      button.hidden = !statusMatches || !(keywords.includes(term) || normalize(button.querySelector("b").textContent).includes(term));
      if (!button.hidden) visible++;
    }
    element("no-lessons").hidden = visible > 0;
    element("grid").hidden = !visible;
  }

  function refresh() {
    const quizzes = readHistory("a215v2");
    const exams = readHistory("sim215");
    const scores = quizzes.map(item => Number(item.p)).concat(exams.map(item =>
      Number(item.pct ?? (item.correct / item.total * 100))
    )).filter(Number.isFinite);
    const percent = Math.round(100 * route.done.size / lessons.length);
    const ring = element("completion-ring");
    ring.textContent = percent + "%";
    ring.style.setProperty("--progress", percent + "%");
    element("completion-count").textContent = route.done.size + " / " + lessons.length;
    element("quiz-count").textContent = quizzes.length;
    element("best-mark").textContent = scores.length ? Math.round(Math.max(...scores)) + "%" : "—";
    element("exam-count").textContent = exams.length;
    element("resume-label").textContent = route.done.size === lessons.length ?
      "Repasar lecciones" : route.last ? "Continuar lección " + recommended().id : "Empezar a estudiar";
    for (const { button, lesson, state } of rows) {
      const done = route.done.has(lesson.id);
      button.dataset.state = done ? "done" : lesson.id === route.last ? "active" : "pending";
      state.textContent = done ? "Completada" : lesson.id === route.last ? "En curso" : "Pendiente";
    }
    applyFilters();
  }

  function lessonControls() {
    if (!cur) return;
    element("mark-done").textContent = route.done.has(cur.id) ? "Marcar como pendiente" : "Marcar como completada";
    const next = lessons[lessons.indexOf(cur) + 1];
    element("next-lesson").hidden = !next;
    element("next-lesson").onclick = next ? () => openLesson(next.id) : null;
  }

  function visit(id) {
    route.last = id;
    save();
    lessonControls();
  }

  function complete(id, done) {
    if (done) route.done.add(id);
    else route.done.delete(id);
    save();
    lessonControls();
  }

  function buildGrid() {
    for (const lesson of lessons) {
      const button = document.createElement("button");
      button.className = "lesson-row";
      const title = lesson.title.replace(/^L\d+: /, "");
      button.innerHTML = '<span class="lesson-number"></span><span class="lesson-caption"><b></b><small></small></span>' +
        '<span class="status"></span>' + academyIcon("chevron");
      button.querySelector(".lesson-number").textContent = String(lesson.id).padStart(2, "0");
      button.querySelector("b").textContent = title;
      button.querySelector("small").textContent = lesson.questions.length + " preguntas · " +
        lesson.terms.length + " términos · " + lesson.memory.length + " frases";
      button.onclick = () => openLesson(lesson.id);
      element("grid").append(button);
      rows.push({ button, lesson, state: button.querySelector(".status"), keywords: normalize(lesson.title + " " + lesson.intro) });

      const deck = document.createElement("button");
      deck.textContent = lesson.title;
      deck.onclick = () => {
        element("decks").close();
        cur = lesson;
        visit(lesson.id);
        startFC();
      };
      element("deck-list").append(deck);
    }
  }

  buildGrid();
  element("search").addEventListener("input", applyFilters);
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.onclick = () => {
      filter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(filterButton => {
        filterButton.setAttribute("aria-pressed", String(filterButton === button));
      });
      applyFilters();
    };
  });
  element("mark-done").onclick = () => complete(cur.id, !route.done.has(cur.id));
  element("continue").onclick = resumeLesson;
  element("listen").hidden = !window.speechSynthesis;
  document.addEventListener("academia:view", event => {
    if (event.detail === "home") refresh();
  });
  window.addEventListener("storage", event => {
    if (event.key === key || !event.key) route = readRoute();
    if (!element("home").classList.contains("hidden")) refresh();
    lessonControls();
  });
  document.addEventListener("academia:languagechange", applyFilters);
  goHome();
  return { visit, complete, recommended };
})();

function resumeLesson() {
  openLesson(studyRoute.recommended().id);
}

function openDecks() {
  document.getElementById("decks").showModal();
}
