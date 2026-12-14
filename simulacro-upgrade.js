(function () {
  'use strict';
  const PK_BASE_SCRIPTS = [
    'pk-synonyms.js','pk-traps.js','pk-blueprint.js','pk-schema.js','pk-storage.js',
    'pk-data-underwriting.js','pk-data-life.js','pk-data-annuities.js','pk-data-health.js',
    'pk-data-retirement.js','pk-data-florida.js','pk-data-medicare.js','pk-data-ltc.js',
    'pk-data-general.js','pk-data-material-filtrado.js','pk-data-nivel1.js','pk-data-nivel2.js','pk-data-nivel3.js',
    'pk-data-nivel4.js','pk-data-nivel5.js','pk-data-refuerzo.js','pk-data-disposiciones.js',
    'pk-data-campo.js','pk-data-killer-hmoppo.js','pk-data-killer-pilot.js','pk-data-sim128.js'
  ];

  const scripts = new Map();
  let pkLoadPromise;

  function loadScript(src) {
    if (!scripts.has(src)) {
      const script = document.createElement("script");
      script.src = src;
      // Descarga en paralelo y ejecuta en el orden de inserción.
      script.async = false;
      scripts.set(src, new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          scripts.delete(src);
          reject(new Error("No se pudo cargar " + src));
        };
        document.head.append(script);
      }));
    }
    return scripts.get(src);
  }

  async function buildBank() {
    await Promise.all([...PK_BASE_SCRIPTS, "pk-approved-sources.js"].map(loadScript));
    const sources = window.PK_APPROVED_SOURCE_INDEX.sources;
    await Promise.all(sources.map(source => loadScript(source.path)));
    await loadScript("pk-approved-registry.js");
    await loadScript("pk-loader-runtime.js?v=20260810-2");
    const status = window.PK_LOADER_STATUS;
    if (!window.PK_CONCEPTOS_FULL?.length || !sources.length || status?.loadedSources !== sources.length) {
      throw new Error("Banco de preguntas incompleto");
    }
  }

  function ensurePearsonBank() {
    if (!pkLoadPromise) {
      pkLoadPromise = buildBank().catch(error => {
        pkLoadPromise = null;
        throw error;
      });
    }
    return pkLoadPromise;
  }

  window.ensurePearsonBank = ensurePearsonBank;
  Object.defineProperty(window, "PK_BANK_READY", { get: ensurePearsonBank });


  function normalizeText(value){
    return String(value||'')
      .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  }

  function questionKey(q){
    return normalizeText(q && q.q);
  }

  function shuffled(items){
    const a=[...items];
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }

  function shuffleQuestionOptions(question){
    const copy={...question};
    const options=(question.o||[]).map((text,index)=>({text,index}));
    const mixed=shuffled(options);
    copy.o=mixed.map(item=>item.text);
    copy.a=mixed.findIndex(item=>item.index===question.a);
    return copy;
  }

  function academiaQuestions(){
    const out=[];
    if(typeof L==='undefined' || !Array.isArray(L)) return out;
    L.filter(l=>!(l.intro||'').includes('Próximamente')).forEach(l=>{
      (l.questions||[]).forEach(q=>{
        if(q && q.q && Array.isArray(q.o) && Number.isInteger(q.a)){
          out.push({...q,lessonId:l.id,lessonTitle:l.title,source:'academia'});
        }
      });
    });
    return out;
  }

  function pearsonQuestions(){
    const out=[];
    const areas=window.PK_AREAS_FULL||{};
    const concepts=[...(window.PK_CONCEPTOS_FULL||[])];
    const pilot=window.PK_KILLER_PILOT||[];

    concepts.forEach(c=>{
      const area=c.area||'pearson';
      const areaLabel=areas[area]||area;
      (c.variantes||c.variants||[]).forEach(v=>{
        if(v&&v.q&&Array.isArray(v.o)&&Number.isInteger(v.a)){
          out.push({...v,lessonId:'pk-'+area,lessonTitle:'Modo Trampa: '+areaLabel,source:'pearson'});
        }
      });
    });

    pilot.forEach(v=>{
      if(v&&v.q&&Array.isArray(v.o)&&Number.isInteger(v.a)){
        const area=v.area||'salud';
        out.push({...v,lessonId:'pk-'+area,lessonTitle:'Modo Trampa: '+(v.areaLabel||areas[area]||area),source:'pilot'});
      }
    });
    return out;
  }

  function uniqueQuestions(items){
    if(window.QUESTION_ROTATION){
      return window.QUESTION_ROTATION.dedupeItems(items);
    }
    const seen=new Set();
    const unique=[];
    for(const q of items){
      const key=questionKey(q);
      if(!key || seen.has(key)) continue;
      seen.add(key);
      unique.push(q);
    }
    return unique;
  }

  function readStoredArray(key){
    try{
      const value=JSON.parse(localStorage.getItem(key)||'[]');
      return Array.isArray(value) ? value : [];
    }catch(e){ return []; }
  }

  function selectRotating(pool,count){
    if(window.QUESTION_ROTATION){
      return window.QUESTION_ROTATION.select(pool,count,{
        storageKey:'sim215_seen_keys_v2',
        lastStorageKey:'sim215_last_keys',
        itemStorageKey:'sim215_seen_items_v3',
        cycleStorageKey:'sim215_rotation_cycle_v2',
        shuffleQuestions:true,
        shuffleOptions:true
      });
    }
    const uniquePool=uniqueQuestions(pool);
    const target=Math.min(count,uniquePool.length);
    const validKeys=new Set(uniquePool.map(questionKey));
    const seenSet=new Set(
      readStoredArray('sim215_seen_keys_v2').filter(key=>validKeys.has(key))
    );
    const lastSet=new Set(
      readStoredArray('sim215_last_keys').filter(key=>validKeys.has(key))
    );

    // Primero toma preguntas que nunca se han presentado en el ciclo actual.
    // Dentro de ellas, evita también las del simulacro inmediatamente anterior.
    const unseen=uniquePool.filter(q=>!seenSet.has(questionKey(q)));
    const unseenNotLast=shuffled(unseen.filter(q=>!lastSet.has(questionKey(q))));
    const unseenFromLast=shuffled(unseen.filter(q=>lastSet.has(questionKey(q))));
    let selected=[...unseenNotLast,...unseenFromLast].slice(0,target);
    let nextSeen=new Set(seenSet);
    selected.forEach(q=>nextSeen.add(questionKey(q)));
    let wrappedCycle=false;

    // Si quedan menos de 150 sin ver, termina ese recorrido y completa el
    // simulacro comenzando un ciclo nuevo, sin duplicar dentro del mismo examen.
    if(selected.length<target){
      wrappedCycle=true;
      const selectedKeys=new Set(selected.map(questionKey));
      const candidates=uniquePool.filter(q=>!selectedKeys.has(questionKey(q)));
      const candidatesNotLast=shuffled(candidates.filter(q=>!lastSet.has(questionKey(q))));
      const candidatesFromLast=shuffled(candidates.filter(q=>lastSet.has(questionKey(q))));
      const fill=[...candidatesNotLast,...candidatesFromLast].slice(0,target-selected.length);
      selected=selected.concat(fill);
      nextSeen=new Set(fill.map(questionKey));
    }else if(nextSeen.size>=uniquePool.length){
      // El ciclo terminó exactamente al completar este simulacro.
      nextSeen=new Set();
    }

    const mixed=shuffled(selected).map(shuffleQuestionOptions);
    try{
      const previousCycle=parseInt(localStorage.getItem('sim215_rotation_cycle_v2')||'1',10)||1;
      localStorage.setItem('sim215_seen_keys_v2',JSON.stringify([...nextSeen]));
      localStorage.setItem('sim215_last_keys',JSON.stringify(mixed.map(questionKey)));
      localStorage.setItem('sim215_last_pool_size',String(uniquePool.length));
      localStorage.setItem('sim215_rotation_cycle_v2',String(wrappedCycle?previousCycle+1:previousCycle));
      localStorage.setItem('sim215_rotation_remaining_v2',String(Math.max(0,uniquePool.length-nextSeen.size)));
    }catch(e){}
    return mixed;
  }

  function ensureLiveScorePanel() {
    element("sim-live-score").hidden = session.exam;
  }

  const GRADED = 150;
  const PRETEST = 15;
  const DURATION = 165 * 60;
  const element = id => document.getElementById(id);
  let session;
  let readyPool;
  let timer;
  let view = 0;

  document.addEventListener("academia:view", event => {
    view++;
    if (event.detail !== "simulacro-exam") {
      clearInterval(timer);
      session = null;
    }
  });

  window.prepareSimulation = async function () {
    const status = element("sim-bank-status");
    if (readyPool) return readyPool;
    status.textContent = "Preparando preguntas…";
    try {
      await ensurePearsonBank();
      if (!readyPool) {
        const combined = uniqueQuestions([...academiaQuestions(), ...pearsonQuestions()]);
        const pool = window.PK_OPTION_QUALITY.filter(combined, { tier: "exam" });
        const count = window.QUESTION_ROTATION.dedupePrompts(combined).length;
        if (window.QUESTION_ROTATION.dedupePrompts(pool).length < GRADED + PRETEST) {
          throw new Error("Banco insuficiente");
        }
        readyPool = pool;
        try { localStorage.setItem("sim215_last_pool_size", String(count)); } catch {}
        status.textContent = count.toLocaleString("es-US") + " preguntas únicas en el banco combinado.";
      }
      return readyPool;
    } catch (error) {
      console.warn(error);
      status.textContent = "No se pudo cargar el banco. Intenta de nuevo.";
      return null;
    }
  };

  window.launchSimulacro = async function () {
    const button = document.querySelector('[onclick="launchSimulacro()"]');
    if (button.disabled) return;
    const request = view;
    button.disabled = true;
    button.textContent = "Preparando preguntas…";
    const pool = await window.prepareSimulation();
    button.disabled = false;
    button.textContent = "Iniciar simulacro";
    if (!pool || request !== view) return;
    const exam = document.querySelector('input[name="format"]:checked').value === "exam";
    const count = GRADED + (exam ? PRETEST : 0);
    const questions = selectRotating(pool, count);
    if (questions.length !== count) {
      element("sim-bank-status").textContent = "No se pudo cargar el banco. Intenta de nuevo.";
      return;
    }
    // Las preguntas piloto se intercalan al azar, sin marcarse durante el examen.
    const pilots = new Set(shuffled(questions).slice(GRADED));
    session = {
      exam, questions, pilots, current: 0, answers: Array(count).fill(null),
      deadline: Date.now() + DURATION * 1000,
    };
    showSection("simulacro-exam");
    ensureLiveScorePanel();
    document.querySelector(".navigator").open = false;
    element("sim-nav").replaceChildren(...questions.map((question, index) => {
      const item = document.createElement("button");
      item.textContent = index + 1;
      item.onclick = () => {
        document.querySelector(".navigator").open = false;
        navigate(index);
      };
      return item;
    }));
    renderQuestion();
    updateScore();
    updateTimer();
    timer = setInterval(updateTimer, 1000);
  };

  function timeLeft() {
    return Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
  }

  function formatTime(seconds) {
    return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(part => String(part).padStart(2, "0")).join(":");
  }

  function updateTimer() {
    if (!session) return;
    const seconds = timeLeft();
    element("sim-timer").textContent = formatTime(seconds);
    element("sim-timer").className = seconds <= 300 ? "fail" : seconds <= 1800 ? "warning" : "";
    if (!seconds) finish(true);
  }

  function updateScore() {
    const { answers, questions, exam } = session;
    const answered = answers.filter(answer => answer !== null).length;
    element("sim-answered").textContent = answered + " de " + questions.length + " respondidas";
    element("sim-pbar").style.width = (100 * answered / questions.length) + "%";
    if (exam) return;
    const correct = answers.filter((answer, index) => answer === questions[index].a).length;
    element("sim-correct").textContent = correct;
    element("sim-incorrect").textContent = answered - correct;
    element("sim-answered-live").textContent = answered;
    element("sim-percent").textContent = (answered ? Math.round(100 * correct / answered) : 0) + "%";
  }

  function answerState(index) {
    if (session.answers[index] === null) return "";
    if (session.exam) return "selected";
    return session.answers[index] === session.questions[index].a ? "correct" : "wrong";
  }

  function markAnswer() {
    const { current, answers } = session;
    const state = answerState(current);
    element("sim-nav").children[current].className = state;
    Array.from(element("sim-opts").children).forEach((button, index) => {
      const selected = answers[current] === index;
      button.className = "opt " + (selected ? state : "");
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderQuestion() {
    const { questions, current } = session;
    const question = questions[current];
    element("sim-qnum").textContent = "Pregunta " + (current + 1) + " de " + questions.length;
    element("sim-qtext").textContent = question.q;
    element("sim-opts").replaceChildren(...question.o.map((option, index) => {
      const button = document.createElement("button");
      button.className = "opt";
      button.dataset.letter = String.fromCharCode(65 + index);
      button.textContent = option;
      button.onclick = () => {
        if (!timeLeft()) return finish(true);
        session.answers[current] = index;
        markAnswer();
        updateScore();
      };
      return button;
    }));
    element("sim-nav").querySelector("[aria-current]")?.removeAttribute("aria-current");
    element("sim-nav").children[current].setAttribute("aria-current", "step");
    element("sim-prev").disabled = current === 0;
    element("sim-next").textContent = current === questions.length - 1 ? "Terminar" : "Siguiente →";
    markAnswer();
  }

  function navigate(index) {
    if (!session || index < 0 || index >= session.questions.length) return;
    session.current = index;
    renderQuestion();
    window.scrollTo(0, 0);
    element("sim-qtext").focus({ preventScroll: true });
  }

  window.simPrev = () => navigate(session.current - 1);
  window.simNext = function () {
    if (session.current === session.questions.length - 1) return window.confirmEndSimulacro();
    const pending = session.answers.findIndex((answer, i) => i > session.current && answer === null);
    navigate(pending < 0 ? session.current + 1 : pending);
  };

  window.confirmEndSimulacro = function () {
    if (!session) return;
    const left = session.answers.filter(answer => answer === null).length;
    const warning = left ? translateUI("Preguntas pendientes") + " (" + left + "). " : "";
    if (confirm(warning + translateUI("¿Entregar el simulacro?"))) finish(!timeLeft());
  };

  function finish(timedOut) {
    if (!session) return;
    clearInterval(timer);
    const { questions, answers, pilots, exam } = session;
    const lessonStats = {};
    const mistakes = [];
    const timeStr = formatTime(DURATION - timeLeft());
    let correct = 0;
    questions.forEach((question, index) => {
      if (pilots.has(question)) return;
      const group = lessonStats[question.lessonId] ??= { title: question.lessonTitle, correct: 0, total: 0 };
      group.total++;
      if (answers[index] === question.a) {
        correct++;
        group.correct++;
      } else {
        mistakes.push(question);
      }
    });
    const pct = Math.round(correct * 100 / GRADED);
    const passed = correct >= GRADED * 0.7;
    saveAcademiaAttempt("sim215", {
      date: new Date().toLocaleDateString("es"), pct, correct, total: GRADED, passed, timeStr, timedOut,
      lessonStats, mode: exam ? "exam" : "practice", presented: questions.length,
    }, 20);
    showSection("simulacro-result");
    element("sim-score-big").textContent = pct + "%";
    element("sim-score-big").className = passed ? "success" : "fail";
    element("sim-verdict").textContent = passed ? "Aprobado" : "Por debajo del 70%";
    element("sim-stats-grid").textContent = correct + " / " + GRADED + " · " + timeStr;
    if (timedOut || exam) {
      const note = document.createElement("small");
      note.textContent = timedOut ? "Tiempo agotado" : "Las 15 preguntas de prueba se excluyeron de la nota.";
      element("sim-stats-grid").append(note);
    }
    const review = element("review-sim");
    review.hidden = !mistakes.length;
    review.onclick = () => startQuiz(mistakes, "Repaso del simulacro");
    const groups = Object.values(lessonStats).sort((a,b) => a.correct / a.total - b.correct / b.total);
    element("sim-breakdown").replaceChildren(...groups.map(group => {
      const row = document.createElement("div");
      const label = document.createElement("span");
      label.textContent = group.title.replace(/^L\d+: /, "");
      const score = document.createElement("b");
      const percent = Math.round(100 * group.correct / group.total);
      score.textContent = group.correct + "/" + group.total + " · " + percent + "%";
      score.className = percent >= 70 ? "success" : "fail";
      row.append(label, score);
      return row;
    }));
  }
})();
