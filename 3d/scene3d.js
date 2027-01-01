import * as THREE from 'three';

const SPOT_LAYOUT = {
  lentil:  { x: -2.6, y: 1.06, z: -1.2, kind: 'counter' },
  grill:   { x: -1.3, y: 1.06, z: -1.2, kind: 'counter' },
  pots:    { x:  0.0, y: 1.06, z: -1.2, kind: 'counter' },
  kettle:  { x:  1.3, y: 1.06, z: -1.2, kind: 'counter' },
  cashier: { x:  2.6, y: 1.06, z: -1.2, kind: 'counter' },
  tables:  { x: -3.0, y: 0,    z:  2.2, kind: 'floor' },
  staff:   { x:  2.0, y: 0,    z:  1.1, kind: 'floor' }
};

let renderer, scene, camera, raycaster, pointer, clock, active = true, high = true, frameCount = 0;
const cam = { theta: 0.72, phi: 0.62, radius: 14.2, target: new THREE.Vector3(-0.2, 0.8, 0.1), locked: false };
const PLAY_VIEW = { theta: 0.72, phi: 0.62, radius: 14.2 };
const PRESETS = {
  play:   { theta: 0.72, phi: 0.62, radius: 14.2 },
  front:  { theta: 0.0,  phi: 0.44, radius: 12.4 },
  side:   { theta: 1.35, phi: 0.5,  radius: 12.8 },
  top:    { theta: 0.6,  phi: 1.02, radius: 14.5 }
};
let dragState = null;
let canvasEl = null, spotObjects = {}, hitList = [], onTap = null, raf = 0;
let chef = null, helpers = [], steamPuffs = [], running = false;
let charTemplate = null, charLoading = false, mixers = [], customers = [], customerTimer = 4, charScale = 1, floorMesh = null;
let dayActors = [], dayMode = false, chefWalk = 0, camSaved = null, onServe = null, prep = null;

const COL = {
  wall: 0xF6DFB4, wallLow: 0xC98B52, floorA: 0xC9A26E, floorB: 0xB8905C,
  counter: 0x9A5A2E, counterTop: 0xE7CDA4, metal: 0xD8DFE6, dark: 0x3B3129,
  copper: 0xC97B3C, wood: 0xA96C33, cream: 0xFFF7E8, brand: 0xA63A1B, green: 0x1F5E4A
};

function stdMat(color, opts) {
  return new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.55, metalness: 0.08 }, opts || {}));
}
function metalMat(color) {
  return new THREE.MeshStandardMaterial({ color: color, roughness: 0.28, metalness: 0.85 });
}

function tileTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#C9A26E'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? '#C29A66' : '#CFA974';
    g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
  }
  g.strokeStyle = 'rgba(90,55,25,.35)'; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 3);
  return t;
}

function wallTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#F8E3BC'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(150,100,50,.18)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.stroke(); }
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  return t;
}

function buildRoom() {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), new THREE.MeshStandardMaterial({ map: tileTexture(), roughness: 0.75, metalness: 0.02 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  floorMesh = floor;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 4.2, 0.25), new THREE.MeshStandardMaterial({ map: wallTexture(), roughness: 0.85 }));
  backWall.position.set(0, 2.1, -3.4);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(14, 1.1, 0.3), stdMat(COL.wallLow, { roughness: 0.6 }));
  wainscot.position.set(0, 0.55, -3.26);
  wainscot.receiveShadow = true;
  scene.add(wainscot);

  const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 10), new THREE.MeshStandardMaterial({ map: wallTexture(), roughness: 0.85 }));
  sideWall.position.set(-6.9, 2.1, 1.6);
  sideWall.receiveShadow = true;
  scene.add(sideWall);

  // window
  const win = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0), new THREE.MeshStandardMaterial({ color: 0xFFE7B0, emissive: 0xFFD98A, emissiveIntensity: 0.85, roughness: 0.25 }));
  glass.position.set(0, 0, 0);
  win.add(glass);
  const frameMat = stdMat(0xC08A4E, { roughness: 0.5 });
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.14, 0.18), frameMat); fTop.position.y = 1.07; win.add(fTop);
  const fBot = fTop.clone(); fBot.position.y = -1.07; win.add(fBot);
  const fL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.28, 0.18), frameMat); fL.position.x = -1.62; win.add(fL);
  const fR = fL.clone(); fR.position.x = 1.62; win.add(fR);
  const fMid = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.14, 0.12), frameMat); win.add(fMid);
  const fMidH = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 0.12), frameMat); win.add(fMidH);
  win.position.set(-4.5, 2.55, -3.26);
  scene.add(win);

  // menu board
  const board = new THREE.Group();
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.1, 0.14), stdMat(0x8A5A2A, { roughness: 0.5 }));
  board.add(bFrame);
  const bInner = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 1.82), new THREE.MeshStandardMaterial({ color: 0x2C1E13, roughness: 0.9 }));
  bInner.position.z = 0.08; board.add(bInner);
  for (let i = 0; i < 4; i++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(2.1 - i * 0.25, 0.09), new THREE.MeshStandardMaterial({ color: 0xE9C892, emissive: 0x8A6A32, emissiveIntensity: 0.35, roughness: 0.6 }));
    line.position.set(0, 0.55 - i * 0.42, 0.09); board.add(line);
  }
  board.position.set(2.9, 2.45, -3.24);
  scene.add(board);

  // shelf + jars
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.5), stdMat(COL.wood, { roughness: 0.6 }));
  shelf.position.set(-0.4, 1.65, -3.1); shelf.castShadow = true; scene.add(shelf);
  const jarCols = [0x8FB7A6, 0xE0A526, 0xC97B3C, 0xB0573A];
  jarCols.forEach((c, i) => {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.36, 14), stdMat(c, { roughness: 0.35 }));
    jar.position.set(-1.3 + i * 0.58, 1.9, -3.1);
    jar.castShadow = true;
    scene.add(jar);
  });

  // counter
  const counter = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.0, 1.35), stdMat(COL.counter, { roughness: 0.65 }));
  body.position.y = 0.5; body.castShadow = true; body.receiveShadow = true; counter.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.12, 1.55), stdMat(COL.counterTop, { roughness: 0.35, metalness: 0.15 }));
  top.position.y = 1.02; top.castShadow = true; top.receiveShadow = true; counter.add(top);
  const kick = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.12, 1.3), stdMat(0x4A2710, { roughness: 0.8 }));
  kick.position.y = 0.06; counter.add(kick);
  for (let i = -1.5; i <= 1.5; i++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.06), stdMat(0x8A4E27, { roughness: 0.7 }));
    panel.position.set(i * 1.8, 0.55, 0.7);
    counter.add(panel);
  }
  counter.position.set(0, 0, -1.2);
  scene.add(counter);

  // warm lamps
  [ -2.4, 0, 2.4 ].forEach((x) => {
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.4, 18, 1, true), stdMat(0x8A4E27, { side: THREE.DoubleSide, roughness: 0.6 }));
    shade.position.set(x, 3.15, -0.55);
    shade.castShadow = false;
    scene.add(shade);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), stdMat(0x3B3129, { roughness: 0.9 }));
    cord.position.set(x, 3.7, -0.55);
    scene.add(cord);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), new THREE.MeshStandardMaterial({ color: 0xFFF0C0, emissive: 0xFFD98A, emissiveIntensity: 1.4 }));
    bulb.position.set(x, 2.98, -0.55);
    scene.add(bulb);
    const lamp = new THREE.PointLight(0xFFCE85, high ? 9 : 5, 6.5, 2);
    lamp.position.set(x, 2.9, -0.35);
    if (high) lamp.castShadow = true;
    scene.add(lamp);
  });
}

function makePerson(opts) {
  const o = opts || {};
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xF2C79B, roughness: 0.7 });
  const coat = new THREE.MeshStandardMaterial({ color: o.coat || 0xFFFDF7, roughness: 0.65 });
  const apron = new THREE.MeshStandardMaterial({ color: o.apron || COL.brand, roughness: 0.7 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x3A2E26, roughness: 0.8 });

  const legs = new THREE.Group();
  [-0.11, 0.11].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 4, 8), pants);
    leg.position.set(x, 0.3, 0);
    leg.castShadow = true;
    legs.add(leg);
  });
  g.add(legs);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.36, 6, 12), coat);
  torso.position.y = 0.86; torso.castShadow = true;
  g.add(torso);

  const apronMesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.05), apron);
  apronMesh.position.set(0, 0.72, 0.23); apronMesh.castShadow = true;
  g.add(apronMesh);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.32, 4, 8), coat);
  armL.position.set(-0.31, 0.88, 0); armL.rotation.z = 0.18; armL.castShadow = true; g.add(armL);
  const armR = armL.clone(); armR.position.x = 0.31; armR.rotation.z = -0.18; g.add(armR);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 18), skin);
  head.position.y = 1.26; head.castShadow = true;
  g.add(head);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x2B2118, roughness: 0.4 });
  [-0.07, 0.07].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
    eye.position.set(x, 1.29, 0.185);
    g.add(eye);
  });

  if (o.hat === 'chef') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 18), coat);
    band.position.y = 1.43; g.add(band);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 14), coat);
    puff.position.y = 1.62; puff.scale.set(1.05, 0.95, 1.05); puff.castShadow = true; g.add(puff);
  } else {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), new THREE.MeshStandardMaterial({ color: o.hatColor || COL.green, roughness: 0.7 }));
    cap.position.y = 1.4; g.add(cap);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.16), new THREE.MeshStandardMaterial({ color: o.hatColor || COL.green, roughness: 0.7 }));
    brim.position.set(0, 1.36, 0.2); g.add(brim);
  }
  g.userData.armL = armL; g.userData.armR = armR; g.userData.head = head; g.userData.legs = legs;
  return g;
}

function makeCharacter(colorHex, opts) {
  const o = opts || {};
  const g = makePerson({
    coat: o.chef ? 0xFFFDF7 : colorHex,
    apron: o.chef ? COL.brand : colorHex,
    hat: o.chef ? 'chef' : 'cap',
    hatColor: o.chef ? 0xFFFDF7 : colorHex
  });
  const k = (o.height || 1.75) / 1.46;
  g.scale.setScalar(k);
  g.userData.moving = false;
  g.userData.phase = Math.random() * 6.28;
  return g;
}

function setAnim(char, which) {
  if (!char || !char.userData) return;
  char.userData.moving = which === 'walk';
}

function loadCharacters(cb) {
  charTemplate = { prim: true, rawH: 1.85 };
  charLoading = false;
  if (cb) cb();
}

const CUSTOMER_PATH = [
  new THREE.Vector3(-2.6, 0, 2.4),
  new THREE.Vector3(-1.9, 0, 0.4),
  new THREE.Vector3(-2.6, 0, 2.4)
];

function spawnCustomer() {
  if (!charTemplate) return;
  const tints = [0xE2A76F, 0xC98B5E, 0xF0C79B, 0xB9784A, 0xD9A06B];
  const c = makeCharacter(tints[Math.floor(Math.random() * tints.length)], { height: 1.74 });
  const off = (customers.length % 3) * 0.62;
  c.position.copy(CUSTOMER_PATH[0]).setZ(CUSTOMER_PATH[0].z + off);
  c.userData.path = CUSTOMER_PATH.map((v) => v.clone().setZ(v.z + off));
  c.userData.leg = 0;
  c.userData.wait = 0;
  c.userData.state = 'walk';
  setAnim(c, 'walk');
  scene.add(c);
  customers.push(c);
}

function updateCustomers(dt) {
  if (!charTemplate) return;
  customerTimer -= dt;
  if (customerTimer <= 0 && customers.length < 3) {
    spawnCustomer();
    customerTimer = 6 + Math.random() * 5;
  }
  customers.forEach((c) => {
    const u = c.userData;
    if (u.wait > 0) {
      u.wait -= dt;
      setAnim(c, 'idle');
      return;
    }
    const target = u.path && u.path[u.leg];
    if (!target || !c.position) { u.done = true; return; }
    const dir = new THREE.Vector3().subVectors(target, c.position);
    dir.y = 0;
    const dist = dir.length();
    if (dist < 0.08) {
      u.leg++;
      if (u.leg >= u.path.length) { u.done = true; return; }
      u.wait = 1.2 + Math.random() * 1.4;
      setAnim(c, 'idle');
      return;
    }
    dir.normalize();
    const speed = 0.85;
    c.position.addScaledVector(dir, Math.min(speed * dt, dist));
    c.rotation.y = Math.atan2(dir.x, dir.z);
    setAnim(c, 'walk');
  });
  customers = customers.filter((c) => {
    if (!c.done) return true;
    scene.remove(c);
    const i = mixers.indexOf(c.userData.mixer);
    if (i >= 0) mixers.splice(i, 1);
    return false;
  });
}

function buildDevice(id, lvl) {
  const g = new THREE.Group();
  const steel = metalMat(0xDCE3EA);
  const copper = metalMat(COL.copper);
  const dark = stdMat(COL.dark, { roughness: 0.5, metalness: 0.5 });
  if (id === 'lentil' || id === 'pots') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.42, 22), steel);
    body.position.y = 0.21; body.castShadow = true; g.add(body);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 22), steel);
    lid.position.y = 0.45; lid.castShadow = true; g.add(lid);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), dark);
    knob.position.y = 0.5; g.add(knob);
    [-0.36, 0.36].forEach((x) => {
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 14), steel);
      h.position.set(x, 0.3, 0); h.rotation.y = Math.PI / 2; g.add(h);
    });
  } else if (id === 'grill') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.26, 0.5), dark);
    base.position.y = 0.13; base.castShadow = true; g.add(base);
    for (let i = 0; i < 5; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), steel);
      bar.rotation.x = Math.PI / 2; bar.position.set(-0.26 + i * 0.13, 0.29, 0); g.add(bar);
    }
    const ember = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.14), new THREE.MeshStandardMaterial({ color: 0xFFB03A, emissive: 0xFF7A18, emissiveIntensity: 1.6 }));
    ember.rotation.x = -Math.PI / 2; ember.position.set(0, 0.12, 0.18); g.add(ember);
  } else if (id === 'kettle') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.44, 20), steel);
    body.position.y = 0.24; body.castShadow = true; g.add(body);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 20), new THREE.MeshStandardMaterial({ color: 0xCFE9E2, transparent: true, opacity: 0.6, roughness: 0.1, metalness: 0.2 }));
    glass.position.y = 0.26; g.add(glass);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 10), steel);
    spout.position.set(0.3, 0.28, 0); spout.rotation.z = -0.7; g.add(spout);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 18), dark);
    lid.position.y = 0.48; g.add(lid);
  } else if (id === 'cashier') {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.2), dark);
    stand.position.y = 0.17; stand.castShadow = true; g.add(stand);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.06), dark);
    screen.position.set(0, 0.55, 0.04); screen.rotation.x = -0.22; screen.castShadow = true; g.add(screen);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), new THREE.MeshStandardMaterial({ color: 0x4BE0AC, emissive: 0x1FA97B, emissiveIntensity: 0.9, roughness: 0.4 }));
    glow.position.set(0, 0.55, 0.08); glow.rotation.x = -0.22; g.add(glow);
  } else if (id === 'tables') {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 26), stdMat(COL.wood, { roughness: 0.55 }));
    top.position.y = 0.72; top.castShadow = true; g.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.7, 12), metalMat(0xB9C2CB));
    leg.position.y = 0.36; leg.castShadow = true; g.add(leg);
    [-0.85, 0.85].forEach((x) => {
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 18), stdMat(COL.wood, { roughness: 0.6 }));
      seat.position.set(x, 0.44, 0.1); seat.castShadow = true; g.add(seat);
      const sleg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.42, 10), metalMat(0xB9C2CB));
      sleg.position.set(x, 0.21, 0.1); g.add(sleg);
    });
  }
  const s = 1 + (lvl - 1) * 0.12;
  g.scale.set(s, s, s);
  if (lvl >= 2) {
    g.traverse((m) => { if (m.isMesh && m.material && m.material.emissiveIntensity !== undefined && m.material.emissive) m.material.emissiveIntensity = Math.max(m.material.emissiveIntensity, 0.35); });
  }
  return g;
}

function buildMarker() {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xE8B33C, emissive: 0xB8841A, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.5 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.05, 22), new THREE.MeshStandardMaterial({ color: 0xF3E2C2, roughness: 0.6, transparent: true, opacity: 0.85 }));
  base.position.y = 0.03; g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 26), gold);
  ring.position.y = 0.26; g.add(ring);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), gold);
  bar.position.y = 0.26; g.add(bar);
  const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.05), gold);
  bar2.position.y = 0.26; g.add(bar2);
  g.userData.ring = ring;
  g.userData.plus = [bar, bar2];
  return g;
}

function steamFor(pos) {
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.35, roughness: 1 }));
  p.position.copy(pos);
  p.userData.base = pos.clone();
  p.userData.phase = Math.random() * Math.PI * 2;
  scene.add(p);
  steamPuffs.push(p);
}

function init(canvas, opts) {
  canvasEl = canvas;
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xF3DEBB);
  try {
    const ec = document.createElement('canvas');
    ec.width = 256; ec.height = 128;
    const eg = ec.getContext('2d');
    const grad = eg.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#FFF6DE'); grad.addColorStop(0.45, '#F0D3A4'); grad.addColorStop(1, '#8E6A41');
    eg.fillStyle = grad; eg.fillRect(0, 0, 256, 128);
    const envTex = new THREE.CanvasTexture(ec);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose(); pmrem.dispose();
  } catch (e) {}

  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  applyCamera();

  scene.add(new THREE.HemisphereLight(0xFFF3D8, 0x8B5E3C, 0.5));
  const dir = new THREE.DirectionalLight(0xFFE3B0, 1.25);
  dir.position.set(5, 9, 6);
  dir.castShadow = true;
  dir.shadow.mapSize.set(1024, 1024);
  dir.shadow.camera.left = -8; dir.shadow.camera.right = 8;
  dir.shadow.camera.top = 8; dir.shadow.camera.bottom = -8;
  dir.shadow.bias = -0.0012;
  scene.add(dir);

  buildRoom();
  buildPrep();

  loadCharacters(() => {
    chef = makeCharacter(0xFFFDF7, { height: 1.8, chef: true });
    chef.position.set(-0.6, 0, 1.15);
    chef.rotation.y = -0.6;
    scene.add(chef);
    Object.keys(spotObjects).forEach((k) => { spotObjects[k].staffCount = -1; });
    if (typeof syncLast === 'function') syncLast();
  });

  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  clock = new THREE.Clock();

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  active = true;
  if (!raf) animate();
  canvas.addEventListener('wheel', (e) => {
    if (cam.locked) return;
    e.preventDefault();
    cam.radius = clampNum(cam.radius + (e.deltaY > 0 ? 0.6 : -0.6), 6, 20);
    applyCamera();
  }, { passive: false });

  resize();
  window.addEventListener('resize', resize);
  animate();
  return true;
}

function buildPrep() {
  if (prep || !scene) return;
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.24, 0.05, 20), stdMat(0xFFFDF7, { roughness: 0.35 }));
  plate.castShadow = true;
  g.add(plate);
  const bitCols = [0xE0B24A, 0xC0392B, 0x7BA05B];
  const bits = bitCols.map((col) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), stdMat(col, { roughness: 0.65 }));
    b.castShadow = true;
    g.add(b);
    return b;
  });
  const steam = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.3, roughness: 1 }));
    g.add(m);
    return m;
  });
  g.position.set(-0.85, 1.15, -1.02);
  scene.add(g);
  prep = { g: g, plate: plate, bits: bits, steam: steam, t: 0 };
}

function clampNum(v, a, b) { return Math.max(a, Math.min(b, v)); }

function applyCamera() {
  if (!camera) return;
  const r = cam.radius;
  const x = cam.target.x + r * Math.sin(cam.phi) * Math.sin(cam.theta);
  const y = cam.target.y + r * Math.cos(cam.phi);
  const z = cam.target.z + r * Math.sin(cam.phi) * Math.cos(cam.theta);
  camera.position.set(x, y, z);
  camera.lookAt(cam.target);
}

function onPointerDown(ev) {
  if (ev.pointerType === 'touch') {
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  }
  dragState = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, moved: 0, multi: pointers.size > 1 };
}

const pointers = new Map();

function onPointerMove(ev) {
  if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (!dragState || dragState.id !== ev.pointerId) return;
  const dx = ev.clientX - dragState.x;
  const dy = ev.clientY - dragState.y;
  dragState.moved += Math.abs(dx) + Math.abs(dy);
  dragState.x = ev.clientX;
  dragState.y = ev.clientY;
  if (cam.locked) return;
  if (pointers.size >= 2) {
    const pts = Array.from(pointers.values());
    const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (dragState.pinch) {
      const delta = (dragState.pinch - d) * 0.02;
      cam.radius = clampNum(cam.radius + delta, 6, 20);
      applyCamera();
    }
    dragState.pinch = d;
    return;
  }
  cam.theta -= dx * 0.006;
  cam.phi = clampNum(cam.phi - dy * 0.005, 0.18, 1.15);
  applyCamera();
}

function onPointerUp(ev) {
  if (pointers.has(ev.pointerId)) pointers.delete(ev.pointerId);
  if (!dragState || dragState.id !== ev.pointerId) return;
  const wasTap = dragState.moved < 7 && !dragState.multi;
  dragState = null;
  if (!wasTap) return;
  const r = canvasEl.getBoundingClientRect();
  pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (onServe) {
    const vis = dayActors.filter((c) => c.visible && !c.userData.leaving);
    const ch = raycaster.intersectObjects(vis, true);
    if (ch.length) {
      let o = ch[0].object;
      while (o && o.userData.actorIndex === undefined) o = o.parent;
      if (o && o.userData.actorIndex !== undefined) { onServe(o.userData.actorIndex); return; }
    }
    let best = -1, bestD = 46;
    vis.forEach((c) => {
      const pr = project(c.position.x, 1.05, c.position.z);
      if (!pr || !pr.visible) return;
      const d = Math.hypot(pr.x - (ev.clientX - r.left), pr.y - (ev.clientY - r.top));
      if (d < bestD) { bestD = d; best = c.userData.actorIndex; }
    });
    if (best >= 0) { onServe(best); return; }
  }
  const hits = raycaster.intersectObjects(hitList, true);
  if (hits.length) {
    let o = hits[0].object;
    while (o && !o.userData.spotId) o = o.parent;
    if (o && onTap) { onTap(o.userData.spotId); return; }
  }
  if (!floorMesh || !onTap || !syncLast || !syncLast.spots) return;
  const fh = raycaster.intersectObject(floorMesh, false);
  if (!fh.length) return;
  const pt = fh[0].point;
  let best = null, bestScore = 1e9;
  syncLast.spots.forEach((sp) => {
    const L = SPOT_LAYOUT[sp.id];
    if (!L) return;
    const d = Math.hypot(L.x - pt.x, L.z - pt.z);
    const actionable = sp.isStaff ? true : (sp.lvl || 0) < (sp.max || 3);
    const score = d + (actionable ? 0 : 100);
    if (score < bestScore) { bestScore = score; best = sp; }
  });
  if (best) onTap(best.id);
}

function setCamera(patch) {
  Object.assign(cam, patch);
  applyCamera();
}

function setPreset(name) {
  const p = PRESETS[name] || PRESETS.play;
  cam.theta = p.theta; cam.phi = p.phi; cam.radius = p.radius;
  applyCamera();
}

function setLock(v) { cam.locked = !!v; }

function prepCloseup(on) {
  if (on) {
    cam.theta = 0.10; cam.phi = 0.74; cam.radius = 7.6;
    cam.target.set(-0.55, 1.18, -1.2);
  } else {
    cam.theta = 0.20; cam.phi = 0.60; cam.radius = 22.0;
    cam.target.set(-0.6, 0.95, 0.5);
  }
  applyCamera();
}

function getCamera() {
  return { theta: cam.theta, phi: cam.phi, radius: cam.radius, locked: cam.locked };
}

let syncLast = null;
function sync(state) {
  if (!scene) return;
  syncLast = state;
  const spots = state.spots || [];
  spots.forEach((sp) => {
    const layout = SPOT_LAYOUT[sp.id];
    if (!layout) return;
    let entry = spotObjects[sp.id];
    if (!entry) {
      entry = { group: new THREE.Group(), lvl: -1, staffCount: -1, marker: null, device: null, people: [] };
      entry.group.position.set(layout.x, layout.y, layout.z);
      scene.add(entry.group);
      spotObjects[sp.id] = entry;
      hitList.push(entry.group);
      entry.group.userData.spotId = sp.id;
    }
    const wantLvl = sp.isStaff ? 0 : (sp.lvl || 0);
    if (entry.lvl !== wantLvl) {
      if (entry.device) { entry.group.remove(entry.device); entry.device = null; }
      if (entry.marker) { entry.group.remove(entry.marker); entry.marker = null; }
      if (wantLvl > 0) {
        entry.device = buildDevice(sp.id, wantLvl);
        entry.group.add(entry.device);
        entry.device.scale.set(0.01, 0.01, 0.01);
        entry.spawnAt = performance.now();
        if (sp.id === 'pots' || sp.id === 'kettle' || sp.id === 'lentil' || sp.id === 'grill') {
          const p = new THREE.Vector3(layout.x, layout.y + 0.55, layout.z);
          steamFor(p);
        }
      } else if (!sp.isStaff) {
        entry.marker = buildMarker();
        entry.group.add(entry.marker);
      }
      entry.lvl = wantLvl;
    }
    if (sp.isStaff) {
      const want = sp.staffCount || 0;
      if (entry.staffCount !== want) {
        entry.people.forEach((p) => entry.group.remove(p));
        entry.people = [];
        const tints = [0x2F8467, 0x3C86A8, 0xA63A1B];
        for (let i = 0; i < want; i++) {
          let person;
          if (charTemplate) {
            person = makeCharacter(tints[i % tints.length], { height: 1.78 });
            person.userData.spotLocal = true;
            person.userData.phase = i * 1.3;
          } else {
            person = makePerson({ hat: i === 2 ? 'chef' : 'cap', hatColor: COL.green, apron: tints[i % tints.length] });
            person.scale.setScalar(0.92);
          }
          person.position.set(0, 0, (i - (want - 1) / 2) * 0.85);
          person.rotation.y = -0.35;
          entry.group.add(person);
          entry.people.push(person);
        }
        if (!want && !entry.marker) { entry.marker = buildMarker(); entry.group.add(entry.marker); }
        if (want && entry.marker) { entry.group.remove(entry.marker); entry.marker = null; }
        entry.staffCount = want;
      }
    }
  });
}

const SEAT_POS = [
  { x: -2.2, z: -0.5 }, { x: -1.1, z: -0.5 }, { x: 0.0, z: -0.5 }, { x: 1.1, z: -0.5 }, { x: 2.2, z: -0.5 }
];
const QUEUE_POS = [
  { x: -2.4, z: 1.35 }, { x: -1.6, z: 1.35 }, { x: -0.8, z: 1.35 }, { x: 0.0, z: 1.35 }, { x: 0.8, z: 1.35 }, { x: 1.6, z: 1.35 }, { x: 2.4, z: 1.35 },
  { x: -2.4, z: 2.15 }, { x: -1.6, z: 2.15 }, { x: -0.8, z: 2.15 }, { x: 0.0, z: 2.15 }, { x: 0.8, z: 2.15 }, { x: 1.6, z: 2.15 }, { x: 2.4, z: 2.15 },
  { x: -2.4, z: 2.95 }, { x: -1.6, z: 2.95 }, { x: -0.8, z: 2.95 }, { x: 0.0, z: 2.95 }, { x: 0.8, z: 2.95 }, { x: 1.6, z: 2.95 }, { x: 2.4, z: 2.95 },
  { x: -2.4, z: 3.75 }, { x: -1.6, z: 3.75 }, { x: -0.8, z: 3.75 }, { x: 0.0, z: 3.75 }, { x: 0.8, z: 3.75 }, { x: 1.6, z: 3.75 }, { x: 2.4, z: 3.75 }
];
const DAY_TINTS = [0xE2A76F, 0xC98B5E, 0xF0C79B, 0xB9784A, 0xD9A06B, 0xE8B98A];

function startExit(c, mood) {
  if (!c || c.userData.leaving) return;
  c.userData.leaving = performance.now();
  c.userData.mood = mood || 'happy';
  c.userData.seated = false;
  c.userData.actorIndex = -1;
  c.userData.tx = -3.5 - Math.random() * 0.4;
  c.userData.tz = 3.4 + Math.random() * 0.4;
  c.userData.gone = 0;
}

function customerLeft(idx, mood) {
  const c = dayActors[idx];
  if (!c || !c.visible) return;
  startExit(c, mood || 'happy');
}

function sadVisitor() {
  let c = dayActors.find((a) => !a.visible && !a.userData.leaving);
  if (!c) {
    c = makeCharacter(DAY_TINTS[dayActors.length % DAY_TINTS.length], { height: 1.74 });
    scene.add(c);
    dayActors.push(c);
  }
  c.visible = true;
  c.position.set(-2.4, 0, 2.7);
  c.rotation.set(0.16, Math.PI, 0);
  c.userData.actorIndex = -1;
  c.userData.seated = false;
  c.userData.moving = true;
  c.userData.leaving = performance.now();
  c.userData.mood = 'sad';
  c.userData.gone = 0;
  c.userData.tx = -3.7;
  c.userData.tz = 3.6;
}

function setDay(day) {
  if (!scene) return;
  const wasDay = dayMode;
  if (!!day !== wasDay) {
    if (day) {
      camSaved = { theta: cam.theta, phi: cam.phi, radius: cam.radius, target: cam.target.clone() };
      cam.theta = 0.20; cam.phi = 0.60; cam.radius = 22.0;
      cam.target.set(-0.6, 0.95, 0.5);
    } else if (camSaved) {
      cam.theta = camSaved.theta; cam.phi = camSaved.phi; cam.radius = camSaved.radius; cam.target.copy(camSaved.target);
    }
    applyCamera();
  }
  const act = day ? (day.active || []) : [];
  const q = day ? (day.queue || []) : [];
  dayMode = !!day;
  if (spotObjects.staff && spotObjects.staff.group) spotObjects.staff.group.visible = !day;
  const want = [];
  act.forEach((c, i) => want.push({ seated: true, pos: SEAT_POS[i % SEAT_POS.length] }));
  q.forEach((c, i) => want.push({ seated: false, pos: QUEUE_POS[i % QUEUE_POS.length] }));
  const pool = dayActors.filter((c) => !c.userData.leaving);
  while (pool.length < want.length) {
    const i = dayActors.length;
    const nc = makeCharacter(DAY_TINTS[i % DAY_TINTS.length], { height: 1.74 });
    nc.visible = false;
    nc.userData.tx = -3.2; nc.userData.tz = 2.8;
    nc.position.set(-3.2 + (i % 3) * 0.35, 0, 2.8);
    scene.add(nc);
    dayActors.push(nc);
    pool.push(nc);
  }
  pool.forEach((c, i) => {
    const w = want[i];
    if (!w) {
      if (c.visible && !c.userData.leaving) { startExit(c, 'happy'); }
      return;
    }
    c.userData.actorIndex = i;
    c.visible = true;
    c.rotation.x = 0;
    c.userData.tx = w.pos.x;
    c.userData.tz = w.pos.z;
    c.userData.seated = w.seated;
  });
  if (!day) {
    dayActors.forEach((c) => {
      c.visible = false;
      c.userData.leaving = 0;
      c.userData.gone = 0;
      c.userData.mood = '';
      c.rotation.x = 0;
      c.position.set(-2.6, 0, 3.2);
    });
  }
}

function updateDayActors(dt) {
  const now = performance.now();
  dayActors.forEach((c) => {
    if (!c.visible) return;
    if (c.userData.leaving) {
      const ex = c.userData.tx - c.position.x;
      const ez = c.userData.tz - c.position.z;
      const ed = Math.hypot(ex, ez);
      const sad = c.userData.mood === 'sad';
      if (ed > 0.07) {
        const sp = Math.min((sad ? 1.5 : 2.7) * dt, ed);
        c.position.x += (ex / ed) * sp;
        c.position.z += (ez / ed) * sp;
        c.rotation.y = Math.atan2(ex, ez);
        c.userData.moving = true;
        c.userData.gone = 0;
      } else {
        c.userData.moving = false;
        if (!c.userData.gone) c.userData.gone = now;
      }
      c.rotation.x = sad ? 0.17 : 0;
      c.position.y = sad ? 0 : Math.abs(Math.sin(now / 170)) * 0.085;
      if (c.userData.gone && now - c.userData.gone > 320) {
        c.visible = false;
        c.userData.leaving = 0;
        c.userData.gone = 0;
        c.userData.mood = '';
        c.rotation.x = 0;
        c.position.set(-3.2, 0, 2.8);
      }
      return;
    }
    const dx = c.userData.tx - c.position.x;
    const dz = c.userData.tz - c.position.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.05) {
      const sp = Math.min(2.4 * dt, d);
      c.position.x += (dx / d) * sp;
      c.position.z += (dz / d) * sp;
      c.rotation.y = Math.atan2(dx, dz);
      c.userData.moving = true;
    } else {
      c.userData.moving = false;
      c.rotation.y = Math.PI;
      c.position.y = 0;
    }
  });
  if (dayMode && chef) {
    chefWalk += dt;
    const t = (Math.sin(chefWalk * 0.55) + 1) / 2;
    const x = -1.6 + t * 3.0;
    chef.position.x += (x - chef.position.x) * Math.min(1, dt * 2.2);
    chef.position.z += (-2.0 - chef.position.z) * Math.min(1, dt * 2.2);
    chef.rotation.y = 0.15;
    const busy = dayActors.some((c) => c.visible && c.userData.seated && !c.userData.leaving);
    chef.userData.moving = Math.abs(x - chef.position.x) > 0.12;
    chef.userData.cook = busy;
    chef.position.y = busy ? Math.abs(Math.sin(chefWalk * 5.5)) * 0.035 : 0;
    if (prep) {
      prep.t += dt;
      const cyc = 3.0;
      const ph = (prep.t % cyc) / cyc;
      const slide = Math.sin(ph * Math.PI * 2);
      prep.plate.position.x = slide * 0.40;
      prep.plate.position.z = 0.06 + Math.cos(ph * Math.PI * 2) * 0.05;
      prep.plate.rotation.y = ph * 1.2;
      prep.bits.forEach((b, i) => {
        const q2 = (ph + i * 0.16) % 1;
        const hop = Math.sin(q2 * Math.PI);
        b.position.set(prep.plate.position.x + (i - 1) * 0.15, 0.12 + hop * 0.22, prep.plate.position.z + 0.03);
        b.rotation.y = q2 * 6;
        b.visible = busy || true;
      });
      prep.steam.forEach((st, i) => {
        const q3 = (ph * 1.3 + i * 0.33) % 1;
        st.position.set((i - 1) * 0.15, 0.16 + q3 * 0.75, 0.04);
        st.material.opacity = 0.30 * (1 - q3);
      });
    }
  }
}

function animate() {
  raf = requestAnimationFrame(animate);
  if (!renderer || !active) return;
  const dt = Math.min(0.12, clock.getDelta());
  const t = clock.elapsedTime;
  frameCount++;
  if (frameCount % 15 === 0 && canvasEl) {
    const cw = canvasEl.clientWidth, ch = canvasEl.clientHeight;
    if (cw > 4 && ch > 4 && (cw !== lastW || ch !== lastH)) resize();
  }
  updateCustomers(dt);
  updateDayActors(dt);
  const swing = (o, moving, ph, amp) => {
    const a = moving ? Math.sin(t * 7 + ph) * amp : 0;
    if (o.userData.armL) o.userData.armL.rotation.x = a;
    if (o.userData.armR) o.userData.armR.rotation.x = -a;
    if (o.userData.legs) o.userData.legs.rotation.x = moving ? Math.sin(t * 7 + ph) * 0.12 : 0;
  };
  customers.forEach((c) => swing(c, c.userData.moving, c.userData.phase || 0, 0.55));
  Object.keys(spotObjects).forEach((k) => {
    (spotObjects[k].people || []).forEach((pp) => swing(pp, false, pp.userData.phase || 0, 0.15));
  });
  if (chef) swing(chef, dayMode, 0, dayMode ? 0.42 : 0.12);
  Object.keys(spotObjects).forEach((k) => {
    const e = spotObjects[k];
    if (e.marker) {
      e.marker.rotation.y = t * 1.1;
      e.marker.position.y = Math.sin(t * 2) * 0.03;
      if (e.marker.userData.plus) {
        const b = 0.26 + Math.sin(t * 2.4) * 0.03;
        e.marker.userData.plus[0].position.y = b;
        e.marker.userData.plus[1].position.y = b;
        e.marker.userData.plus.forEach((m) => { m.rotation.y = -t * 1.1; });
      }
    }
    if (e.device && e.spawnAt) {
      const p = Math.min(1, (performance.now() - e.spawnAt) / 420);
      const s = 0.01 + (p * (1 + (e.lvl - 1) * 0.12));
      const bounce = 1 + Math.sin(p * Math.PI) * 0.18;
      e.device.scale.set(s * bounce, s * bounce, s * bounce);
      if (p >= 1) { e.device.scale.setScalar(1 + (e.lvl - 1) * 0.12); e.spawnAt = 0; }
    }
    (e.people || []).forEach((p) => {
      if (p.userData.spotLocal) {
        p.rotation.y = -0.35 + Math.sin(t * 0.8 + p.userData.phase) * 0.22;
      } else {
        p.position.y = Math.abs(Math.sin(t * 2 + p.userData.walkPhase)) * 0.03;
        p.rotation.y = -0.35 + Math.sin(t * 0.9 + p.userData.walkPhase) * 0.25;
      }
    });
  });
  steamPuffs.forEach((p, i) => {
    p.position.y = p.userData.base.y + ((t * 0.35 + p.userData.phase) % 1) * 0.5;
    p.material.opacity = 0.3 * (1 - ((t * 0.35 + p.userData.phase) % 1));
    p.position.x = p.userData.base.x + Math.sin(t + i) * 0.05;
  });
  renderer.render(scene, camera);
}

let lastW = 0, lastH = 0;

function resize() {
  if (!renderer || !canvasEl) return;
  const w = canvasEl.clientWidth || 0, h = canvasEl.clientHeight || 0;
  if (w < 4 || h < 4) return;
  lastW = w; lastH = h;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function setGfx(isHigh) {
  high = isHigh;
  if (!renderer) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isHigh ? 1.75 : 1));
  renderer.shadowMap.enabled = isHigh;
  scene.traverse((o) => { if (o.isLight && o.isPointLight) o.castShadow = isHigh; });
  resize();
}

function setActive(v) { active = v; if (v && renderer && !raf) animate(); }
function setTapHandler(fn) { onTap = fn; }
function setServeHandler(fn) { onServe = fn; }

function debugProject(id) {
  const e = spotObjects[id];
  if (!e || !canvasEl) return null;
  const v = new THREE.Vector3(e.group.position.x, e.group.position.y + 0.3, e.group.position.z);
  v.project(camera);
  const r = canvasEl.getBoundingClientRect();
  return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height };
}

function dayAnchors() {
  return dayActors.filter((c) => c.visible && !c.userData.leaving)
    .map((c) => ({ i: c.userData.actorIndex, x: c.position.x, y: 1.95, z: c.position.z, seated: !!c.userData.seated }));
}

function project(x, y, z) {
  if (!canvasEl || !camera) return null;
  const v = new THREE.Vector3(x, y, z).project(camera);
  const r = canvasEl.getBoundingClientRect();
  return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height, visible: v.z < 1 };
}

function debugInfo() {
  return {
    rawH: charTemplate ? charTemplate.rawH : null,
    active: !!active, loop: !!raf, dayMode: !!dayMode, dayActors: dayActors.filter((c)=>c.visible).length, timer: +customerTimer.toFixed(2), nCust: customers.length, tick: frameCount,
    prim: !!(charTemplate && charTemplate.prim),
    customers: customers.map((c) => { const b = new THREE.Box3().setFromObject(c); return { x: +c.position.x.toFixed(2), z: +c.position.z.toFixed(2), h: +(b.max.y - b.min.y).toFixed(2) }; }),
    staff: Object.keys(spotObjects).filter((id) => spotObjects[id].people && spotObjects[id].people.length).map((id) => { const e = spotObjects[id]; const b = new THREE.Box3().setFromObject(e.people[0]); return { id: id, n: e.people.length, h: +(b.max.y - b.min.y).toFixed(2) }; }),
    cam: getCamera()
  };
}
window.Scene3D = { init, sync, setGfx, setActive, setTapHandler, debugProject, setCamera, setPreset, setLock, getCamera, debugInfo, spawnNow: () => spawnCustomer(), setDay, resize, dayAnchors, project, setServeHandler, prepCloseup, customerLeft, sadVisitor, prepInfo: () => (prep ? { t: +prep.t.toFixed(2), plateX: +prep.plate.position.x.toFixed(2) } : null) };
window.dispatchEvent(new Event('scene3d-ready'));
