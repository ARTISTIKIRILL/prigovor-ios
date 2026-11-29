// Настоящие 3D-предметы обстановки (Poly Haven, CC0: столы, стулья, кровати, бочки, шкафы, подсвечники…) вместо мебели из коробок.
// KIT.put(G, имя, x, y, z, поворотY, { w, h, d } | { s }) — ставит модель props/<имя>.glb: сразу пустая группа на месте,
// модель догружается. Все экземпляры одной модели в одной локации рисуются одним InstancedMesh (один вызов отрисовки на модель).
// w/h/d — нужные габариты (м): модель масштабируется под них (пропорции держатся в пределах ±30%), s — просто масштаб.
// KIT.row(G, имя, x0, x1, y, z, ry, opt) — ряд одинаковых моделей вдоль X (длинные столы и скамьи из нескольких).
// Отключить: ?nokit или GFX.kit = false — тогда ставится простая коробка того же размера.
(function () {
  const MAN = {"ArmChair_01":[[0.848,1.065,0.766],[-0.424,-0.0,-0.417]],"Barrel_01":[[0.563,0.88,0.563],[-0.282,-0.007,-0.282]],"Chandelier_01":[[0.746,0.798,0.816],[-0.373,-0.798,-0.402]],"ClassicNightstand_01":[[0.568,0.7,0.424],[-0.284,-0.0,-0.212]],"GothicBed_01":[[1.494,1.534,2.04],[-0.711,-0.0,-1.053]],"GothicCabinet_01":[[1.719,2.361,1.129],[-0.86,-0.0,-0.457]],"GothicCommode_01":[[1.201,1.212,0.581],[-0.602,-0.0,-0.289]],"Lantern_01":[[0.122,0.294,0.097],[-0.061,0.0,-0.049]],"Sofa_01":[[1.571,0.797,0.658],[-0.778,-0.001,-0.361]],"WoodenChair_01":[[0.688,2.274,0.658],[-0.344,-0.001,-0.367]],"WoodenTable_01":[[1.8,0.549,0.657],[-0.9,-0.0,-0.329]],"WoodenTable_03":[[1.327,0.83,0.575],[-0.659,-0.0,-0.281]],"barrel_stove":[[0.593,0.856,0.593],[-0.296,0.0,-0.296]],"binoculars":[[0.167,0.077,0.288],[-0.076,-0.008,-0.229]],"book_encyclopedia_set_01":[[0.551,0.237,0.163],[-0.019,-0.0,-0.062]],"brass_candleholders":[[1.053,0.835,0.365],[-0.449,-0.0,-0.182]],"brass_goblets":[[0.453,0.273,0.298],[-0.22,0.005,-0.103]],"cannon_01":[[1.233,0.776,2.299],[-0.764,0.0,-0.681]],"chess_set":[[0.553,0.112,0.553],[-0.277,0.0,-0.277]],"dining_chair_02":[[0.434,0.973,0.576],[-0.217,0.001,-0.331]],"drawer_cabinet":[[1.141,1.881,0.488],[-0.571,0.0,-0.248]],"fancy_picture_frame_01":[[0.603,0.464,0.02],[-0.302,-0.232,0.002]],"folding_wooden_stool":[[0.528,0.442,0.547],[-0.263,0.0,-0.272]],"gallinera_chair":[[0.581,1.034,0.604],[-0.291,-0.0,-0.266]],"gothic_coffee_table":[[1.443,0.559,1.443],[-0.721,0.0,-0.721]],"hanging_picture_frame_01":[[0.594,0.841,0.016],[-0.297,-0.42,0.0]],"jug_01":[[0.275,0.211,0.168],[-0.152,0.0,-0.084]],"kite_shield":[[0.543,1.394,0.135],[-0.272,-0.747,-0.052]],"lantern_chandelier_01":[[0.579,0.878,0.575],[-0.285,-0.865,-0.287]],"mantel_clock_01":[[0.342,0.16,0.126],[-0.171,0.0,-0.063]],"metal_office_desk":[[2.0,0.788,0.947],[-1.0,0.0,-0.469]],"metal_stool_01":[[0.352,0.883,0.355],[-0.176,0.0,-0.177]],"old_bed_frame":[[0.905,1.201,2.002],[-0.448,0.0,-0.998]],"old_gas_mask":[[0.211,1.126,0.309],[-0.105,-1.005,-0.122]],"old_military_crate":[[1.815,0.301,0.979],[-0.913,-0.0,-0.67]],"ornate_mirror_01":[[0.486,0.744,0.026],[-0.243,-0.411,0.0]],"painted_wooden_bench":[[1.165,0.889,0.497],[-0.576,-0.0,-0.254]],"painted_wooden_cabinet":[[1.195,1.182,0.617],[-0.595,-0.0,-0.282]],"painted_wooden_chair_01":[[0.432,0.956,0.54],[-0.217,-0.001,-0.301]],"painted_wooden_shelves":[[0.511,1.125,0.367],[-0.256,-0.001,-0.0]],"painted_wooden_table":[[2.406,0.959,1.137],[-1.203,-0.0,-0.571]],"round_wooden_table_01":[[1.399,1.005,1.399],[-0.7,-0.001,-0.7]],"small_wooden_table_01":[[0.916,0.533,0.44],[-0.458,-0.0,-0.22]],"spinning_wheel_01":[[0.489,0.966,1.025],[-0.22,0.0,-0.475]],"standing_picture_frame_01":[[0.1,0.25,0.201],[-0.062,-0.0,-0.1]],"steel_frame_shelves_01":[[10.974,21.405,5.021],[-5.487,-0.011,-2.511]],"tea_set_01":[[0.918,0.165,0.484],[-0.441,-0.001,-0.284]],"treasure_chest":[[0.959,0.619,0.523],[-0.48,-0.002,-0.261]],"vintage_cabinet_01":[[2.022,2.235,0.67],[-1.011,-0.001,-0.278]],"vintage_day_bed":[[1.973,1.127,0.855],[-0.986,-0.0,-0.469]],"vintage_grandfather_clock_01":[[0.626,2.191,0.427],[-0.313,-0.0,-0.188]],"vintage_microscope":[[0.107,0.4,0.182],[-0.055,-0.0,-0.084]],"vintage_oil_lamp":[[0.22,0.802,0.22],[-0.11,-0.0,-0.11]],"vintage_suitcase":[[1.608,0.568,0.239],[-0.803,-0.0,-0.129]],"vintage_wooden_drawer_01":[[1.715,1.091,1.007],[-0.858,-0.001,-0.44]],"wicker_basket_01":[[0.383,0.117,0.295],[-0.192,-0.001,-0.148]],"wine_barrel_01":[[0.742,0.871,0.756],[-0.371,0.001,-0.371]],"wine_bottles_01":[[0.676,0.331,0.081],[-0.036,-0.0,-0.04]],"wooden_barrels_01":[[4.44,0.957,3.345],[-2.332,-0.04,-1.933]],"wooden_bookshelf_worn":[[1.374,2.063,0.581],[-0.687,-0.0,-0.291]],"wooden_bowl_01":[[0.313,0.094,0.309],[-0.157,0.001,-0.154]],"wooden_bucket_01":[[0.367,0.55,0.342],[-0.184,0.0,-0.17]],"wooden_candlestick":[[0.097,0.22,0.099],[-0.049,0.0,-0.049]],"wooden_crate_01":[[0.825,0.35,0.409],[-0.413,-0.008,-0.196]],"wooden_crate_02":[[0.529,0.464,1.166],[-0.265,-0.01,-0.583]],"wooden_display_shelves_01":[[0.372,1.556,1.078],[-0.186,0.0,-0.539]],"wooden_lantern_01":[[0.221,0.53,0.235],[-0.111,-0.011,-0.111]],"wooden_stool_01":[[0.425,0.437,0.442],[-0.213,0.0,-0.221]],"wooden_stool_02":[[0.265,0.182,0.183],[-0.134,0.0,-0.096]],"wooden_table_02":[[1.134,0.8,0.706],[-0.567,-0.0,-0.353]]};
  const OFF = /[?&]nokit/.test(location.search) || (window.GFX && GFX.kit === false);
  // телефон и «Низкое»: облегчённые копии (props/lo: до 2400 треугольников, текстуры 256)
  const LO = (window.GFX && (GFX.phone || GFX.q === 'low')) || /[?&]kitlo/.test(location.search);
  const cache = {}, groups = new Map();
  // файл модели: по сети (игра, APK, iOS); в офлайн-сборке для ПК (file://, fetch не работает) — base64-скрипт props/<имя>.glb.js
  async function getBuf(name) {
    const path = (LO ? 'props/lo/' : 'props/') + name;
    if (location.protocol !== 'file:') { try { const r = await fetch(path + '.glb'); if (r.ok) return await r.arrayBuffer(); } catch (e) { } }
    await new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = path + '.glb.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
    const b = atob((window.__KIT || {})[name] || ''), u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u.buffer;
  }
  // отражения для металла и лака у моделей (латунь, бронза, лак): маленькая «тёплая комната» с двумя светлыми панелями-лампами,
  // свёрнутая PMREM один раз. Только для предметов KIT — стены и люди без изменений. Без неё металл с картой metalness выходил чёрным
  let ENV = null;
  function env() {
    if (window.__NOENV) return undefined; if (ENV !== null || typeof renderer === "undefined") return ENV;
    try {
      const sc = new THREE.Scene(), bm = c => new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide });
      const room = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), bm('#2a2420')); sc.add(room);
      const pan = (c, x, y, z, w, h, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry || 0; sc.add(m); };
      pan('#ffd9a0', 0, 2.8, 0, 3, 3); sc.children[sc.children.length - 1].rotation.x = Math.PI / 2;
      pan('#c8a070', 4.9, 1.2, 0, 3, 2, -Math.PI / 2); pan('#8090a8', -4.9, 1.6, 1, 2, 2, Math.PI / 2);
      const pm = new THREE.PMREMGenerator(renderer); ENV = pm.fromScene(sc, .02).texture; pm.dispose();
    } catch (e) { console.warn('KIT env', e); ENV = undefined; }
    return ENV;
  }
  function load(name) {
    if (cache[name]) return cache[name];
    return (cache[name] = (async () => {
      await Heroes3D._libs();
      const buf = await getBuf(name);
      const g = await new Promise((res, rej) => new THREE.GLTFLoader().parse(buf, '', res, rej));
      g.scene.updateMatrixWorld(true);
      const parts = [];
      g.scene.traverse(o => {
        if (!o.isMesh) return;
        const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld);
        if (geo.attributes.uv && !geo.attributes.uv2) geo.setAttribute('uv2', geo.attributes.uv);
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) { if (m.map) m.map.anisotropy = 4; if (m.aoMap) m.aoMapIntensity = .9; const e = env(); if (e) { m.envMap = e; m.envMapIntensity = .45; } else m.envMapIntensity = 0; if (m.transparent && m.opacity > .95) m.transparent = false; }
        parts.push({ geo, mat: o.material });
      });
      return parts;
    })().catch(e => { console.warn('KIT', name, e); return null; }));
  }
  // матрица экземпляра: позиция, поворот, масштаб под нужные габариты (по манифесту, без ожидания загрузки)
  function scaleFor(name, o) {
    const sz = MAN[name] ? MAN[name][0] : [1, 1, 1];
    if (!o) return [1, 1, 1];
    if (o.s) return Array.isArray(o.s) ? o.s : [o.s, o.s, o.s];
    const want = [o.w, o.h, o.d], r = want.map((v, i) => v ? v / sz[i] : 0), given = r.filter(v => v);
    if (!given.length) return [1, 1, 1];
    const u = Math.pow(given.reduce((a, b) => a * b, 1), 1 / given.length);
    const k = o.free ? 3 : 1.3;
    return r.map(v => v ? Math.min(u * k, Math.max(u / k, v)) : u);
  }
  function put(G, name, x, y, z, ry, o) {
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry || 0;
    const sc = scaleFor(name, o); grp.scale.set(sc[0], sc[1], sc[2]); grp.userData.kit = name;
    if (o && o.rx) grp.rotation.x = o.rx; if (o && o.rz) grp.rotation.z = o.rz;
    // модель стоит на y: низ модели (min.y из манифеста) поднимаем к полу
    const mn = MAN[name] ? MAN[name][1] : [0, 0, 0];
    if (!(o && o.hang)) grp.position.y = y - mn[1] * sc[1];
    if (!(o && (o.hang || o.walk))) SOLID.push({ grp, G, name, o: o || {}, r: null });
    if (OFF || !MAN[name]) {
      const sz = MAN[name] ? MAN[name][0] : [.5, .5, .5];
      const b = new THREE.Mesh(new THREE.BoxGeometry(sz[0], sz[1], sz[2]), new THREE.MeshStandardMaterial({ color: '#6a4a30', roughness: .8 }));
      b.position.y = sz[1] / 2 + mn[1]; grp.add(b); G.add(grp); return grp;
    }
    G.add(grp);
    let rec = groups.get(G); if (!rec) groups.set(G, rec = {});
    (rec[name] = rec[name] || { list: [], meshes: [] }).list.push(grp);
    load(name).then(() => rebuild(G, name));
    return grp;
  }
  const pend = new Set();
  function rebuild(G, name) {
    const key = G.uuid + '|' + name; if (pend.has(key)) return; pend.add(key);
    setTimeout(async () => {
      pend.delete(key);
      const parts = await load(name), r = groups.get(G)[name]; if (!parts) return;
      for (const m of r.meshes) { if (m.parent) m.parent.remove(m); m.dispose && m.dispose(); }
      r.meshes = [];
      const live = r.list.filter(g => g.parent);
      const host = new THREE.Group(); host.name = 'kit:' + name;
      G.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(G.matrixWorld).invert(), mtx = new THREE.Matrix4();
      for (const p of parts) {
        // своя «обёртка» геометрии (те же буферы в видеокарте) со сферой вокруг всех экземпляров — тогда работает отсечение по камере
        const geo = new THREE.BufferGeometry(); for (const k in p.geo.attributes) geo.setAttribute(k, p.geo.attributes[k]); geo.setIndex(p.geo.index);
        if (!p.geo.boundingSphere) p.geo.computeBoundingSphere();
        const im = new THREE.InstancedMesh(geo, p.mat, live.length);
        const bs = p.geo.boundingSphere, box = new THREE.Box3(), c = new THREE.Vector3(), sc = new THREE.Vector3();
        live.forEach((g, i) => { g.updateMatrixWorld(true); mtx.multiplyMatrices(inv, g.matrixWorld); im.setMatrixAt(i, mtx);
          c.copy(bs.center).applyMatrix4(mtx); sc.setFromMatrixScale(mtx); const r = bs.radius * Math.max(sc.x, sc.y, sc.z);
          box.expandByPoint(c.clone().addScalar(r)); box.expandByPoint(c.clone().addScalar(-r)); });
        geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
        im.instanceMatrix.needsUpdate = true; im.matrixAutoUpdate = false;
        host.add(im); r.meshes.push(im);
      }
      G.add(host); r.meshes.push(host);
    }, 0);
  }
  function row(G, name, x0, x1, y, z, ry, o) {
    const sz = MAN[name] ? MAN[name][0] : [1, 1, 1], sc = scaleFor(name, o);
    const len = Math.abs(x1 - x0), one = sz[0] * sc[0], n = Math.max(1, Math.round(len / (one * 1.02)));
    const out = [];
    for (let i = 0; i < n; i++) out.push(put(G, name, x0 + (x1 - x0) * (i + .5) / n, y, z, ry, Object.assign({}, o, { w: len / n * .98, free: false })));
    return out;
  }
  // Мебель — препятствие: игрок не проходит сквозь столы, шкафы, кровати, бочки (раньше на них не было ни одного блокера).
  // Пятно на полу — повёрнутый прямоугольник габаритов модели (+ запас, чтобы камера не влезала внутрь); мелочь, висящее и то,
  // что стоит на столе/полке (низ выше пола уровня), не мешает. { walk: true } в put — не блокировать (ковры, проходные места)
  const SOLID = [], SKIP = /picture|mirror|shield|gas_mask|book|goblet|candle|jug|bowl|tea_set|mantel|microscope|binocular|chess|bottle|basket|lantern|chandelier|stool_02/i;
  const _m = new THREE.Matrix4();
  function rect(s) {
    const sz = MAN[s.name] ? MAN[s.name][0] : [.5, .5, .5], mn = MAN[s.name] ? MAN[s.name][1] : [-.25, 0, -.25];
    s.grp.updateWorldMatrix(true, false); _m.copy(s.grp.matrixWorld);
    const e = _m.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz2 = Math.hypot(e[8], e[9], e[10]);
    const w = sz[0] * sx, h = sz[1] * sy, d = sz[2] * sz2;
    const cl = new THREE.Vector3(mn[0] + sz[0] / 2, mn[1], mn[2] + sz[2] / 2).applyMatrix4(_m);
    const ux = e[0] / sx, uz = e[2] / sx;   // ось x модели в мире (по полу)
    s.r = { x: cl.x, z: cl.z, y: cl.y, ux, uz, hw: w / 2, hd: d / 2, h, ok: !SKIP.test(s.name) && h > .3 && w * d > .05 && Math.abs(e[1] / sx) < .1 && Math.abs(e[9] / sz2) < .1 && Math.abs(e[5] / sy) > .9 };
    return s.r;
  }
  function blocks(x, z, fy, pad) {
    pad = pad === undefined ? .14 : pad;
    for (const s of SOLID) {
      if (!s.G.parent || !s.G.visible || !s.grp.parent) continue;
      const r = s.r || rect(s); if (!r.ok || Math.abs(r.y - (fy || 0)) > .45) continue;
      const dx = x - r.x, dz = z - r.z, a = dx * r.ux + dz * r.uz, b = -dx * r.uz + dz * r.ux;
      if (Math.abs(a) < r.hw + pad && Math.abs(b) < r.hd + pad) return s;
    }
    return null;
  }
  // разом догрузить модели (для prewarm): KIT.preload(['WoodenTable_01', …])
  function preload(list) { return Promise.all(list.map(load)); }
  window.KIT = { put, row, preload, MAN, has: n => !!MAN[n], blocks, SOLID, reset: () => SOLID.forEach(s => s.r = null) };
})();
