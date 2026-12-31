/* The Rs 100 tap: body lofted from the drawing's own profile, quarter-turn ceramic valve, working water */
import { T, stage, mount, loft, sections, ring, lathe, rod, soft, mesh, clamp, ease, press, still } from './stage.js';
const KEYS = [[.74, 0, .52, .52, 1, 0], [.56, 0, .52, .52, 1, 0], [.4, 0, .52, .5, .8, 0], [.18, .005, .5, .47, .42, 0], [-.08, .01, .49, .45, .3, 0], [-.32, .0, .49, .41, .3, .03], [-.54, -.075, .5, .34, .3, .34], [-.76, -.27, .52, .25, .3, .72], [-.93, -.5, .54, .175, .3, .92], [-1.02, -.64, .55, .15, .3, .95]];
const SKINS = { mint: ['Mint', 0x9fd8c6, 0x17332c], brick: ['Brick', 0xe0583c, 0x2b1410], ink: ['Ink', 0x23262b, 0xd9dcd2], chalk: ['Chalk', 0xf1ecdf, 0x2a2a28] };
const FAULTS = [
  [1, 'Too small for a hand', 'A broad lever you can push with a palm or wrist.', [-.24, .47, .1], 'lever'],
  [2, 'Hard to replace', 'A soft collar slides over the pipe. No thread to strip.', [.76, .02, .3], 'collar'],
  [3, 'The valve may not work properly', 'Two ceramic discs do the sealing in place of a rubber washer.', [.2, .2, .2]],
  [4, 'Doesn’t suit every bathroom', 'One quiet form in four colours, so it can blend in or stand out.', [-.22, -.04, .27]],
  [5, 'Nobody can repair it themselves', 'One steel clamp holds it. One screwdriver frees it.', [1.02, -.36, .16], 'clamp'],
  [6, 'No axle, no control', 'A quarter turn covers everything from trickle to full flow.', [.1, .43, .1], 'lever'],
  [7, 'It has to survive years of water', 'A rigid core inside a softer skin takes the knocks.', [-.66, -.1, .28]],
  [8, 'Hard to open and close', 'Lever forward is off. Lever to the side is on.', [-.6, .47, .06], 'lever'],
  [9, 'Pressure can push it off the pipe', 'The clamp squeezes the ribbed collar onto the pipe.', [1.02, .32, .14], 'clamp'],
  [10, 'Rough, splashing water', 'A plate across the mouth lays the flow flat.', [-1.0, -.64, .29], 'plate']];

mount('#tap', el => {
  const S = stage(el, { first: 'Tap', exposure: .92, fov: 28, min: 1.6, max: 11, centre: [.13, .0], shadow: 2.6, sun: [-2.5, 5, 4.5],
    env: { sky: 0xf6efd6, ground: 0x8f8868 },
    views: { Tap: [-34, 17, [.05, -.42, 0], 6.3, 1.32], Side: [0, 4, [-.02, -.3, 0], 6, 1.2], Above: [-28, 58, [0, -.1, 0], 5.2, 1.1], Mouth: [-70, -6, [-.75, -.55, 0], 3.2, .9], Apart: [-30, 14, [.05, -.05, 0], 7.4, 1.15], Bucket: [-26, 24, [-.5, -1.05, 0], 8, 1.1], Inside: [-6, 9, [.08, -.12, 0], 4.7, 1.3] } });
  const { scene } = S, clip = new T.Plane(new T.Vector3(0, 0, -1), 9), tap = new T.Group(); scene.add(tap);
  const phys = o => new T.MeshPhysicalMaterial(o), cut = o => phys({ side: T.DoubleSide, clippingPlanes: [clip], clipShadows: true, ...o });
  const M = { skin: cut({ color: SKINS.mint[1], roughness: .42, clearcoat: .35, clearcoatRoughness: .5, sheen: .4, sheenRoughness: .6 }), core: cut({ color: 0xf4f1e6, roughness: .55 }), edge: phys({ color: 0xf4f1e6, roughness: .7, side: T.DoubleSide }), edge2: phys({ color: SKINS.mint[1], roughness: .6, side: T.DoubleSide }),
    web: cut({ color: 0xf4f1e6, roughness: .7 }), lever: phys({ color: SKINS.mint[2], roughness: .38, clearcoat: .4 }), rubber: cut({ color: 0x1f2020, roughness: .82 }), steel: phys({ color: 0xc9ccd0, metalness: 1, roughness: .24 }), ceramic: phys({ color: 0xffffff, roughness: .16, clearcoat: 1 }), ceramic2: phys({ color: 0xf2b33d, roughness: .2, clearcoat: 1 }), pipe: cut({ color: 0xe6e3da, roughness: .5 }) };

  /* body: skin outside, core inside, both real walls */
  const secs = sections(KEYS, 72), body = new T.Group(); tap.add(body);
  mesh(loft(secs), M.skin, body); mesh(loft(secs, { grow: -.028 }), M.core, body); mesh(loft(secs, { grow: -.06, flip: true }), M.core, body);
  const lip = (s, a, b, mat) => { const g = new T.BufferGeometry(), A = ring(s, 64, a), B = ring(s, 64, b), p = [], x = []; A.forEach((q, i) => p.push(...q, ...B[i])); for (let i = 0; i < 64; i++) { const j = (i + 1) % 64; x.push(i * 2, i * 2 + 1, j * 2, j * 2, i * 2 + 1, j * 2 + 1); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); return mesh(g, mat, body); };
  for (const s of [secs[0], secs.at(-1)]) { lip(s, 0, -.028, M.skin); lip(s, -.028, -.06, M.core); }
  /* the cut face: fills the wall thickness when the tap is opened up */
  const face = new T.Group(); body.add(face); face.visible = false;
  const strip = (a, b, mat) => { for (const q of [16, 48]) { const p = [], x = []; secs.forEach((s, i) => { p.push(...ring(s, 64, a)[q].slice(0, 2), .001, ...ring(s, 64, b)[q].slice(0, 2), .001); if (i) x.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); mesh(g, mat, face, { cast: false }); } };
  strip(0, -.028, M.edge2); strip(-.028, -.06, M.edge);
  /* the wall inside that forces water up through the discs, as in the sketch */
  for (const pts of [[[.27, -.175], [.27, -.03], [.12, -.03], [.12, -.07], [.225, -.07], [.225, -.175]], [[-.06, -.03], [-.1, -.03], [-.1, .02], [-.17, .02], [-.17, .15], [-.21, .148], [-.21, -.02], [-.13, -.07], [-.06, -.07]]]) {
    const wg = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), { depth: .37, bevelEnabled: false }); wg.translate(0, 0, -.185); mesh(wg, M.web, body, { cast: false }); }

  /* outlet plate */
  const plate = new T.Group(), end = secs.at(-1); tap.add(plate); plate.position.set(end[0], end[1], 0); plate.rotation.z = end[5] - Math.PI / 2 + Math.PI / 2;
  mesh(soft(.05, .13, .53, .03), M.steel, plate, { at: [-.012, 0, 0] });

  /* valve: fixed disc, turning disc, spindle, lever */
  const holes = r => { const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); for (const k of [0, Math.PI]) { const h = new T.Path(); h.moveTo(Math.cos(k + .16) * .03, Math.sin(k + .16) * .03); h.absarc(0, 0, r * .78, k + .14, k + Math.PI / 2 - .14); h.lineTo(Math.cos(k + Math.PI / 2 - .16) * .03, Math.sin(k + Math.PI / 2 - .16) * .03); s.holes.push(h); } const g = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2, curveSegments: 32 }); g.rotateX(-Math.PI / 2); return g; };
  const fixed = mesh(holes(.13), M.ceramic, tap, { at: [.03, -.015, 0] }), turning = mesh(holes(.13), M.ceramic2, tap, { at: [.03, .025, 0] });
  const spindle = new T.Group(); tap.add(spindle); mesh(rod(.05, .3, .008), M.steel, spindle, { at: [.03, .21, 0] });
  const boss = mesh(lathe([[.06, .2], [.17, .2], [.165, .25], [.135, .29], [.125, .33], [.06, .33]]), M.skin, tap, { at: [.03, 0, 0] });
  const lever = new T.Group(); tap.add(lever); lever.position.set(.03, .335, 0);
  mesh(rod(.135, .085, .02), M.lever, lever, { at: [0, .05, 0] });
  const lv = sections([[.1, .06, .2, .07, .9, 0], [-.05, .062, .24, .072, .6, 0], [-.3, .07, .27, .062, .5, -.02], [-.5, .085, .29, .05, .5, -.08], [-.6, .099, .29, .036, .6, -.12], [-.645, .104, .22, .016, .9, -.12]], 30); mesh(loft(lv), M.lever, lever);
  for (const s of [lv[0], lv.at(-1)]) { const p = [s[0], s[1], 0], x = []; ring(s, 64).forEach((q, i) => { p.push(...q); x.push(0, i + 1, (i + 1) % 64 + 1); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); const m = M.lever.clone(); m.side = T.DoubleSide; mesh(g, m, lever); lever.userData.caps = [...(lever.userData.caps || []), m]; }

  /* collar, clamp, pipe, wall */
  const turnX = g => { g.rotateZ(Math.PI / 2); return g; }, ribs = [[.215, -.3]]; for (let i = 0; i <= 60; i++) { const y = -.3 + i / 100; ribs.push([.285 + .012 * Math.max(0, Math.sin(i * 1.05)) * (Math.abs(i - 28) > 9), y]); } ribs.push([.215, .3], [.215, -.3]);
  const collar = mesh(turnX(lathe(ribs, 72)), M.rubber, tap, { at: [.95, 0, 0] });
  const clamp3 = new T.Group(); tap.add(clamp3); clamp3.position.x = 1.02;
  mesh(turnX(lathe([[.29, -.055], [.306, -.055], [.306, .055], [.29, .055], [.29, -.055]], 72)), M.steel, clamp3);
  mesh(soft(.11, .3, .016, .02), M.steel, clamp3, { at: [0, -.33, .11] }); mesh(soft(.13, .12, .11, .02), M.steel, clamp3, { at: [0, -.27, .1] });
  const screw = mesh(rod(.038, .2, .01), M.steel, clamp3, { at: [0, -.27, .13] }); screw.rotation.x = Math.PI / 2; mesh(soft(.055, .01, .01, .004), M.rubber, clamp3, { at: [0, -.27, .231] });
  const pipe = mesh(turnX(lathe([[.17, -.75], [.212, -.75], [.212, .75], [.17, .75], [.17, -.75]])), M.pipe, tap, { at: [1.5, 0, 0] });
  const tile = document.createElement('canvas'); tile.width = tile.height = 512; const tc = tile.getContext('2d'); tc.fillStyle = '#d9d3b4'; tc.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { tc.fillStyle = ['#fffce4', '#fdf8dc', '#fffdea'][(i * 5 + j * 3) % 3]; tc.beginPath(); tc.roundRect(i * 128 + 3, j * 128 + 3, 122, 122, 5); tc.fill(); }
  const tt = new T.CanvasTexture(tile); tt.wrapS = tt.wrapT = T.RepeatWrapping; tt.colorSpace = T.SRGBColorSpace; tt.anisotropy = 8; const wt = tt.clone(); wt.repeat.set(2.2, 2.2);
  const wall = mesh(new T.PlaneGeometry(6, 6), phys({ map: wt, roughness: .28, clearcoat: .5 }), scene, { cast: false, at: [2.15, .1, 0] }); wall.rotation.y = -Math.PI / 2;
  const rose = mesh(turnX(lathe([[.2, .1], [.4, .1], [.38, .05], [.26, 0], [.2, 0]])), M.steel, scene, { at: [2.06, 0, 0] });
  const floor = mesh(new T.CircleGeometry(7, 64), new T.ShadowMaterial({ opacity: .22 }), scene, { cast: false, at: [0, -2.32, 0] }); floor.rotation.x = -Math.PI / 2;

  /* bucket and water */
  const bucket = new T.Group(); scene.add(bucket); bucket.position.set(-1.16, -2.3, 0);
  const bm = phys({ color: 0x1f5fd6, roughness: .35, clearcoat: .5, side: T.DoubleSide }); mesh(lathe([[0, 0], [.43, 0], [.45, .03], [.6, .96], [.65, .97], [.65, 1.02], [.58, 1.02], [.42, .05], [0, .05]]), bm, bucket);
  const bail = mesh(new T.TorusGeometry(.63, .014, 10, 60, Math.PI), M.steel, bucket, { at: [0, .95, 0] }); bail.rotation.x = 1.32;
  const wmat = phys({ color: 0x9fdcf2, roughness: .04, transparent: true, opacity: .74, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
  const pool = mesh(new T.CircleGeometry(1, 64), wmat, bucket, { cast: false }); pool.rotation.x = -Math.PI / 2;
  const N = 40, sg = new T.BufferGeometry(), sp = new Float32Array((N + 1) * 24 * 3), si = []; for (let i = 0; i < N; i++) for (let j = 0; j < 24; j++) { const a = i * 24 + j, b = i * 24 + (j + 1) % 24; si.push(a, b, a + 24, b, b + 24, a + 24); }
  sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setIndex(si); const stream = mesh(sg, phys({ color: 0xbfe8f6, roughness: .05, transparent: true, opacity: .62, clearcoat: 1, envMapIntensity: 1.6, side: T.DoubleSide, depthWrite: false }), scene, { cast: false }); stream.frustumCulled = false;
  const drop = mesh(new T.SphereGeometry(.028, 20, 16), stream.material.clone(), scene, { cast: false }); drop.material.opacity = .9; drop.visible = false;
  const splash = Array.from({ length: 14 }, () => { const d = mesh(new T.SphereGeometry(.014, 8, 6), drop.material, scene, { cast: false }); d.userData = { t: Math.random(), a: Math.random() * 6.3, v: .5 + Math.random() }; return d; });
  /* water inside, seen when cut open */
  const inside = new T.Group(); body.add(inside); inside.visible = false; const im = new T.MeshBasicMaterial({ color: 0x58bfe6, transparent: true, opacity: .72, side: T.DoubleSide, depthWrite: false }), im2 = im.clone();
  const wet = (pts, m) => { const o = new T.Mesh(new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p)))), m); o.position.z = -.012; inside.add(o); };
  wet([[.74, -.2], [.74, .2], [.4, .19], [.1, .172], [-.17, .15], [-.17, .02], [-.1, .02], [-.1, -.03], [.27, -.03], [.27, -.175]], im);
  const top = secs.filter(s => s[0] < -.215), up = top.map(s => ring(s, 64, -.062)[16].slice(0, 2)), dn = top.map(s => ring(s, 64, -.062)[48].slice(0, 2)); wet([...up, ...dn.reverse(), [.225, -.172], [.225, -.07], [.12, -.07], [.12, -.03], [-.06, -.03], [-.06, -.07], [-.13, -.07], [-.21, -.02], [-.21, .148]], im2);

  /* ---- state ---- */
  const $ = s => el.parentElement.querySelector(s) || document.querySelector(s), knob = $('#flow'), out = $('#flowText'), pull = $('#apart');
  let want = 0, open = 0, level = .12, apart = 0, wantApart = 0, cutNow = 9, cutaway = false, drip = 0, count = 0, dripping = false;
  const say = () => { const p = Math.round(want * 100); dripping = p > 0 && p < 6; out.textContent = p === 0 ? 'Closed. No drip.' : dripping ? 'Dripping. One drop a second is over 11,000 litres a year.' : p < 40 ? 'A trickle, for washing hands.' : p < 85 ? 'Steady flow.' : 'Fully open.'; };
  const set = v => { want = clamp(v); knob.value = Math.round(want * 100); say(); };
  knob.oninput = () => { whole(); want = knob.value / 100; say(); };
  $('#turn').onclick = () => { whole(); set(want > .06 ? 0 : 1); if (!cutaway && want) S.go(S.view === 'Bucket' ? 'Bucket' : 'Tap'); };
  $('#dripBtn').onclick = () => { whole(); set(.03); };
  pull.oninput = () => { const was = wantApart; wantApart = pull.value / 100; if (!was && wantApart) { const v = pull.value; if (cutaway) cutBtn.click(); pull.value = v; set(0); S.go('Apart'); } if (was && !wantApart) S.go('Tap'); };
  const whole = () => { pull.value = 0; if (wantApart) { wantApart = 0; S.go('Tap'); } };
  const cutBtn = $('#cut'); cutBtn.onclick = () => { if (!cutaway) whole(); cutaway = !cutaway; cutBtn.setAttribute('aria-pressed', cutaway); cutBtn.textContent = cutaway ? 'Close it up' : 'Cut it open'; S.go(cutaway ? 'Inside' : 'Tap'); if (cutaway && want < .06) set(.6); };
  const vrow = $('#views'); vrow.innerHTML = ['Tap', 'Side', 'Above', 'Mouth', 'Bucket'].map((v, i) => `<button type="button" aria-pressed="${!i}">${v}</button>`).join(''); vrow.onclick = e => { const b = e.target.closest('button'); if (b) { press(vrow, b); S.go(b.textContent); } };
  const srow = $('#skins'); srow.innerHTML = Object.entries(SKINS).map(([k, s], i) => `<button type="button" data-k="${k}" aria-pressed="${!i}"><i style="background:#${s[1].toString(16).padStart(6, 0)}"></i>${s[0]}</button>`).join('');
  srow.onclick = e => { const b = e.target.closest('button'); if (!b) return; press(srow, b); const s = SKINS[b.dataset.k]; M.skin.color.set(s[1]); M.edge2.color.set(s[1]); M.lever.color.set(s[2]); lever.userData.caps.forEach(m => m.color.set(s[2])); };
  /* ten faults, pinned to the parts that answer them */
  const parts = { lever, collar, clamp: clamp3, plate }, note = $('#faultNote'), pinsOn = $('#faults');
  const pins = FAULTS.map(([n, q, a, at, on]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.textContent = n; b.hidden = true; b.setAttribute('aria-label', `Fault ${n}: ${q}`); el.append(b); const o = parts[on], l = o ? [at[0] - o.position.x, at[1] - o.position.y, at[2]] : at; S.pin(b, l, o || tap); b.onclick = () => pick(n); return b; });
  const pick = n => { const [, q, a] = FAULTS[n - 1]; pins.forEach((b, i) => b.setAttribute('aria-pressed', i === n - 1)); document.querySelectorAll('#faultList li').forEach((l, i) => l.classList.toggle('on', i === n - 1)); note.hidden = false; note.innerHTML = `<b>${n}. ${q}</b><span>${a}</span><button type="button">Next fix</button>`; note.querySelector('button').onclick = () => { pick(n % FAULTS.length + 1); note.querySelector('button').focus({ preventScroll: true }); }; };
  pinsOn.onclick = () => { const on = pins[0].hidden; pins.forEach(b => b.hidden = !on); pinsOn.setAttribute('aria-pressed', on); if (on) { set(0); S.go('Tap'); pick(1); } else { note.hidden = true; document.querySelectorAll('#faultList li').forEach(l => l.classList.remove('on')); } };
  document.querySelectorAll('#faultList button').forEach((b, i) => b.onclick = () => { if (pins[0].hidden) pinsOn.click(); pick(i + 1); showTab('Inside'); const back = document.createElement('button'); back.type = 'button'; back.textContent = 'Back to the list'; back.onclick = () => { b.scrollIntoView({ block: 'center', behavior: still.matches ? 'instant' : 'smooth' }); b.focus({ preventScroll: true }); }; note.append(back); el.parentElement.scrollIntoView({ block: innerWidth > 1100 ? 'start' : 'end', behavior: still.matches ? 'instant' : 'smooth' }); });
  /* grab the lever itself */
  const ray = new T.Raycaster(), m2 = new T.Vector2(), cv = S.gl.domElement; let grab = null;
  const hit = e => { const r = cv.getBoundingClientRect(), o = S.cam.view; m2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m2, S.cam); return ray.intersectObject(lever, true)[0]; };
  cv.addEventListener('pointerdown', e => { if (hit(e)) { grab = [e.clientX, want, false]; S.orbit.enabled = false; } }, { capture: true });
  addEventListener('pointermove', e => { if (grab) { const d = e.clientX - grab[0]; if (Math.abs(d) > 4) grab[2] = true; if (grab[2]) set(grab[1] + d / 170); } else if (e.target === cv && e.pointerType === 'mouse') cv.style.cursor = hit(e) ? 'pointer' : ''; });
  addEventListener('pointerup', () => { if (grab) { whole(); if (!grab[2]) set(want > .06 ? 0 : 1); grab = null; S.orbit.enabled = true; } });

  const G = 5.2; S.tick((dt, t) => {
    open = ease(open, want, dt, 7); apart = ease(apart, wantApart, dt, 6); cutNow = ease(cutNow, cutaway ? 0 : .4, dt, 7); clip.constant = cutNow > .38 ? 9 : cutNow; face.visible = inside.visible = cutaway && cutNow < .02;
    lever.rotation.y = turning.rotation.y = spindle.rotation.y = 0; const an = open * Math.PI / 2; lever.rotation.y = an; turning.rotation.y = Math.PI / 2 + an;
    const A = apart; lever.position.y = .335 + A * .95; spindle.position.y = A * .8; boss.position.y = A * .46; turning.position.y = .025 + A * .47; fixed.position.y = -.015 + A * .36;
    plate.position.set(end[0] - A * .3, end[1] - A * .28, 0); collar.position.x = .95 + A * .32; clamp3.position.x = 1.02 + A * .32; clamp3.position.y = -A * .55; pipe.position.x = 1.5 + A * .55; rose.visible = wall.visible = A < .5;
    im2.opacity = .72 * clamp(open * 3);
    const flowing = open > .055 && A < .04, surf = -2.3 + .05 + level * .9, mx = end[0] - .035, my = end[1] - .02;
    stream.visible = flowing; if (flowing) {
      const v0 = .25 + open * .95, dx = -.62, dy = -.45, w0 = .2 * Math.sqrt(open) + .02, h0 = .045 * Math.sqrt(open) + .008; let T1 = 0; while (my + dy * v0 * T1 - G * T1 * T1 / 2 > surf && T1 < 2) T1 += .01;
      for (let i = 0; i <= N; i++) { const q = i / N * T1, x = mx + dx * v0 * q, y = my + dy * v0 * q - G * q * q / 2, sp1 = v0 + G * q, pinch = Math.sqrt(v0 / sp1), w = w0 * (.38 + .62 * Math.exp(-q * 5)) * (.75 + .25 * pinch), h = h0 * (1 + .9 * q) * (.7 + .3 * pinch); for (let j = 0; j < 24; j++) { const a = j / 24 * 6.2832, n = 1 + .07 * Math.sin(a * 3 + q * 40 - t * 26) * Math.min(1, q * 6), k = (i * 24 + j) * 3; sp[k] = x + Math.cos(a) * h * n; sp[k + 1] = y; sp[k + 2] = Math.sin(a) * w * n; } }
      sg.attributes.position.needsUpdate = true; sg.computeVertexNormals(); stream.userData.x = mx + dx * v0 * T1; level = Math.min(.9, level + dt * open * .07);
    }
    if (level > .12 && !flowing) level = Math.max(.12, level - dt * .02);
    const r = .43 + level * .155; pool.position.y = .05 + level * .9; pool.scale.setScalar(r + Math.sin(t * 9) * .0015 * (flowing ? 1 : 0));
    for (const d of splash) { const u = d.userData; d.visible = flowing && open > .3; if (!d.visible) continue; u.t += dt * 2.4; if (u.t > 1) { u.t = 0; u.a = Math.random() * 6.3; u.v = .4 + Math.random() * .8; } d.position.set(stream.userData.x + Math.cos(u.a) * u.t * .22 * u.v, surf + (u.t - u.t * u.t) * .5 * u.v * open, Math.sin(u.a) * u.t * .22 * u.v); }
    const drips = open > .004 && open <= .055 && A < .04; if (drips) { drip += dt; const k = drip % 1; drop.visible = true; const hang = .45, y = k < hang ? my - .02 : my - .02 - G * (k - hang) ** 2 / 2; drop.scale.setScalar(k < hang ? .3 + k / hang * .7 : 1); drop.position.set(mx, Math.max(surf, y), 0); if (y < surf) drop.visible = false; } else drop.visible = false;
  });
  set(0); window.__tap = { S, set };
});
