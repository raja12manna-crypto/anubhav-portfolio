/* The capless marker: 15.5 long and 3 across as drawn, two printed halves, nib flap, cartridge and a duster tail. 1 unit = 5 cm */
import { T, stage, mount, lathe, rod, soft, mesh, clamp, ease, press, still, sections, loft } from './stage.js';
const INK = { black: ['Black', '#17181b'], blue: ['Blue', '#1b46c8'], red: ['Red', '#c4161c'], green: ['Green', '#0b7a43'] };
const SHELL = { print: ['Prototype yellow', 0xf6c90e], smoke: ['Clear', 0xdfe6ea], night: ['Black', 0x1a1b1e] };

mount('#marker', el => {
  const S = stage(el, { first: 'Board', exposure: .95, fov: 30, min: 1.4, max: 14, centre: [.17, .02], shadow: 4, sun: [-3.2, 4.5, 6], sunPower: 2, env: { sky: 0x8d8a8a, ground: 0x2a1414 },
    low: 0, views: { Board: [0, 0, [0, -.2, 0], 11.2, 1.6, 8.3], Marker: [-24, 16, [0, -.05, 1.1], 6, 1.25], Tip: [-58, 12, [-1.25, 0, 1.1], 2.3, .8], Tail: [52, 14, [1.3, 0, 1.1], 2.6, .8], Apart: [-12, 26, [.1, 0, 1.1], 8, 1.35] } });
  const { scene } = S, phys = o => new T.MeshPhysicalMaterial(o);

  /* whiteboard you can write on */
  const W = 5.6, H = 3.15, cv = document.createElement('canvas'); cv.width = 1792; cv.height = 1008; const c = cv.getContext('2d'), wipe = () => { c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fbfbf9'; c.fillRect(0, 0, 1792, 1008); };
  wipe(); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const board = new T.Group(); scene.add(board); const sheet = mesh(new T.PlaneGeometry(W, H), phys({ map: tex, roughness: .32, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: .55 }), board, { cast: false });
  const al = phys({ color: 0xc7cacd, metalness: 1, roughness: .32 }); for (const y of [1, -1]) mesh(soft(W + .16, .08, .1, .02), al, board, { at: [0, y * (H / 2 + .04), 0] }); for (const x of [1, -1]) mesh(soft(.08, H + .16, .1, .02), al, board, { at: [x * (W / 2 + .04), 0, 0] });
  mesh(soft(2.4, .05, .26, .02), al, board, { at: [0, -H / 2 - .08, .14] });

  /* marker, tip towards -x, origin at the nib */
  const pen = new T.Group(), rig = new T.Group(); scene.add(pen); pen.add(rig);
  const shell = phys({ color: SHELL.print[1], roughness: .5, side: T.DoubleSide, clearcoat: .15 }), dark = phys({ color: 0x1b1c1f, roughness: .5 }), grip = phys({ color: 0x232427, roughness: .88 }), felt = phys({ color: 0x3a3b40, roughness: 1, sheen: 1, sheenRoughness: .7 }), steel = phys({ color: 0xc8cbd0, metalness: 1, roughness: .22 });
  const ink = phys({ color: INK.black[1], roughness: .3 }), nibM = phys({ color: INK.black[1], roughness: .8 }), clear = phys({ color: 0xffffff, roughness: .06, transparent: true, opacity: .28, clearcoat: 1, depthWrite: false, side: T.DoubleSide }), soft2 = phys({ color: 0x2b2c30, roughness: .75, side: T.DoubleSide });
  const lay = g => { g.rotateZ(-Math.PI / 2); return g; }; /* lathe axis y -> x */
  /* half shells: outer bullet, inner cavity, joined along the seam */
  const R = .3, out = [[.075, .12], [.12, .17], [.175, .27], [.225, .42], [.262, .6], [.285, .82], [R, 1.1], [R, 2.36], [.292, 2.4]], inn = [[.2, 2.4], [.2, 1.02], [.19, .84], [.165, .6], [.13, .38], [.09, .22], [.075, .12]];
  const halves = [0, 1].map(k => { const g = new T.Group(); rig.add(g); mesh(lay(lathe([...out, ...inn], 40, k * Math.PI, Math.PI)), shell, g);
    const sh = new T.Shape([...out, ...inn].map(p => new T.Vector2(p[1], p[0]))), a = new T.ShapeGeometry(sh), b = a.clone(); b.scale(1, -1, 1); const seam = shell.clone(); g.userData.seam = seam; for (const q of [a, b]) mesh(q, seam, g, { cast: false }); return g; });
  /* the drawing's two ribs that hold the cartridge */
  for (const h of halves) for (const x of [1.15, 1.9]) { const s = h === halves[0] ? 1 : -1; const g = new T.RingGeometry(.125, .2, 32, 1, 0, Math.PI); g.rotateY(Math.PI / 2); const m = mesh(g, soft2, h, { at: [x, 0, 0] }); m.rotation.x = s > 0 ? -Math.PI / 2 : Math.PI / 2; m.visible = false; }
  for (const x of [.98, 1.06, 1.14, 1.22]) mesh(lay(lathe([[.292, x - .022], [.306, x - .012], [.306, x + .012], [.292, x + .022]], 64)), grip, halves[0]).userData.g = 1;
  /* ink window */
  const win = mesh(soft(.62, .1, .012, .045), phys({ color: 0xffffff, roughness: .08, transparent: true, opacity: .35, clearcoat: 1, depthWrite: false }), halves[0], { at: [1.78, 0, .297] }), level = mesh(soft(.56, .06, .012, .028), ink, halves[0], { at: [1.78, 0, .294] });
  /* insides: nib, sleeve, clear cartridge, ink, spring */
  const core = new T.Group(); rig.add(core);
  mesh(lay(lathe([[0, 0], [.022, .004], [.034, .03], [.04, .09], [.042, .4], [0, .4]], 32)), nibM, core); mesh(lay(lathe([[.05, .26], [.062, .28], [.062, .66], [.05, .66]], 32)), dark, core);
  mesh(lay(lathe([[.05, .62], [.1, .66], [.105, .7], [.105, 2.2], [.09, 2.24], [0, 2.24]], 40)), clear, core); mesh(lay(rod(.086, 1.2, .02, 32)), ink, core, { at: [1.32, 0, 0] });
  const coil = (len, n, r) => { const p = []; for (let i = 0; i <= n * 24; i++) { const a = i / 24 * 6.2832; p.push(new T.Vector3(i / (n * 24) * len, Math.cos(a) * r, Math.sin(a) * r)); } return new T.TubeGeometry(new T.CatmullRomCurve3(p), n * 40, .009, 8); };
  const spring = mesh(coil(.36, 7, .1), steel, rig, { at: [.3, 0, 0] });
  /* flap across the opening, hinged at the top, with its slide switch */
  const flap = new T.Group(); rig.add(flap); flap.position.set(.15, .1, 0); const fg = new T.SphereGeometry(.1, 32, 12, 0, Math.PI * 2, 0, 1.0); fg.scale(1, .6, 1); fg.rotateZ(Math.PI / 2); mesh(fg, soft2, flap, { at: [.03, -.1, 0] }); mesh(soft(.17, .022, .07, .008), soft2, flap, { at: [.07, .02, 0] }).rotation.z = .5;
  const slide = new T.Group(); rig.add(slide); mesh(soft(.2, .05, .11, .02), dark, slide); for (const x of [-.05, 0, .05]) mesh(soft(.012, .014, .09, .004), steel, slide, { at: [x, .028, 0] }); slide.rotation.z = .13;
  /* tail: twist collar and duster */
  const tail = new T.Group(); rig.add(tail);
  mesh(lay(lathe([[.13, 2.3], [.18, 2.3], [.18, 2.42], [.3, 2.42], [.312, 2.45], [.312, 2.62], [.29, 2.66], [.13, 2.66]], 64)), dark, tail); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; mesh(soft(.14, .012, .02, .005), dark, tail, { at: [2.535, Math.cos(a) * .314, Math.sin(a) * .314], cast: false }).rotation.x = a; }
  const duster = mesh(lay(lathe([[0, 2.64], [.25, 2.64], [.262, 2.68], [.255, 3.02], [.235, 3.08], [0, 3.1]], 48)), felt, tail);
  const clip = new T.Group(); rig.add(clip); const cg = sections([[1.62, .34, .1, .03, .5, 0], [1.75, .36, .1, .03, .5, .1], [2.2, .385, .1, .03, .5, 0], [2.42, .37, .1, .035, .5, -.15], [2.5, .33, .1, .04, .5, -.4]], 20); mesh(loft(cg), steel, clip);

  /* ---- state ---- */
  const $ = s => document.querySelector(s), tool = $('#tool'), say = $('#inkText'), apart = $('#apart'), hint = $('#hint');
  let demo = -1, mode = 'write', colour = 'black', openWant = 0, open = 0, A = 0, aWant = 0, tilt = 0, idle = 9, wet = 0, session = 0, started = false, down = false, last = null, used = 0;
  const at = new T.Vector3(.4, -.25, .02), aim = at.clone(), q0 = new T.Quaternion(), ray = new T.Raycaster(), m = new T.Vector2(), dom = S.gl.domElement;
  const poseWrite = new T.Quaternion().setFromEuler(new T.Euler(.15, -.95, .62)), poseErase = new T.Quaternion().setFromEuler(new T.Euler(.1, Math.PI - 1.0, .5)), poseShow = new T.Quaternion().setFromEuler(new T.Euler(0, 0, .16)), onBoard = () => S.view === 'Board';
  const where = e => { const r = dom.getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m, S.cam); const v = S.cam.view; return ray.intersectObject(sheet)[0]; };
  const line = (a, b) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = mode === 'erase' ? '#fbfbf9' : INK[colour][1]; c.lineWidth = mode === 'erase' ? 92 : 12; c.beginPath(); c.moveTo(a.x * 1792, (1 - a.y) * 1008); c.lineTo(b.x * 1792, (1 - b.y) * 1008); c.stroke(); tex.needsUpdate = true; };
  dom.addEventListener('pointerdown', e => { if (!onBoard()) return; const h = where(e); if (!h) return; dom.setPointerCapture(e.pointerId); down = true; started = true; hint.hidden = true; last = h.uv.clone(); aim.copy(h.point); line(last, last); });
  dom.addEventListener('pointermove', e => { if (!onBoard()) return; const h = where(e); if (!h) { last = null; return; } aim.copy(h.point); if (down) { if (last) { line(last, h.uv); used += last.distanceTo(h.uv); } last = h.uv.clone(); } });
  for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, () => { down = false; last = null; });
  const pick = (row, obj, first, fn) => { row.innerHTML = Object.entries(obj).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === first}"><i style="background:${typeof v[1] === 'string' ? v[1] : '#' + v[1].toString(16).padStart(6, 0)}"></i>${v[0]}</button>`).join(''); row.onclick = e => { const b = e.target.closest('button'); if (b) { press(row, b); fn(b.dataset.k); } }; };
  pick($('#inks'), INK, 'black', k => { colour = k; ink.color.set(INK[k][1]); nibM.color.set(INK[k][1]); mode = 'write'; label(); });
  pick($('#shells'), SHELL, 'print', k => { const clr = k === 'smoke'; for (const t of [shell, ...halves.map(h => h.userData.seam)]) { t.color.set(SHELL[k][1]); t.transparent = clr; t.opacity = clr ? .26 : 1; t.depthWrite = !clr; t.roughness = clr ? .08 : .5; t.clearcoat = clr ? 1 : .15; t.needsUpdate = true; } });
  const vrow = $('#views'); vrow.innerHTML = ['Board', 'Marker', 'Tip', 'Tail'].map((v, i) => `<button type="button" aria-pressed="${!i}">${v}</button>`).join('');
  const go = v => { if (v === 'Board') { aWant = 0; apart.value = 0; } S.go(v); S.lock(v === 'Board'); hint.hidden = v !== 'Board' || started || demo >= 0; label(); };
  vrow.onclick = e => { const b = e.target.closest('button'); if (b) { aWant = 0; apart.value = 0; go(b.textContent); } };
  const label = () => { tool.textContent = onBoard() ? (mode === 'erase' ? 'Write' : 'Flip to erase') : (openWant ? 'Hide the nib' : 'Slide the switch'); };
  tool.onclick = () => { demo = -1; if (onBoard()) mode = mode === 'erase' ? 'write' : 'erase'; else openWant = openWant ? 0 : 1; label(); };
  $('#clear').onclick = () => { demo = -1; wipe(); tex.needsUpdate = true; if (!onBoard()) go('Board'); };
  $('#sign').onclick = () => { go('Board'); mode = 'write'; label(); started = true; hint.hidden = true; demo = 0; };
  apart.oninput = () => { aWant = apart.value / 100; if (aWant && S.view !== 'Apart') { go('Apart'); } if (!aWant) go('Marker'); };
  /* it can also write by itself: "no cap" */
  const PATH = (() => { const P = []; const st = (...p) => { const cu = new T.CatmullRomCurve3(p.map(([x, y]) => new T.Vector3(x, y, 0))); P.push(cu.getSpacedPoints(Math.max(10, Math.round(cu.getLength() * 26)))); };
    const o = (x, y, r = .26) => st([x + r * .7, y + r * .8], [x, y + r], [x - r, y], [x, y - r], [x + r, y], [x + r * .5, y + r * .95]);
    st([-2.15, .02], [-2.15, .3], [-2.15, -.22]); st([-2.15, .08], [-1.95, .3], [-1.75, .12], [-1.74, -.22]); o(-1.2, .04);
    st([-.02, .2], [-.22, .3], [-.46, .04], [-.24, -.22], [0, -.12]); st([.66, .22], [.44, .3], [.22, .04], [.42, -.2], [.64, .02]); st([.68, .3], [.66, 0], [.76, -.22]); st([1.06, .3], [1.06, -.7]); st([1.06, .14], [1.3, .3], [1.54, .04], [1.3, -.22], [1.06, -.1]);
    st([-2.2, -.95], [-.4, -.86], [1.9, -1.0]); return P; })();
  if (still.matches) { for (const p of PATH) for (let i = 1; i < p.length; i++) line(new T.Vector2(p[i - 1].x / W + .5, p[i - 1].y / H + .5), new T.Vector2(p[i].x / W + .5, p[i].y / H + .5)); } else demo = 0;
  dom.addEventListener('pointerdown', () => { if (onBoard()) demo = -1; }, { capture: true });
  const v = new T.Vector3(), tip = new T.Vector3(); let size = .74; const qw = new T.Quaternion();
  S.tick((dt, t) => {
    let busy = down;
    if (demo >= 0) { let d = demo, k = 0; while (k < PATH.length && d >= PATH[k].length + 6) { d -= PATH[k].length + 6; k++; } if (k >= PATH.length) { demo = -1; aim.set(2.1, -1.05, 0); hint.hidden = started || !onBoard(); } else { const steps = Math.max(1, Math.round(dt * 60)); for (let s = 0; s < steps; s++) { const i = Math.floor(d) + s, p = PATH[k]; if (i > 0 && i < p.length) line(new T.Vector2(p[i - 1].x / W + .5, p[i - 1].y / H + .5), new T.Vector2(p[i].x / W + .5, p[i].y / H + .5)); } const i = Math.min(PATH[k].length - 1, Math.floor(d) + steps); aim.copy(PATH[k][i]); busy = d < PATH[k].length; demo += steps; } }
    if (onBoard()) { idle = busy && mode === 'write' ? 0 : idle + dt; openWant = mode === 'write' && idle < .9 ? 1 : 0; }
    open = ease(open, openWant, dt, 14); A = ease(A, aWant, dt, 6); if (open > .3 && onBoard()) wet += dt; if (started || demo >= 0 || wet) session += onBoard() ? dt : 0;
    say.textContent = onBoard() ? `This nib was out for ${wet.toFixed(0)} s. Uncapped, ${session.toFixed(0)} s.` : openWant ? 'Flap open, nib out. Ready to write.' : 'Flap shut, nib inside. Nothing to lose, nothing to dry.';
    /* pose */
    const B = onBoard(); qw.copy(B ? (mode === 'erase' ? poseErase : poseWrite) : poseShow); pen.quaternion.slerp(qw, still.matches ? 1 : 1 - Math.exp(-dt * 9));
    const lift = B ? (busy ? 0 : .16) : 0; if (B) { tip.set((mode === 'erase' ? 3.08 : .02) * size, 0, 0).applyQuaternion(pen.quaternion); v.copy(aim).sub(tip); v.z += lift + .01; } else v.set(-1.45, -.24, 1.1);
    pen.position.lerp(v, still.matches || down ? 1 : 1 - Math.exp(-dt * (B ? 22 : 7)));
    board.position.y = ease(board.position.y, B ? 0 : -7, dt, 5); board.visible = board.position.y > -6.8; size = ease(size, B ? .74 : 1, dt, 8); pen.scale.setScalar(size);
    /* mechanism */
    core.position.set(.16 - open * .16, A * 0, 0); core.position.x += A * .0; spring.scale.x = 1 - open * .3; spring.position.set(.32 - A * .5, 0, 0); flap.rotation.z = open * 1.9; slide.position.set(.52 + open * .13, .272 + open * .012, 0);
    halves[0].position.set(0, -A * .75, A * .35); halves[1].position.set(0, A * .75, -A * .35); flap.position.set(.15 - A * .75, .1, 0); slide.position.x -= A * .5; slide.position.y += A * 1.0; core.position.x += -A * .15; tail.position.x = A * .7; clip.position.y = A * 1.0; clip.position.z = -A * .3; tail.rotation.x = open * .8;
    level.scale.x = Math.max(.15, 1 - used * .04); level.position.x = 1.78 - .28 * (1 - level.scale.x);
  });
  if (innerWidth < 900 && !still.matches) hint.textContent = 'Write with your finger'; go('Board'); window.__m = { S, go };
});
