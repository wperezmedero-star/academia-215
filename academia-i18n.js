// Academia 2-15 — bilingual UI foundation (Spanish / English)
(function(global){
  "use strict";
  const KEY="academia215_language";
  const CACHE_KEY="academia215_en_cache_v1";
  const TRANSLATE_URL="https://translate.googleapis.com/translate_a/single";
  const SPLIT="|||A215|||";
  let translationCache={};
  let translationRun=Promise.resolve();
  try{translationCache=JSON.parse(localStorage.getItem(CACHE_KEY)||"{}")}catch(_){translationCache={}}
  const EN={
    "10 min · Lee la explicación de la lección.":"10 min · Read the lesson.",
    "10 min · Analiza los ejemplos y piensa en un caso similar.":"10 min · Study the examples and think of a similar case.",
    "10 min · Practica con las tarjetas.":"10 min · Practice with flashcards.",
    "10 min · Responde preguntas del tema.":"10 min · Answer questions about the topic.",
    "5 min · Revisa los errores y anota lo que debes repasar.":"5 min · Review mistakes and note what to revisit.",
    "Busca al menos 105 aciertos en las 150 preguntas puntuables. El simulacro completo incluye otras 15 de prueba y dura 2 h 45 min.":"Aim for at least 105 correct out of 150 scored questions. The full mock exam includes 15 extra unscored questions and lasts 2 h 45 min.",
    "Vuelve mañana y en tres días. Intenta explicar cada concepto de memoria antes de consultar la respuesta.":"Come back tomorrow and again in three days. Explain each concept from memory before checking the answer.",
    "Siguiente pregunta":"Next question","Volver al inicio":"Back to home","Repetir bloque":"Try again",
    "← Inicio":"← Home","Ver resultado":"View results","¡Correcto!":"Correct!","Incorrecto":"Incorrect",
    "Entrenamiento completado":"Challenge complete","Revisión de errores":"Review mistakes",
    "Inicio": "Home",
    "Lecciones": "Lessons",
    "Práctica": "Practice",
    "Simulacro": "Mock exam",
    "Progreso": "Progress",
    "Mi progreso": "My progress",
    "Navegación principal": "Main navigation",
    "Licencia 2-15": "2-15 License",
    "Vida, salud y anualidades": "Life, health and annuities",
    "Empezar a estudiar": "Start studying",
    "Mi plan": "My plan",
    "Ver detalle": "View details",
    "Lecciones completadas": "Lessons completed",
    "Mejor nota": "Best score",
    "Simulacros": "Mock exams",
    "Práctica rápida": "Quick practice",
    "Retos por tema": "Topic challenges",
    "Examen mixto": "Mixed quiz",
    "165 preguntas · 2 h 45": "165 questions · 2 h 45",
    "Modo Trampa": "Trap Mode",
    "Preguntas difíciles": "Difficult questions",
    "Tarjetas": "Flashcards",
    "Repaso de memoria": "Memory practice",
    "Buscar lección": "Search lessons",
    "Filtrar lecciones": "Filter lessons",
    "Todas": "All",
    "Pendientes": "Pending",
    "Completadas": "Completed",
    "Pendiente": "Pending",
    "En curso": "In progress",
    "Completada": "Completed",
    "No hay lecciones con estos filtros.": "No lessons match these filters.",
    "Términos": "Terms",
    "Conceptos": "Concepts",
    "Vocabulario": "Vocabulary",
    "Regulación": "Regulations",
    "Estatutos de Florida": "Florida statutes",
    "Refuerzo de debilidades": "Work on weak areas",
    "Examen avanzado": "Advanced exam",
    "Tarjetas por lección": "Flashcards by lesson",
    "Cerrar": "Close",
    "Introducción": "Introduction",
    "Rutina diaria": "Daily routine",
    "Objetivo del simulacro": "Mock exam goal",
    "Repaso espaciado": "Spaced review",
    "Ir a mi lección": "Go to my lesson",
    "← Lecciones": "← Lessons",
    "Quiz completo": "Full quiz",
    "Solo difíciles": "Difficult only",
    "Escuchar": "Listen",
    "Detener": "Stop",
    "Explicación": "Explanation",
    "Ejemplos": "Examples",
    "Memoria": "Memory",
    "Trampas": "Traps",
    "Ejemplos de la vida real": "Real-life examples",
    "Frases para recordar": "Phrases to remember",
    "Vocabulario clave": "Key vocabulary",
    "Trampas del examen": "Exam traps",
    "Siguiente lección →": "Next lesson →",
    "Marcar como pendiente": "Mark as pending",
    "Marcar como completada": "Mark as complete",
    "Repasar lecciones": "Review lessons",
    "Tarjetas de memoria": "Flashcards",
    "Toca para volver": "Tap to flip back",
    "Repasar errores": "Review mistakes",
    "Historial de simulacros": "Mock exam history",
    "Ver lecciones": "View lessons",
    "Historial de quizzes": "Quiz history",
    "Borrar historial de quizzes": "Clear quiz history",
    "Borrar historial de simulacros": "Clear mock exam history",
    "Simulacro 2-15 Florida": "Florida 2-15 mock exam",
    "Elige cómo quieres entrenar. Tienes 2 h 45 min en ambos modos.": "Choose your format. Both modes allow 2 hours and 45 minutes.",
    "Formato del simulacro": "Mock exam format",
    "Modo examen · 165 preguntas": "Exam mode · 165 questions",
    "150 puntuables y 15 de prueba mezcladas. Verás los aciertos al terminar.": "150 scored questions and 15 unscored questions mixed in. See your results at the end.",
    "Modo práctica · 150 preguntas": "Practice mode · 150 questions",
    "Recibe corrección inmediata y sigue tu porcentaje en vivo.": "Get instant feedback and track your score as you go.",
    "Cómo se calcula tu nota": "How scoring works",
    "Necesitas 105 de 150 aciertos (70%). Puedes cambiar tus respuestas. Al agotarse el tiempo se entrega el simulacro y las preguntas puntuables pendientes cuentan como errores.": "You need 105 of 150 correct answers (70%). You can change responses. Time running out ends the exam. Unanswered scored questions count as incorrect.",
    "Temario de Pearson VUE ↗": "Pearson VUE outline ↗",
    "Guía del candidato ↗": "Candidate handbook ↗",
    "Iniciar simulacro": "Start mock exam",
    "Simulacro 2-15": "2-15 mock exam",
    "Ver preguntas": "View questions",
    "Resultado del simulacro": "Mock exam results",
    "Nuevo simulacro": "New mock exam",
    "Historial": "History",
    "Resultados por tema": "Results by topic",
    "Preparando preguntas…": "Preparing questions…",
    "No se pudo cargar el banco. Intenta de nuevo.": "Could not load the questions. Try again.",
    "Preguntas pendientes": "Unanswered questions",
    "¿Entregar el simulacro?": "Submit your mock exam?",
    "Aprobado": "Passed",
    "Por debajo del 70%": "Below 70%",
    "Tiempo agotado": "Time expired",
    "Las 15 preguntas de prueba se excluyeron de la nota.": "The 15 unscored questions were excluded.",
    "Repaso del simulacro": "Mock exam review",
    "Promedio": "Average",
    "Fecha": "Date",
    "Resultado": "Score",
    "Aciertos": "Correct",
    "Tiempo": "Time",
    "Modo": "Mode",
    "Examen": "Exam",
    "Preguntas": "Questions",
    "Aún no hay simulacros completados.": "No completed mock exams yet.",
    "Completa un quiz para ver tu primer resultado.": "Finish a quiz to see your first result.",
    "¿Borrar el historial de quizzes?": "Clear quiz history?",
    "¿Borrar el historial de simulacros?": "Clear mock exam history?",
    "Academia 2-15 Florida · Preparación independiente": "Academia 2-15 Florida · Independent exam prep",
    "Ver introducción": "View intro",
    "Activar movimiento": "Enable motion",
    "Pausar movimiento": "Pause motion",
    "Modo oscuro": "Dark mode",
    "Modo claro": "Light mode",
    "Tema automático": "System theme",
    "Aumentar texto": "Larger text",
    "Tamaño de texto normal": "Normal text size",
    "Excelente. Sigue practicando para mantener la memoria.": "Excellent. Keep practicing to retain what you learned.",
    "Buen avance. Estás en zona de aprobación. Repasa lo que fallaste.": "Good progress. Review what you missed.",
    "Todavía falta. Repite la explicación, los ejemplos y el quiz antes de avanzar.": "Review the lesson and examples before taking the quiz again.",
    "Repaso de falladas": "Review missed questions",
    "No se pudo guardar el progreso en este dispositivo.": "Could not save progress on this device.",
    "Fundamentos del Seguro": "Insurance Fundamentals",
    "L1: Fundamentos del Seguro": "L1: Insurance Fundamentals",
    "La Ley y los Contratos": "Law and Contracts",
    "L2: La Ley y los Contratos": "L2: Law and Contracts",
    "Pólizas de Vida": "Life Insurance Policies",
    "L3: Pólizas de Vida": "L3: Life Insurance Policies",
    "Primas, Beneficiarios y Liquidación": "Premiums, Beneficiaries and Settlement",
    "L4: Primas, Beneficiarios y Liquidación": "L4: Premiums, Beneficiaries and Settlement",
    "Suscripción y Emisión": "Underwriting and Issuance",
    "L5: Suscripción y Emisión": "L5: Underwriting and Issuance",
    "Seguro de Vida de Grupo": "Group Life Insurance",
    "L6: Seguro de Vida de Grupo": "L6: Group Life Insurance",
    "Anualidades Fijas y Variables": "Fixed and Variable Annuities",
    "L7: Anualidades Fijas y Variables": "L7: Fixed and Variable Annuities",
    "Planes de Retiro": "Retirement Plans",
    "L8: Planes de Retiro": "L8: Retirement Plans",
    "Seguro Social": "Social Security",
    "L9: Seguro Social": "L9: Social Security",
    "Usos del Seguro de Vida": "Uses of Life Insurance",
    "L10: Usos del Seguro de Vida": "L10: Uses of Life Insurance",
    "Seguros de Salud y Accidentes": "Health and Accident Insurance",
    "L11: Seguros de Salud y Accidentes": "L11: Health and Accident Insurance",
    "Proveedores de Seguros de Salud": "Health Insurance Providers",
    "L12: Proveedores de Seguros de Salud": "L12: Health Insurance Providers",
    "Seguro de Gastos Médicos": "Medical Expense Insurance",
    "L13: Seguro de Gastos Médicos": "L13: Medical Expense Insurance",
    "Seguro de Ingresos por Discapacidad": "Disability Income Insurance",
    "L14: Seguro de Ingresos por Discapacidad": "L14: Disability Income Insurance",
    "Muerte Accidental y Desmembramiento (AD&D)": "Accidental Death and Dismemberment (AD&D)",
    "L15: Muerte Accidental y Desmembramiento (AD&D)": "L15: Accidental Death and Dismemberment (AD&D)",
    "Medicare Suplementario y Cuidado a Largo Plazo": "Medicare Supplements and Long-Term Care",
    "L16: Medicare Suplementario y Cuidado a Largo Plazo": "L16: Medicare Supplements and Long-Term Care",
    "Provisiones en Pólizas de Seguro de Salud": "Health Policy Provisions",
    "L17: Provisiones en Pólizas de Seguro de Salud": "L17: Health Policy Provisions",
    "Suscripción y Primas de Seguros de Salud": "Health Underwriting and Premiums",
    "L18: Suscripción y Primas de Seguros de Salud": "L18: Health Underwriting and Premiums",
    "Leyes y Regulaciones de Florida": "Florida Laws and Regulations",
    "L19: Leyes y Regulaciones de Florida": "L19: Florida Laws and Regulations",
    "Agentes Licenciados — Definiciones y Regulaciones": "Licensed Agents — Definitions and Regulations",
    "L20: Agentes Licenciados — Definiciones y Regulaciones": "L20: Licensed Agents — Definitions and Regulations",

    "Preparación especializada · Florida Life, Health & Annuities":"Specialized preparation · Florida Life, Health & Annuities",
    "Características principales":"Main features","Comenzar examen mixto":"Start mixed exam","Abrir las 20 lecciones":"Open the 20 lessons","Abrir Modo Trampa completo":"Open the complete Trap Mode",
    "Abrir simulacro oficial de 150 preguntas":"Open the official-style 150-question mock exam","Ver mi progreso guardado":"View my saved progress",
    "🏠 Inicio":"🏠 Home","⚡ Examen mixto":"⚡ Mixed exam","📊 Progreso":"📊 Progress","🎯 Simulacro":"🎯 Mock exam","🧩 Modo Trampa":"🧩 Trap Mode",
    "Entrena con intención. Llega al examen con confianza.":"Train with purpose. Take the exam with confidence.",
    "Tu preparación completa para la licencia 2-15: 20 lecciones, práctica inteligente, refuerzo de errores y simulacro oficial en una sola ruta.":"Your complete preparation for the 2-15 license: 20 lessons, smart practice, mistake review, and an official-style mock exam in one path.",
    "⚡ Continuar repasando":"⚡ Continue studying","📋 Ver mi plan":"📋 View my plan","✓ Progreso conservado":"✓ Progress preserved","✓ Enfoque Florida":"✓ Florida focus","✓ Acceso fundador":"✓ Founder access",
    "SISTEMA ORBITAL":"ORBITAL SYSTEM","Toca una órbita para entrar":"Tap an orbit to enter","RUTA DE PREPARACIÓN":"PREPARATION PATH",
    "Todo lo que necesitas para dominar Florida 2-15":"Everything you need to master Florida 2-15",
    "Avanza en cuatro movimientos claros, sin perder tu historial ni cambiar el contenido.":"Move forward in four clear steps without losing your history or changing the content.",
    "Aprende":"Learn","20 lecciones organizadas con explicación, ejemplos y vocabulario.":"20 organized lessons with explanations, examples, and vocabulary.",
    "Practica":"Practice","Examen mixto para comprobar comprensión y detectar errores.":"Mixed exam to check understanding and identify mistakes.",
    "Simula":"Simulate","150 preguntas con reloj y condiciones cercanas al examen.":"150 timed questions under exam-like conditions.",
    "Corrige":"Review","Revisa resultados y vuelve directamente a tus puntos débiles.":"Review results and return directly to your weak areas.",
    "CONTENIDO ACTIVO":"ACTIVE CONTENT","Las 20 lecciones de tu academia":"Your academy's 20 lessons","← Volver":"← Back",
    "Plan de estudio — 45 min/día":"Study plan — 45 min/day","⏱️ Rutina diaria":"⏱️ Daily routine","🎯 Meta: 70% para aprobar":"🎯 Goal: 70% to pass","🧠 Cómo memorizar mejor":"🧠 How to remember better",
    "✏️ Quiz completo":"✏️ Full quiz","🔥 Solo difíciles":"🔥 Difficult only","🃏 Tarjetas":"🃏 Flashcards","🔊 Escuchar":"🔊 Listen","← Salir":"← Exit","Siguiente →":"Next →",
    "🃏 Tarjetas de memoria":"🃏 Flashcards","← Anterior":"← Previous","Resultado del quiz":"Quiz result","🔁 Repasar falladas":"🔁 Review mistakes","📊 Tu progreso":"📊 Your progress","🗑️ Borrar historial":"🗑️ Delete history",
    "🎯 Simulacro Oficial 2-15 Florida":"🎯 Official-style Florida 2-15 Mock Exam",
    "Replica el formato del examen real del estado. 150 preguntas, 2 horas y 45 minutos. Necesitas el 70% (105 correctas) para aprobar.":"Replicates the state exam format: 150 questions in 2 hours and 45 minutes. You need 70% (105 correct answers) to pass.",
    "📋 Instrucciones del simulacro":"📋 Mock exam instructions","⚠️ Antes de empezar":"⚠️ Before you begin",
    "Busca un lugar tranquilo, sin distracciones. El simulacro replica las condiciones del examen real. Tienes 1.1 minutos por pregunta en promedio.":"Find a quiet place without distractions. The mock exam replicates real exam conditions. You have an average of 1.1 minutes per question.",
    "🚀 Iniciar Simulacro":"🚀 Start Mock Exam","📊 Historial de simulacros":"📊 Mock exam history","🎯 Simulacro Oficial":"🎯 Official-style Mock Exam","Terminar":"Finish",
    "Correctas":"Correct","Incorrectas":"Incorrect","Respondidas":"Answered","Porcentaje":"Percentage","Anterior":"Previous",
    "🎯 Resultado del Simulacro":"🎯 Mock Exam Result","🔁 Nuevo Simulacro":"🔁 New Mock Exam","📊 Historial":"📊 History","📊 Historial de Simulacros":"📊 Mock Exam History","Borrar":"Delete",
    "Herramienta independiente de preparación. Siempre revisa tu manual oficial para máxima exactitud.":"Independent preparation tool. Always review your official manual for maximum accuracy.",
    "Conocer Academia Pro →":"Explore Academia Pro →","Próximamente":"Coming soon","DIFÍCIL":"DIFFICULT","MEDIO":"INTERMEDIATE","BÁSICO":"BASIC","Correcto.":"Correct.","Incorrecto.":"Incorrect.",
    "Completa esta frase:":"Complete this sentence:","Toca para siguiente":"Tap for next","Toca para ver la respuesta":"Tap to see the answer"
  };
  const clean=s=>String(s||"").replace(/\s+/g," ").trim();
  let selected="es";
  try { if(localStorage.getItem(KEY)==="en") selected="en"; } catch {}
  const language=()=>selected;
  function t(text,lang){
    if(lang==="es")return text;
    const exact=EN[clean(text)];if(exact)return exact;
    if(translationCache[text])return translationCache[text];
    return text.replace(/Continuar lección (\d+)/g,"Resume lesson $1").replace(/(\d+) de (\d+) respondidas/g,"$1 of $2 answered").replace(/(\d+) de (\d+) correctas/g,"$1 of $2 correct").replace(/preguntas únicas en el banco combinado/g,"unique questions in the combined bank").replace(/Pregunta (\d+) de (\d+)/g,"Question $1 of $2").replace(/Tarjeta (\d+) de (\d+)/g,"Card $1 of $2").replace(/(\d+) preguntas/g,"$1 questions").replace(/(\d+) términos/g,"$1 terms").replace(/(\d+) frases/g,"$1 memory phrases").replace(/Punto (\d+)/g,"Key point $1");
  }
  function shouldTranslate(text){
    const value=clean(text);
    if(t(text,"en")!==text||!value||value.length<2||EN[value]||translationCache[text])return false;
    if(/^[\d\s.,:%$·/—–-]+$/.test(value))return false;
    if(/^(ES|EN|FLORIDA|ACADEMIA|2[·-]15)$/.test(value))return false;
    return /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡]/.test(value);
  }
  function saveCache(){
    try{localStorage.setItem(CACHE_KEY,JSON.stringify(translationCache))}
    catch(_){
      const recent=Object.entries(translationCache).slice(-1200);translationCache=Object.fromEntries(recent);
      try{localStorage.setItem(CACHE_KEY,JSON.stringify(translationCache))}catch(__){}
    }
  }
  function translatedText(data){
    return Array.isArray(data)&&Array.isArray(data[0])?data[0].map(part=>part&&part[0]||"").join(""):"";
  }
  async function translateBatch(items){
    const joined=items.join("\n"+SPLIT+"\n");
    const params=new URLSearchParams({client:"gtx",sl:"es",tl:"en",dt:"t",q:joined});
    const response=await fetch(TRANSLATE_URL+"?"+params.toString(),{method:"GET",mode:"cors",credentials:"omit"});
    if(!response.ok)throw new Error("Translation HTTP "+response.status);
    const output=translatedText(await response.json());
    const parts=output.split(new RegExp("\\s*\\|\\|\\|A215\\|\\|\\|\\s*","g"));
    if(parts.length!==items.length)throw new Error("Translation segment mismatch");
    items.forEach((source,index)=>{translationCache[source]=parts[index].trim()||source});
    saveCache();
  }
  function makeBatches(items){
    const batches=[];let current=[],size=0;
    items.forEach(item=>{
      const next=item.length+SPLIT.length+2;
      if(current.length&&size+next>3200){batches.push(current);current=[];size=0}
      current.push(item);size+=next;
    });
    if(current.length)batches.push(current);return batches;
  }
  function setLoading(on){
    const box=document.querySelector(".academia-language-switcher");if(!box)return;
    box.classList.toggle("is-loading",on);box.setAttribute("aria-busy",String(on));
  }
  function translateMissing(root){
    if(language()!=="en")return Promise.resolve();
    const scope=root&&root.nodeType===1?root:document.body;if(!scope)return Promise.resolve();
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT),nodes=[],missing=[];
    while(walker.nextNode()){
      const node=walker.currentNode,parent=node.parentElement;
      if(!parent||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(parent.tagName))continue;
      // Study history, scores, dates and the learner's selected answers stay local.
      if(parent.closest("#stats,#simulacro-history,#result,#simulacro-result,.training-review,#sim-bank-status,[data-i18n-private]"))continue;
      const original=node.__academiaOriginal||node.nodeValue;
      if(shouldTranslate(original)){nodes.push({node,original});if(!missing.includes(original))missing.push(original)}
    }
    if(!missing.length)return Promise.resolve();
    setLoading(true);
    translationRun=translationRun.then(async()=>{
      for(const batch of makeBatches(missing.filter(item=>!translationCache[item])))await translateBatch(batch);
      if(language()==="en")nodes.forEach(({node,original})=>{if(node.isConnected&&translationCache[original])node.nodeValue=translationCache[original]});
    }).catch(err=>{console.warn("Academia bilingual translation unavailable:",err.message)}).finally(()=>setLoading(false));
    return translationRun;
  }
  function translate(root,lang){
    const scope=root&&root.nodeType===1?root:document.body;if(!scope)return;
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT),nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      const parent=node.parentElement;if(!parent||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(parent.tagName)||!clean(node.nodeValue))return;
      if(!node.__academiaOriginal)node.__academiaOriginal=node.nodeValue;
      const next=t(node.__academiaOriginal,lang);
      if(node.nodeValue!==next)node.nodeValue=next;
    });
    [scope,...scope.querySelectorAll("[aria-label],[title],[placeholder]")].forEach(el=>{
      ["aria-label","title","placeholder"].forEach(attr=>{
        if(!el.hasAttribute(attr))return;const prop="__academiaOriginal_"+attr;
        if(el[prop]===undefined||el.getAttribute(attr)!==el[prop+"_last"])el[prop]=el.getAttribute(attr)||"";
        el[prop+"_last"]=t(el[prop],lang);
        el.setAttribute(attr,el[prop+"_last"]);
      });
    });
  }
  function refresh(lang){document.querySelectorAll("[data-academia-language]").forEach(b=>{const on=b.dataset.academiaLanguage===lang;b.classList.toggle("is-active",on);b.setAttribute("aria-pressed",String(on))})}
  function setLanguage(lang){lang=lang==="en"?"en":"es";selected=lang;try{localStorage.setItem(KEY,lang)}catch{}document.documentElement.lang=lang;document.documentElement.dataset.language=lang;translate(document.body,lang);refresh(lang);if(lang==="en")translateMissing(document.body);document.dispatchEvent(new CustomEvent("academia:languagechange",{detail:{language:lang}}))}
  function mount(){
    if(document.querySelector(".academia-language-switcher"))return;
    const host=document.querySelector(".practice-tools,header .nav")||document.querySelector("header")||document.body;if(!host)return;
    const box=document.createElement("div");box.className="academia-language-switcher"+(host===document.body?" is-floating":"");box.setAttribute("role","group");box.setAttribute("aria-label","Idioma / Language");box.innerHTML='<button type="button" data-academia-language="es">ES</button><button type="button" data-academia-language="en">EN</button>';
    box.addEventListener("click",e=>{const b=e.target.closest("[data-academia-language]");if(b)setLanguage(b.dataset.academiaLanguage)});host.appendChild(box);
  }
  function boot(){
    mount();
    setLanguage(language());
    // Procesar solo el contenido nuevo, sin recorrer los bancos al cambiar el reloj.
    const pending = new Set();
    let frame = 0;
    new MutationObserver(records => {
      if (language() !== "en") return;
      for (const record of records) {
        if (!record.addedNodes.length || record.target.matches("time,script,style,svg,head")) continue;
        pending.add(record.target);
      }
      if (!pending.size || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const roots = [...pending];
        pending.clear();
        if (language() !== "en") return;
        roots.forEach(root => {
          if (!root.isConnected || roots.some(other => other !== root && other.contains(root))) return;
          translate(root,"en");
          translateMissing(root);
        });
      });
    }).observe(document.body,{childList:true,subtree:true});
  }
  global.ACADEMIA_I18N={getLanguage:language,setLanguage:setLanguage,t:text=>t(text,language()),dictionaries:{en:EN}};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})(window);
