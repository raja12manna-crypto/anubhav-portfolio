/* Shared 3D studio for the live product pages. Each product file builds its own model on top of this. */
import * as T from '../jacket/vendor/three.module.min.js';
import { OrbitControls } from '../jacket/vendor/OrbitControls.js';
export { T };
export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (a, b, dt, speed = 6) => still.matches ? b : a + (b - a) * (1 - Math.exp(-dt * speed));

/* Photo-studio light: big soft boxes, so steel and glass have something to reflect */
function studio(gl, { sky = 0x8a8f99, ground = 0x2a2a2c, boxes }) {
  const s = new T.Scene(), room = new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(sky) }, b: { value: new T.Color(ground) } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-4.,6.,p.y)),1.);}' }));
  s.add(room);
  for (const [x, y, z, w, h, k, c = 0xffffff] of boxes) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const p = new T.PMREMGenerator(gl), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}

/* Loft: joins rounded-rectangle sections along a path. sec: [x, y, width(z), height, corner 0..1, angle] */
export function sections(keys, n) {
  const out = [], C = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  for (let i = 0; i <= n; i++) {
    const f = i / n * (keys.length - 1), k = Math.min(keys.length - 2, Math.floor(f)), t = f - k, g = j => keys[clamp(j, 0, keys.length - 1)];
    out.push(keys[0].map((_, j) => C(g(k - 1)[j], g(k)[j], g(k + 1)[j], g(k + 2)[j], t)));
  }
  return out;
}
export function ring([x, y, w, h, r, a], m, grow = 0) {
  w = Math.max(.01, w / 2 + grow); h = Math.max(.01, h / 2 + grow); const p = 2 + (1 - clamp(r)) * 7, pts = [];
  for (let i = 0; i < m; i++) {
    const t = i / m * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = (Math.abs(c) ** p + Math.abs(s) ** p) ** (-1 / p), u = c * q * w, v = s * q * h;
    pts.push([x - v * Math.sin(a), y + v * Math.cos(a), u]);
  }
  return pts;
}
export function loft(secs, { m = 64, grow = 0, flip = false } = {}) {
  const pos = [], idx = [];
  secs.forEach(s => ring(s, m, grow).forEach(p => pos.push(...p)));
  for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < m; j++) {
    const a = i * m + j, b = i * m + (j + 1) % m, c = a + m, d = b + m;
    flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const lathe = (pts, seg = 64, a = 0, len = Math.PI * 2) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg, a, len);
/* Box or cylinder with softened edges */
export function soft(w, h, d, r = .02, k = 4) {
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const b = Math.min(r * .7, d * .3), g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: k, curveSegments: 8 });
  g.translate(0, 0, -d / 2 + b); return g;
}
export function rod(r, h, b = .01, seg = 48) {
  return lathe([[0, -h / 2], [r - b, -h / 2], [r - b * .3, -h / 2 + b * .3], [r, -h / 2 + b], [r, h / 2 - b], [r - b * .3, h / 2 - b * .3], [r - b, h / 2], [0, h / 2]], seg);
}
export const mesh = (g, m, parent, { cast = true, receive = true, at } = {}) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = receive; if (at) o.position.set(...at); parent?.add(o); return o; };

export function stage(el, { views, first, exposure = 1, fov = 30, env = {}, sun = [-3, 5, 4], sunPower = 2.2, shadow = 3, min = 1, max = 14, centre = [0, 0], low = .08 }) {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true });
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = exposure;
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.localClippingEnabled = true;
  const scene = new T.Scene(); scene.environment = studio(gl, { boxes: [[-5, 4, 4, 4, 5, 9], [6, 3, 1, 1.4, 6, 12], [0, 7, 0, 6, 3, 6], [2, 1, 7, 5, 1.2, 3], [-3, 2, -6, 2, 6, 7]], ...env });
  const cam = new T.PerspectiveCamera(fov, 1, .05, 80), orbit = new OrbitControls(cam, gl.domElement);
  Object.assign(orbit, { enableDamping: true, enablePan: false, minDistance: min, maxDistance: max, maxPolarAngle: Math.PI * .62 });
  const cv = gl.domElement; cv.style.touchAction = 'pan-y'; cv.setAttribute('aria-hidden', 'true');
  el.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); }, { capture: true });
  const key = new T.DirectionalLight(0xfff4e6, sunPower); key.position.set(...sun); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: .1, far: 30 }); key.shadow.bias = -.0003; key.shadow.normalBias = .012; key.shadow.radius = 5; scene.add(key, key.target);
  el.prepend(cv);

  let current = first, goal = null, touched = false; const ticks = [], pins = [];
  const row = document.querySelector('#views'), CLOSE = ['Handle', 'Foot', 'Side', 'Tail', 'Tip', 'Mouth', 'Above'];
  const place = (name, now) => {
    current = name; el.parentElement.classList.toggle('close', CLOSE.includes(name) && !(name === 'Side' && views.Tap)); if (row) for (const b of row.children) b.setAttribute('aria-pressed', String(b.textContent === name)); const [deg, lift, t, d, small, narrow] = views[name], r = deg * Math.PI / 180, u = lift * Math.PI / 180;
    const dist = (narrow && el.clientWidth <= 1100 ? narrow : d) * Math.max(1, (small ?? 1) * .95 / cam.aspect), target = new T.Vector3(...t);
    const pos = new T.Vector3(Math.sin(r) * Math.cos(u), Math.sin(u), Math.cos(r) * Math.cos(u)).multiplyScalar(dist).add(target);
    if (now) { cam.position.copy(pos); orbit.target.copy(target); goal = null; } else goal = { pos, target };
  };
  const fit = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    gl.setSize(w, h, false); cam.aspect = w / h; const wide = w > 1100;
    cam.setViewOffset(w, h, wide ? -w * centre[0] : 0, h * (wide ? centre[1] : low), w, h); cam.updateProjectionMatrix(); if (!touched) place(current, true);
  };
  orbit.addEventListener('start', () => { goal = null; touched = true; });
  new ResizeObserver(fit).observe(el); fit();
  let seen = true; new IntersectionObserver(e => seen = e[0].isIntersecting).observe(el);
  const a = new T.Spherical(), b = new T.Spherical(), v = new T.Vector3(), clock = new T.Clock();
  gl.setAnimationLoop(() => {
    const real = Math.min(.6, clock.getDelta()), dt = Math.min(.1, real); if (!seen) return;
    if (goal) {
      const k = still.matches ? 1 : 1 - Math.exp(-dt * 5);
      a.setFromVector3(v.copy(cam.position).sub(orbit.target)); b.setFromVector3(v.copy(goal.pos).sub(goal.target));
      const turn = Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta));
      a.theta += turn * k; a.phi += (b.phi - a.phi) * k; a.radius += (b.radius - a.radius) * k; orbit.target.lerp(goal.target, k);
      cam.position.setFromSpherical(a).add(orbit.target);
      if (Math.abs(turn) < .002 && Math.abs(b.radius - a.radius) < .003 && orbit.target.distanceTo(goal.target) < .003) goal = null;
    }
    orbit.update(); for (const f of ticks) f(dt, clock.elapsedTime, real); gl.render(scene, cam);
    for (const p of pins) { v.copy(p.at); p.on?.localToWorld(v); v.project(cam); p.el.style.transform = `translate(${(v.x * .5 + .5) * el.clientWidth}px,${(-v.y * .5 + .5) * el.clientHeight}px) translate(-50%,-50%)`; }
  });
  return { T, gl, scene, cam, orbit, key, el, go(n) { touched = true; place(n); }, tick: f => ticks.push(f), pin(elm, at, on) { pins.push({ el: elm, at: new T.Vector3(...at), on }); }, get view() { return current; }, lock(on) { orbit.enabled = !on; cv.style.touchAction = on ? 'none' : 'pan-y'; } };
}

/* Starts a product when its stage comes near, and says so plainly if 3D isn't available */
export function mount(sel, build) {
  const el = document.querySelector(sel); if (!el) return;
  new IntersectionObserver((e, io) => {
    if (!e[0].isIntersecting) return; io.disconnect();
    try { build(el); el.dataset.state = 'ready'; } catch (err) { console.error(err); el.dataset.state = 'failed'; el.parentElement.classList.add('flat'); el.replaceChildren(); el.insertAdjacentHTML('beforeend', `<img class="still" src="live/${el.id}-cover.jpg" alt=""><p class="fail" role="status">This browser can’t show 3D, so here is a picture. Try another browser or device to pick it up.</p>`); }
  }, { rootMargin: '200px' }).observe(el);
}
export const press = (row, on) => { for (const b of row.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === on)); };
