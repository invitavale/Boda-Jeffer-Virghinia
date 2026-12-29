/* Boda Canela · movimiento e interacción.
   La canción es musica.mp3, en esta misma carpeta. */
const D = document, $ = s => D.querySelector(s), $$ = s => [...D.querySelectorAll(s)];
const raiz = D.documentElement, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
raiz.classList.add('js');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

/* ---------- música y disco ---------- */
const cancion = $('#audio'); let quiere = false, marcha = 0;
const giros = $$('.giro').map(e => { const a = e.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 5200, iterations: Infinity }); a.pause(); return a; });
// el disco arranca y frena poco a poco, como uno de verdad
let rampa = 0;
function girar() {
  cancelAnimationFrame(rampa);
  const meta = quiere ? 1 : 0;
  (function paso() {
    marcha += (meta - marcha) * .045;
    if (Math.abs(meta - marcha) < .01) marcha = meta;
    giros.forEach(a => { if (marcha > 0) { a.playbackRate = marcha; if (a.playState !== 'running') a.play(); } else a.pause(); });
    if (marcha !== meta) rampa = requestAnimationFrame(paso);
  })();
  $('#dale').textContent = quiere ? 'Toca el disco para pausar' : 'Dale play a nuestra canción';
}
function suena() { if (quiere) cancion.play().catch(() => { quiere = false; girar(); }); else cancion.pause(); }
function musica(v) { quiere = v; girar(); suena(); }
$('#disco').onclick = $('#mini').onclick = () => musica(!quiere);
D.addEventListener('visibilitychange', () => { if (D.hidden) cancion.pause(); else if (!D.hidden && quiere) suena(); });

/* ---------- entrada: sello, solapa, carta a la mitad ---------- */
const ent = $('#entrada'), CURVA = 'cubic-bezier(.3,.7,.2,1)';
const mover = (e, k, o) => e.animate(k, { fill: 'forwards', easing: 'ease', ...o }).finished;
let abierta = false;
async function abrir() {
  if (abierta) return; abierta = true;
  musica(true); // dentro del toque: iPhone lo exige
  const U = ent.querySelector('.esc').offsetWidth / 37;
  if (!quieto) {
    $('#abrir').style.pointerEvents = 'none';
    mover($('#pista'), { opacity: [1, 0] }, { duration: 300 });
    mover($('#nomE'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-3 * U}px)` }], { duration: 550 });
    await mover($('#abrir'), [{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1.03)' }], { duration: 340 });
    await mover($('#solOut'), [{ transform: 'perspective(' + 120 * U + 'px) rotateX(0deg)', filter: 'brightness(1)' }, { transform: 'perspective(' + 120 * U + 'px) rotateX(90deg)', filter: 'brightness(.8)' }], { duration: 520, easing: 'cubic-bezier(.5,0,.9,.6)' });
    $('#solOut').style.visibility = 'hidden';
    await mover($('#solIn'), [{ transform: 'perspective(' + 120 * U + 'px) rotateX(-90deg)', filter: 'brightness(.8)' }, { transform: 'perspective(' + 120 * U + 'px) rotateX(0deg)', filter: 'brightness(1)' }], { duration: 560, easing: 'cubic-bezier(.1,.5,.3,1.15)' });
    await mover($('#carta'), [{ transform: `translateY(${70 * U}px)` }, { transform: `translateY(${34.4 * U}px)` }], { duration: 1250, easing: CURVA });
    await new Promise(r => setTimeout(r, 850));
  }
  raiz.classList.remove('cerrada'); scrollTo(0, 0);
  if (!quieto) {
    mover($('.esc'), [{ transform: 'none' }, { transform: `translateY(${9 * U}px) scale(1.5)` }], { duration: 1000, easing: 'cubic-bezier(.5,0,.4,1)' });
    $('.pg').animate([{ transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 1200, easing: CURVA });
  }
  observar();
  await mover(ent, { opacity: [1, 0] }, { duration: quieto ? 300 : 850, delay: quieto ? 0 : 200 });
  ent.remove(); cuadro();
}
$('#abrir').onclick = abrir; ent.addEventListener('click', abrir);

/* ---------- los objetos se colocan al llegar a ellos ---------- */
function observar() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('v'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.pon').forEach(e => io.observe(e));
  new IntersectionObserver(([e]) => $('#mini').classList.toggle('v', !e.isIntersecting)).observe($('#disco'));
  new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; }, { threshold: .35 }).observe($('#pila'));
}

/* ---------- profundidad y brillo del marco con el scroll ---------- */
const capas = $$('[data-p]').map(e => [e, +e.dataset.p]), brillo = $('.brillo'); let pide = 0;
function cuadro() {
  pide = 0; const vh = innerHeight;
  if (!quieto) capas.forEach(([e, p]) => { const r = e.parentNode.getBoundingClientRect(); if (r.bottom > -200 && r.top < vh + 200) e.style.setProperty('--y', ((r.top + r.height / 2 - vh / 2) * p).toFixed(1) + 'px'); });
  brillo.style.setProperty('--s', (1 - Math.min(1, scrollY / (vh * .8))).toFixed(3));
}
addEventListener('scroll', () => { if (!pide) pide = requestAnimationFrame(cuadro); }, { passive: true }); cuadro();

/* ---------- conteo ---------- */
const meta = new Date(D.body.dataset.ivFecha).getTime();
function conteo() {
  const s = Math.max(0, Math.floor((meta - Date.now()) / 1000));
  [['cd', Math.floor(s / 86400)], ['ch', Math.floor(s / 3600) % 24], ['cm', Math.floor(s / 60) % 60], ['cs', s % 60]].forEach(([id, v]) => {
    const b = D.getElementById(id), t = String(v).padStart(2, '0');
    if (b.textContent !== t) b.innerHTML = '<i class="k">' + t + '</i>';
  });
}
conteo(); setInterval(conteo, 1000);

/* ---------- pila de fotos: se desliza con el dedo ---------- */
const pila = $('#pila'), fotos = [...pila.children], total = fotos.length; let orden = fotos.slice(), aLaVista = false, tocada = 0, ocupada = false;
function acomodar() {
  orden.forEach((f, i) => { f.style.zIndex = total - i; f.style.opacity = i < 3 ? 1 : 0; f.style.transform = ['none', 'rotate(4deg) scale(.95)', 'rotate(-4deg) scale(.93)'][i] || 'scale(.9)'; });
  $('#num').textContent = fotos.indexOf(orden[0]) + 1;
}
function pasar(dir) {
  if (ocupada) return; ocupada = true; const f = orden[0];
  f.style.transform = `translateX(${dir * 125}%) rotate(${dir * 14}deg)`; f.style.opacity = 0;
  setTimeout(() => { orden.push(orden.shift()); acomodar(); }, 330); setTimeout(() => { ocupada = false; }, 660);
}
function volver() { if (ocupada) return; const f = orden.pop(); f.classList.add('m'); f.style.zIndex = total + 1; f.style.transform = 'translateX(-125%) rotate(-14deg)'; f.offsetWidth; f.classList.remove('m'); orden.unshift(f); acomodar(); }
acomodar();
let x0 = null, dx = 0;
pila.addEventListener('pointerdown', e => { if (ocupada) return; x0 = e.clientX; dx = 0; tocada = Date.now(); orden[0].classList.add('m'); pila.setPointerCapture(e.pointerId); });
pila.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; orden[0].style.transform = `translateX(${dx}px) rotate(${dx * .04}deg)`; });
const soltar = () => { if (x0 === null) return; x0 = null; orden[0].classList.remove('m'); tocada = Date.now(); Math.abs(dx) > pila.offsetWidth * .16 ? pasar(Math.sign(dx)) : acomodar(); };
pila.addEventListener('pointerup', soltar); pila.addEventListener('pointercancel', soltar);
$('#sig').onclick = () => { tocada = Date.now(); pasar(-1); }; $('#ant').onclick = () => { tocada = Date.now(); volver(); };
if (!quieto) setInterval(() => { if (aLaVista && !D.hidden && x0 === null && Date.now() - tocada > 5000) pasar(-1); }, 3000);

/* ---------- tonos y mapas ---------- */
$$('.ton button').forEach(b => b.onclick = () => { const on = b.classList.contains('on'); $$('.ton button').forEach(o => o.classList.remove('on')); if (!on) b.classList.add('on'); $('.ves').style.backgroundColor = on ? '' : b.dataset.t; });
$$('[data-mapa]').forEach(b => b.onclick = () => open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.dataset.mapa), '_blank', 'noopener'));
