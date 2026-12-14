// Escudo extruido en perspectiva, dibujado del fondo al frente.
(() => {
  const canvas = document.getElementById("shield");
  const ctx = canvas.getContext("2d");
  const hero = canvas.closest(".hero");
  const toggle = document.getElementById("motion");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false;
  try { paused = localStorage.getItem("academia215_motion") === "off"; } catch {}
  let visible = false;
  let frame = 0;
  let last = 0;
  let time = 0;
  let pointerX = 0;
  let pointerY = 0;
  let x = 0;
  let y = 0;

  // Contorno convexo, con una curva en la parte inferior.
  const shield = [[0,-99],[77,-71],[83,-65],[83,-17]];
  for (let step = 1; step <= 18; step++) {
    const t = step / 18;
    shield.push([83 * (1 - t * t), -17 + 174*t - 54*t*t]);
  }
  shield.push(...shield.slice(1,-1).reverse().map(([u,v]) => [-u,v]));
  const check = [[-48,-4],[-34,-18],[-11,5],[34,-40],[48,-26],[-11,34]];

  function paint() {
    if (!ctx) return;
    const yaw = -.45 + .35 * Math.sin(time * 1.12) + x * .51;
    const pitch = .14 + .10 * Math.cos(time) - y * .36;
    const bob = 8 * Math.sin(time * 1.42);
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    const sx = Math.sin(pitch), cx = Math.cos(pitch);

    function project(u, v, depth) {
      const z = depth * cy - u * sy;
      const scale = 1.64 * 540 / (540 - (v * sx + z * cx));
      return [200 + (u * cy + depth * sy) * scale, 224 + bob + (v * cx - z * sx) * scale];
    }

    function face(shape, scale, depth, fill) {
      ctx.beginPath();
      for (const [u,v] of shape) ctx.lineTo(...project(u * scale,v * scale,depth));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function finish(colors) {
      const offset = sy * 100;
      const gradient = ctx.createLinearGradient(96 + offset, 42, 285 + offset, 380);
      colors.forEach((color,index) => gradient.addColorStop(index / (colors.length - 1),color));
      return gradient;
    }

    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 26;
    ctx.shadowColor = "rgba(6, 10, 90, .55)";
    face(shield, 1, -12, "#161b6c");
    ctx.restore();
    const edge = finish(["#8171ff","#294aca","#b2c9ff","#2433a4","#151577","#779eff","#1f2591"]);
    for (let z = -14; z <= 9; z += 1) face(shield,1,z,edge);
    face(shield,1,10,finish(["#fff","#acdcff","#f7f7ff","#8da9ff","#6355ec"]));
    face(shield,.95,12,finish(["#2156bf","#a6eaff","#607dfa","#ffffff"]));
    face(shield,.89,13,finish(["#799dff","#335ff6","#3323c4","#170f86"]));
    const glint = ctx.createLinearGradient(30 + 170*sy, 50, 336 + 170*sy, 230);
    glint.addColorStop(0,"#a4ffff80");
    glint.addColorStop(.52,"#dfecff20");
    glint.addColorStop(.53,"#13118b10");
    glint.addColorStop(1,"#7874ff40");
    face(shield,.88,14,glint);
    for (let z = 15; z < 23; z++) face(check,1,z,"#acbcff");
    face(check,1,23,finish(["#d0e8ff","#ffffff","#ffffff","#c2e5ff"]));
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    time += Math.min(now - last, 50) / 1000;
    last = now;
    x += (pointerX - x) * .14;
    y += (pointerY - y) * .14;
    paint();
  }

  function sync() {
    cancelAnimationFrame(frame);
    const stopped = paused || media.matches;
    document.documentElement.dataset.motion = stopped ? "off" : "on";
    toggle.hidden = media.matches;
    toggle.innerHTML = academyIcon(stopped ? "play" : "pause");
    toggle.title = translateUI(stopped ? "Activar movimiento" : "Pausar movimiento");
    toggle.setAttribute("aria-label",toggle.title);
    if (stopped) {
      x = y = time = 0;
      paint();
    } else if (visible && !document.hidden) {
      frame = requestAnimationFrame(tick);
    }
  }

  toggle.onclick = () => {
    paused = !paused;
    try { localStorage.setItem("academia215_motion",paused ? "off" : "on"); } catch {}
    sync();
  };
  function interact(event) {
    if (paused || media.matches) return;
    const rect = hero.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) * 2 / rect.width - 1;
    pointerY = (event.clientY - rect.top) * 2 / rect.height - 1;
  }
  hero.addEventListener("pointermove", interact, { passive: true });
  hero.addEventListener("pointerdown", interact, { passive: true });
  hero.addEventListener("pointerleave", () => { pointerX = pointerY = 0; });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  media.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("academia:languagechange", sync);
  paint();
  sync();
})();
