/* The self-cleaning handle: 4 ft tall, three steel sleeves, two 10-inch glass tubes and a steel foot plate, from the group's sketch. Units: metres */
import { T, stage, mount, lathe, rod, soft, mesh, clamp, ease, press, still, sections, loft } from './stage.js';
mount('#door', el => {
  const S = stage(el, { first: 'Door', exposure: 1.0, fov: 30, min: .7, max: 9, centre: [.15, 0], shadow: 2.6, sun: [-2.4, 4.2, 4.2], sunPower: 1.5, env: { sky: 0x6f7690, ground: 0x15161c, boxes: [[-5, 4, 4, 3, 5, 6], [6, 3, 1, 1.2, 6, 9], [0, 7, 0, 5, 2, 4], [-2, 2, -6, 3, 5, 3, 0xffe2b0]] },
    views: { Door: [-20, 5, [0, 1.16, 0], 5.9, 1], Handle: [-34, 5, [-.12, 1.2, .1], 2.5, .75], Foot: [-32, 17, [-.2, .24, .1], 2.3, .9], Side: [-86, 3, [-.1, 1.1, .05], 4.3, .8] } });
  const { scene } = S, phys = o => new T.MeshPhysicalMaterial(o); S.orbit.maxPolarAngle = Math.PI * .53;
  const M = { glass: phys({ color: 0xcfe0ee, roughness: .04, transparent: true, opacity: .17, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), edge: phys({ color: 0x8fc4c0, roughness: .2, transparent: true, opacity: .75 }), steel: phys({ color: 0xb9bdc4, metalness: 1, roughness: .3 }), dark: phys({ color: 0x24262c, metalness: .7, roughness: .42 }), sleeve: phys({ color: 0xaeb3bb, metalness: 1, roughness: .27 }), stone: phys({ color: 0x1b2bd6, roughness: .62, envMapIntensity: .8 }), tube: phys({ color: 0xeaf4ff, roughness: .12, transparent: true, opacity: .5, clearcoat: 1, depthWrite: false }) };
  /* shopfront */
  const fc = document.createElement('canvas'); fc.width = fc.height = 1024; const f = fc.getContext('2d'); f.fillStyle = '#8d94b0'; f.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { f.fillStyle = `hsl(226 ${14 + (i * 7 + j * 3) % 5}% ${70 + (i * 3 + j * 5) % 5}%)`; f.fillRect(i * 205 + 1.5, j * 205 + 1.5, 202, 202); }
  const ft = new T.CanvasTexture(fc); ft.colorSpace = T.SRGBColorSpace; ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(4, 4); ft.anisotropy = 8;
  const floor = mesh(new T.PlaneGeometry(14, 14), phys({ map: ft, roughness: .32, clearcoat: .5, clearcoatRoughness: .3 }), scene, { cast: false }); floor.rotation.x = -Math.PI / 2;
  const jamb = (x, y, w, h) => mesh(soft(w, h, .34, .012), M.stone, scene, { at: [x, y, -.05] }); jamb(-4.97, 2.5, 8, 5); jamb(4.97, 2.5, 8, 5); jamb(0, 3.64, 1.94, 2.72); for (const [x, y, w, h] of [[-.99, 1.14, .05, 2.3], [.99, 1.14, .05, 2.3], [0, 2.31, 2.03, .05]]) mesh(soft(w, h, .37, .006), M.dark, scene, { at: [x, y, -.05] });
  /* the room behind: warm shelves, softly out of the way */
  const room = new T.Group(); scene.add(room); const warm = new T.MeshBasicMaterial({ color: new T.Color(0xffcf8a).multiplyScalar(1.15) }), wood = phys({ color: 0xa8764a, roughness: .7 }), wallm = phys({ color: 0xd9b98f, roughness: .95 });
  mesh(new T.PlaneGeometry(6, 3.2), wallm, room, { at: [0, 1.5, -3.2], cast: false }); for (const y of [.55, 1.05, 1.55, 2.05]) { mesh(soft(3.6, .035, .3, .008), wood, room, { at: [0, y, -3] }); mesh(new T.PlaneGeometry(3.5, .018), warm, room, { at: [0, y - .03, -2.86], cast: false }); }
  const cols = [0xe0583c, 0x2030db, 0xf2e6cf, 0x2f5d50, 0xf2b33d, 0x23252d]; for (let i = 0; i < 44; i++) { const y = [.57, 1.07, 1.57][i % 3], x = -1.7 + ((i * .618) % 1) * 3.4, k = i % 4, m = phys({ color: cols[(i * 5) % 6], roughness: .55 }); if (k < 2) mesh(soft(.2, .05 + .05 * (i % 3), .2, .012), m, room, { at: [x, y + .05 + .02 * (i % 3), -2.98] }); else mesh(lathe([[0, 0], [.05, 0], [.07, .08], [.06, .18], [.03, .24], [.03, .27], [0, .27]], 24), m, room, { at: [x, y, -2.98] }); }
  const lamp = new T.PointLight(0xffd09a, 9, 6, 1.7); lamp.position.set(0, 2.2, -1.7); scene.add(lamp); for (const x of [-.6, 0, .6]) { mesh(new T.SphereGeometry(.07, 24, 16), warm, room, { at: [x, 2.1, -1.8], cast: false }); mesh(rod(.004, .6, .001, 8), M.dark, room, { at: [x, 2.45, -1.8] }); }
  const backfloor = mesh(new T.PlaneGeometry(6, 3.4), phys({ color: 0x8c6544, roughness: .5 }), room, { at: [0, .004, -1.75], cast: false }); backfloor.rotation.x = -Math.PI / 2;

  /* one leaf, hinged at its outer edge; side -1 is the working one */
  const leaf = side => {
    const g = new T.Group(); scene.add(g); g.position.set(side * .955, 0, 0); const d = -side;
    const pane = mesh(new T.BoxGeometry(.94, 2.2, .012), M.glass, g, { at: [d * .475, 1.13, 0], cast: false }); mesh(new T.BoxGeometry(.006, 2.2, .013), M.edge, g, { at: [d * .944, 1.13, 0], cast: false });
    mesh(soft(.94, .09, .036, .006), M.dark, g, { at: [d * .475, 2.2, 0] }); mesh(soft(.94, .1, .036, .006), M.dark, g, { at: [d * .475, .075, 0] });
    const h = new T.Group(); g.add(h); h.position.set(d * .85, 1.22, .085);
    /* 122 cm: steel 24, glass 25, steel 24, glass 25, steel 24 */
    const tubes = []; for (const y of [-.49, 0, .49]) { mesh(rod(.022, .24, .004), M.sleeve, h, { at: [0, y, 0] }); const s = mesh(rod(.0085, .08, .002, 24), M.steel, h, { at: [0, y, -.043] }); s.rotation.x = Math.PI / 2; const w = mesh(rod(.02, .008, .002, 32), M.steel, h, { at: [0, y, -.076] }); w.rotation.x = Math.PI / 2; for (const e of [-.122, .122]) if (Math.abs(y + e) < .6) mesh(rod(.0195, .008, .002), M.steel, h, { at: [0, y + e, 0] }); }
    for (const y of [-.245, .245]) { const glow = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 }, sweep: { value: -1 }, c: { value: new T.Color(0x5b6bff) }, touch: { value: 0 } }, vertexShader: 'varying vec3 p;varying float f;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
        fragmentShader: 'varying vec3 p;varying float f;uniform float t,a,sweep,touch;uniform vec3 c;void main(){float y=p.y/.25+.5;float band=exp(-pow((y-sweep)*5.,2.));float sp=.5+.5*sin(p.y*190.+t*5.)*sin(p.y*67.-t*3.);vec3 k=mix(c,vec3(1.),touch*.9);float l=a*(.5+.5*f)+band*1.7;gl_FragColor=vec4(k*(1.3+sp*.25)+band*vec3(.45,.55,.7),clamp(l,0.,1.));}' });
      mesh(rod(.0125, .248, .002, 32), glow, h, { at: [0, y, 0], cast: false }); mesh(rod(.0165, .25, .001, 40), M.tube, h, { at: [0, y, 0], cast: false }); tubes.push(glow); }
    const light = new T.PointLight(0x6f7dff, 0, 1.6, 2); light.position.set(0, 0, .12); h.add(light);
    /* foot plate: a wedge that meets the sole of a shoe */
    const w = new T.Shape([[0, 0], [.13, 0], [.13, .012], [.012, .105], [0, .105]].map(p => new T.Vector2(...p))), wg = new T.ExtrudeGeometry(w, { depth: .15, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }); wg.rotateY(-Math.PI / 2); wg.translate(.075, 0, 0);
    const foot = mesh(wg, M.steel, g, { at: [d * .85, .035, .02] }); for (let i = 0; i < 5; i++) { const r = mesh(soft(.12, .006, .008, .002), M.dark, g, { at: [d * .85, .035 + .022 + i * .017, .02 + .118 - i * .0212 + .002] }); r.rotation.x = -.67; }
    return { g, h, tubes, light, d };
  };
  const L = leaf(-1), Rr = leaf(1);
  /* visitor: a simple figure for scale, and a shoe */
  const fig = new T.Group(); scene.add(fig); const fm = phys({ color: 0xf7b63b, roughness: .5, clearcoat: .3 }), body = mesh(lathe([[0, 0], [.13, 0], [.15, .03], [.158, .2], [.15, .55], [.165, .95], [.17, 1.12], [.14, 1.26], [.075, 1.335], [.05, 1.36], [0, 1.36]], 56), fm, fig), head = mesh(new T.SphereGeometry(.125, 40, 28), fm, fig);
  const limb = () => mesh(new T.CylinderGeometry(1, 1, 1, 24), fm, fig), up = limb(), fore = limb(), elbow = mesh(new T.SphereGeometry(1, 24, 16), fm, fig), hand = mesh(new T.SphereGeometry(.05, 24, 16), fm, fig);
  const bone = (o, a, b, r) => { const v = b.clone().sub(a); o.position.copy(a).addScaledVector(v, .5); o.scale.set(r, v.length(), r); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); };
  const ringM = new T.MeshBasicMaterial({ color: 0xffffff }), mark = mesh(new T.TorusGeometry(.034, .004, 12, 48), ringM, L.h, { cast: false }); mark.rotation.x = Math.PI / 2;
  const shoe = new T.Group(); scene.add(shoe); const sm = phys({ color: 0xe0583c, roughness: .6 }), sole = phys({ color: 0xf4f1e6, roughness: .6 }); const top = [[-.14, .062, .062, .08, .8, 0], [-.1, .07, .075, .105, .8, 0], [-.03, .062, .08, .092, .8, 0], [.05, .044, .088, .06, .8, 0], [.11, .036, .086, .044, .8, 0], [.145, .03, .06, .03, .9, 0], [.155, .028, .02, .012, 1, 0]], bot = [[-.148, .012, .05, .024, .5, 0], [-.12, .012, .078, .026, .5, 0], [0, .012, .074, .024, .5, 0], [.08, .012, .096, .024, .5, 0], [.135, .013, .08, .024, .6, 0], [.163, .014, .03, .02, .8, 0]]; mesh(loft(sections(top, 40)), sm, shoe); mesh(loft(sections(bot, 40)), sole, shoe); mesh(rod(.034, .12, .01), fm, shoe, { at: [-.1, .16, 0] }); shoe.rotation.y = Math.PI / 2; shoe.visible = false;

  /* ---- state ---- */
  const $ = s => document.querySelector(s), tall = $('#tall'), tallText = $('#tallText'), state = $('#state'), bar = $('#store'), stext = $('#storeText');
  let ang = 0, want = 0, phase = 'ready', clock = 0, who = 165, whoNow = 165, by = 'hand', near = 0, nearWant = 0, stored = 0, manual = false; const NEED = 13;
  const say = t => state.textContent = t;
  const reach = h => h * .63; /* elbow height as a share of standing height */
  const run = how => { if (phase !== 'ready' && phase !== 'clean') return; by = how; manual = false; phase = 'touch'; clock = 0; nearWant = 1; S.go(how === 'foot' ? 'Foot' : 'Door'); say(how === 'foot' ? 'Hands full. The foot takes over.' : 'In use. The cleaning light stays off.'); };
  $('#hand').onclick = () => run('hand'); $('#foot').onclick = () => run('foot');
  tall.oninput = () => { who = +tall.value; const e = reach(who); if (phase === 'ready') { nearWant = 1; S.go('Door'); by = 'hand'; } tallText.textContent = `${who} cm tall reaches ${Math.round(e)} cm. ${e >= 61 && e <= 183 ? 'On the handle.' : 'Off the handle.'} A 30 cm pull ${e >= 90 && e <= 120 ? 'works too.' : 'would miss.'}`; };
  const vrow = $('#views'); vrow.innerHTML = ['Door', 'Handle', 'Foot', 'Side'].map((v, i) => `<button type="button" aria-pressed="${!i}">${v}</button>`).join(''); vrow.onclick = e => { const b = e.target.closest('button'); if (b) { press(vrow, b); S.go(b.textContent); manual = true; } };
  let dusk = 0, duskWant = 0; const nb = $('#night'); nb.onclick = () => { duskWant = duskWant ? 0 : 1; nb.setAttribute('aria-pressed', !!duskWant); };
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), base = S.key.intensity, envBase = 1;
  S.tick((dt, t, real) => {
    clock += real; dusk = ease(dusk, duskWant, dt, 4); S.key.intensity = base * (1 - dusk * .9); scene.environmentIntensity = envBase * (1 - dusk * .72); el.style.setProperty('--dusk', dusk);
    if (phase === 'touch' && clock > 1.1) { want = 1.15; phase = 'open'; clock = 0; say(by === 'foot' ? 'A push with the shoe, no hands.' : 'Open. The push winds up the glow.'); }
    if (phase === 'open' && clock > 2.4) { want = 0; nearWant = 0; phase = 'close'; clock = 0; stored = Math.min(NEED, stored + 1); bar.style.width = stored / NEED * 100 + '%'; stext.textContent = stored < NEED ? `Cleaning runs on a wire. Push energy alone needs about ${NEED} openings: ${stored} so far` : `${NEED} openings: enough push energy for one light clean`; if (stored >= NEED) stored = 0; }
    if (phase === 'close' && clock > 1.7) { phase = 'clean'; clock = 0; if (by === 'hand' && !manual) S.go('Handle'); say(by === 'foot' ? 'Door shut. Now it cleans itself.' : 'Hands gone. Now it cleans itself.'); }
    if (phase === 'clean' && clock > 5.2) { phase = 'ready'; clock = 0; say('Clean and ready for the next person.'); if (!manual) S.go('Door'); nearWant = 0; }
    ang = ease(ang, want, dt, want ? 2.6 : 3); L.g.rotation.y = ang; near = ease(near, nearWant, dt, 5); whoNow = ease(whoNow, who, dt, 8);
    const touch = phase === 'touch' || phase === 'open' ? 1 : 0;
    for (const D of [L, Rr]) D.tubes.forEach((g, i) => { const u = g.uniforms; u.t.value = t; const on = D === L; u.touch.value = ease(u.touch.value, on && touch && by === 'hand' ? 1 : 0, dt, 8); u.a.value = ease(u.a.value, on && phase === 'clean' ? .3 : .52 + dusk * .3 + Math.sin(t * 1.3 + i) * .05, dt, 6); u.sweep.value = on && phase === 'clean' ? -.4 + ((clock * .95 + (1 - i) * -.35) % 2.3) : -2; });
    L.light.intensity = ease(L.light.intensity, phase === 'clean' ? 1.6 : .22 + dusk * .7, dt, 5); Rr.light.intensity = .22 + dusk * .7;
    /* figure stands to the left and reaches for the handle at elbow height */
    const h = whoNow / 100, k = h / 1.62, show = near * (by === 'foot' ? 0 : 1); fig.visible = show > .02; const hy = clamp(reach(whoNow) / 100, .62, 1.82); mark.position.y = hy - 1.22; mark.visible = by === 'hand' && near > .3;
    L.h.getWorldPosition(a); a.y = hy; const bx = a.x + .42 + .08 * k + (1 - show) * 1.6, bz = a.z + .5 + .16 * k; body.position.set(bx, .005, bz); body.scale.setScalar(k); head.position.set(bx, h - .125 * k, bz); head.scale.setScalar(k);
    const sh = new T.Vector3(bx - .13 * k, 1.1 * k, bz - .04 * k); if (show < .95) a.lerp(c.set(bx - .25 * k, .8 * k, bz - .1), 1 - show); const elb = new T.Vector3((sh.x + a.x) / 2 + .05, Math.min(sh.y, a.y) - .05 * k + Math.abs(sh.y - a.y) * .25, (sh.z + a.z) / 2 + .05); bone(up, sh, elb, .043 * k); bone(fore, elb, a, .037 * k); elbow.position.copy(elb); elbow.scale.setScalar(.044 * k); hand.position.copy(a); hand.scale.setScalar(k);
    const fs = near * (by === 'foot' ? 1 : 0); shoe.visible = fs > .02; if (shoe.visible) { L.g.localToWorld(a.set(L.d * .85, .1, .29 + (1 - near) * .35)); shoe.position.copy(a); shoe.rotation.set(0, Math.PI / 2 + ang, .5); }
  });
  tall.value = 165; tallText.textContent = 'Move the slider to see where different people reach.'; window.__d = { S, run };
});
