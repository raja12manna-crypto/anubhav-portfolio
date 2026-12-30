/* Monsoon Shell: interactive 3D garment. Used by index.html and work/jacket.html.
   Any <div class="jacket" data-jacket> becomes a viewer. data-auto loads it when it nears the screen;
   otherwise the visitor presses the button, so the homepage stays light. */
const HERE = new URL('./', import.meta.url).href;
const COLOURS = {"monsoon": {"name": "Monsoon slate", "body": "#5d7683", "dark": "#1d2329", "accent": "#ee5426", "trim": "#101316", "line": "#aebbbd"},
  "moss": {"name": "Moss", "body": "#767a4c", "dark": "#24271b", "accent": "#f0b429", "trim": "#14150f", "line": "#b9b795"},
  "chalk": {"name": "Chalk", "body": "#cfcabb", "dark": "#33363d", "accent": "#2c57c9", "trim": "#17181b", "line": "#8f8f8a"}};
// Camera stops: turn (degrees), lift, target, distance
const VIEWS = {
  Front: [0, .03, [0, 0, 0], 4.7], Angle: [32, .06, [0, 0, 0], 4.7], Side: [90, .03, [0, 0, 0], 4.7], Back: [180, .03, [0, 0, 0], 4.7],
  Hood: [-30, .08, [0, .58, .05], 1.9], Pocket: [24, .1, [.27, -.62, .2], 1.5], Print: [184, .02, [0, -.45, -.2], 2.1]
};
// Byte offsets of each mesh inside jacket.bin
const PARTS = [{"n": "shell", "vc": 75535, "ic": 445296, "p": 0, "m": 604280, "u": 906420, "b": 1, "i": 1208560},
  {"n": "lining", "vc": 18681, "ic": 111324, "p": 2989744, "m": 3139192, "u": 3213916, "b": 0, "i": 3288640},
  {"n": "dark", "vc": 35856, "ic": 208074, "p": 3511288, "m": 3798136, "u": 3941560, "b": 0, "i": 4084984},
  {"n": "threadD", "vc": 26415, "ic": 105660, "p": 4501132, "m": 4712452, "u": 4818112, "b": 0, "i": 4923772},
  {"n": "thread", "vc": 30726, "ic": 122904, "p": 5135092, "m": 5380900, "u": 5503804, "b": 0, "i": 5626708},
  {"n": "accent", "vc": 2344, "ic": 13113, "p": 5872516, "m": 5891268, "u": 5900644, "b": 0, "i": 5910020},
  {"n": "body", "vc": 11028, "ic": 64362, "p": 5936248, "m": 6024472, "u": 6068584, "b": 0, "i": 6112696},
  {"n": "metal", "vc": 2936, "ic": 13788, "p": 6241420, "m": 6264908, "u": 6276652, "b": 0, "i": 6288396},
  {"n": "trim", "vc": 7196, "ic": 38952, "p": 6315972, "m": 6373540, "u": 6402324, "b": 0, "i": 6431108},
  {"n": "cord", "vc": 1586, "ic": 9456, "p": 6509012, "m": 6521700, "u": 6528044, "b": 0, "i": 6534388},
  {"n": "patch", "vc": 484, "ic": 2643, "p": 6553300, "m": 6557172, "u": 6559108, "b": 0, "i": 6561044}];

const press = (row, on) => { for (const b of row.children) b.setAttribute('aria-pressed', String(b === on)); };

async function start(el) {
  if (el.dataset.state) return;
  el.dataset.state = 'loading';
  const status = document.createElement('p');
  status.className = 'jacket-status'; status.setAttribute('role', 'status'); status.textContent = 'Loading garment…';
  el.append(status);
  try {
    const [T, { OrbitControls }, { RoomEnvironment }] = await Promise.all([
      import('./vendor/three.module.min.js'), import('./vendor/OrbitControls.js'), import('./vendor/RoomEnvironment.js')]);
    const res = await fetch(HERE + 'jacket.bin');
    if (!res.ok) throw new Error('model ' + res.status);
    const reader = res.body.getReader(), chunks = []; let got = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      chunks.push(value); got += value.length; status.textContent = `Loading garment… ${(got / 1e6).toFixed(1)} MB`;
    }
    const buf = await new Blob(chunks).arrayBuffer();

    const gl = new T.WebGLRenderer({ antialias: true, alpha: true });
    gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = .95;
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    scene.environment = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
    const cam = new T.PerspectiveCamera(32, 1, .05, 30), orbit = new OrbitControls(cam, gl.domElement);
    orbit.enableDamping = true; orbit.enablePan = false; orbit.minDistance = .8; orbit.maxDistance = 12;
    gl.domElement.style.touchAction = 'pan-y'; // the page still scrolls on phones
    gl.domElement.setAttribute('aria-hidden', 'true');
    // plain scrolling moves the page; ctrl/cmd + scroll zooms the jacket
    el.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); }, { capture: true });

    const rig = new T.Group(); scene.add(rig);
    const key = new T.DirectionalLight(0xfff6ea, 2.7); key.position.set(-2.6, 2.6, 2.4); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: .5, far: 9 });
    key.shadow.bias = -.0004; key.shadow.normalBias = .006; rig.add(key);
    const rim = new T.DirectionalLight(0xdfeaff, 1.8); rim.position.set(2.6, 1.6, -2.6); rig.add(rim);

    let current = 'Angle', goal = null;
    const place = (name, now) => {
      current = name;
      const [deg, lift, t, d] = VIEWS[name], r = deg * Math.PI / 180, dist = Math.max(1, (d > 3 ? .87 : .75) / cam.aspect) * d;
      const target = new T.Vector3(...t), pos = new T.Vector3(Math.sin(r) * Math.cos(lift), Math.sin(lift), Math.cos(r) * Math.cos(lift)).multiplyScalar(dist).add(target);
      if (now) { cam.position.copy(pos); orbit.target.copy(target); goal = null; } else goal = { pos, target };
    };
    let touched = false;
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      gl.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, 0, h * (w < 900 ? .07 : .035), w, h);
      cam.updateProjectionMatrix(); if (!touched) place(current, true);
    };
    orbit.addEventListener('start', () => { goal = null; touched = true; });

    const M = {}, mat = (n, o) => M[n] = new T.MeshStandardMaterial(o);
    mat('shell', { roughness: .62 }); mat('lining', { roughness: .8 }); mat('body', { roughness: .62 }); mat('dark', { roughness: .66 }); mat('accent', { roughness: .45 });
    mat('trim', { roughness: .42 }); mat('cord', { roughness: .85 }); mat('metal', { roughness: .3, metalness: 1, color: 0x8b8d8e });
    mat('thread', { roughness: .7 }); mat('threadD', { roughness: .7 }); mat('patch', { roughness: .55 });
    const loader = new T.TextureLoader(), cache = {};
    const tex = (file, colour) => cache[file] ??= loader.loadAsync(HERE + file).then(t => { if (colour) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; });
    const mix = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);
    let wanted;
    const dye = async k => {
      wanted = k; const c = COLOURS[k], [cloth, patch] = await Promise.all([tex(`atlas-${k}.jpg`, 1), tex(`patch-${k}.png`, 1)]);
      if (wanted !== k) return;
      M.shell.map = cloth; M.patch.map = patch; M.shell.needsUpdate = M.patch.needsUpdate = true;
      for (const n of ['body', 'dark', 'accent', 'trim']) M[n].color.set(c[n]);
      M.lining.color = mix(c.dark, c.line, .4); M.cord.color = mix(c.dark, c.line, .15); M.thread.color = mix(c.body, c.line, .5); M.threadD.color = mix(c.dark, c.line, .3);
    };
    [M.shell.normalMap] = await Promise.all([tex('normal.jpg'), dye('monsoon')]);

    for (const p of PARTS) {
      const g = new T.BufferGeometry();
      const packed = (A, at) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new A(buf, at, p.vc * 4), 4), 3, 0, true);
      g.setAttribute('position', packed(Int16Array, p.p)); g.setAttribute('normal', packed(Int8Array, p.m));
      g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(buf, p.u, p.vc * 2), 2, true));
      g.setIndex(new T.BufferAttribute(p.b ? new Uint32Array(buf, p.i, p.ic) : new Uint16Array(buf, p.i, p.ic), 1));
      g.boundingSphere = new T.Sphere(new T.Vector3(), 1.8);
      const mesh = new T.Mesh(g, M[p.n]); mesh.castShadow = p.n !== 'lining' && !p.n.startsWith('thread'); mesh.receiveShadow = true; scene.add(mesh);
    }

    // controls
    const bar = document.createElement('div'); bar.className = 'jacket-bar';
    bar.innerHTML = `<div class="jacket-row" role="group" aria-label="View">${Object.keys(VIEWS).map(v => `<button type="button" data-v="${v}" aria-pressed="${v === 'Angle'}">${v}</button>`).join('')}</div>`
      + `<div class="jacket-row" role="group" aria-label="Colourway">${Object.entries(COLOURS).map(([k, c]) => `<button type="button" data-c="${k}" aria-pressed="${k === 'monsoon'}"><i style="background:${c.body}"></i>${c.name}</button>`).join('')}</div>`;
    const [views, dyes] = bar.children;
    views.onclick = e => { const b = e.target.closest('button'); if (b) { touched = true; press(views, b); place(b.dataset.v); } };
    dyes.onclick = e => { const b = e.target.closest('button'); if (b) { press(dyes, b); dye(b.dataset.c).catch(console.error); } };
    status.remove(); el.prepend(gl.domElement); el.append(bar); el.dataset.state = 'ready';
    new ResizeObserver(fit).observe(el); fit();

    let visible = true; new IntersectionObserver(e => visible = e[0].isIntersecting).observe(el);
    const still = matchMedia('(prefers-reduced-motion: reduce)'), a = new T.Spherical(), b = new T.Spherical(), v = new T.Vector3();
    gl.setAnimationLoop(() => {
      if (!visible) return;
      if (goal) {
        const k = still.matches ? 1 : .1;
        a.setFromVector3(v.copy(cam.position).sub(orbit.target)); b.setFromVector3(v.copy(goal.pos).sub(goal.target));
        const turn = Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta));
        a.theta += turn * k; a.phi += (b.phi - a.phi) * k; a.radius += (b.radius - a.radius) * k;
        orbit.target.lerp(goal.target, k); cam.position.setFromSpherical(a).add(orbit.target);
        if (Math.abs(turn) < .002 && Math.abs(b.radius - a.radius) < .003) goal = null;
      }
      orbit.update(); rig.rotation.y = Math.atan2(cam.position.x - orbit.target.x, cam.position.z - orbit.target.z) * .85;
      gl.render(scene, cam);
    });
  } catch (err) {
    console.error(err); el.dataset.state = 'failed';
    status.textContent = 'The 3D jacket could not load on this device.';
  }
}

for (const el of document.querySelectorAll('[data-jacket]')) {
  const go = el.querySelector('.jacket-go');
  if (go) go.onclick = () => start(el);
  if ('auto' in el.dataset) new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); start(el); } }, { rootMargin: '300px' }).observe(el);
}
