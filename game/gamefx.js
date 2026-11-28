// Постобработка в игре, как в прологе: мягкое свечение ламп (bloom) и затемнение по краям кадра.
// Включается после загрузки модулей three r128; если что-то не загрузилось — игра рисует как раньше.
// Если в главном меню (Android) выключено «Свечение», постобработки нет.
(function () {
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/';
  const FILES = ['shaders/CopyShader.js', 'shaders/LuminosityHighPassShader.js', 'postprocessing/EffectComposer.js',
    'postprocessing/RenderPass.js', 'postprocessing/ShaderPass.js', 'postprocessing/UnrealBloomPass.js'];
  const FX = { ready: false, composer: null, bloom: null };
  window.GameFX = FX;
  if (window.GFX && GFX.bloom === false) return;

  const load = u => new Promise((res, rej) => { const s = document.createElement('script'); s.src = CDN + u; s.onload = res; s.onerror = rej; document.head.appendChild(s); });

  // финальный проход: перевод в sRGB (композер работает в линейном цвете), сглаживание краёв (FXAA),
  // лёгкий контраст и виньетка. Сглаживание холста при постобработке не работает (кадр рисуется
  // во внутренний буфер без MSAA), поэтому края сглаживаем здесь — это дешевле MSAA.
  const Final = {
    uniforms: { tDiffuse: { value: null }, vig: { value: .42 }, contrast: { value: 1.06 }, px: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, aa: { value: 1 },
      // цветокоррекция под локацию (atmo.js): тени/света с оттенком, насыщенность, плёночное зерно
      lift: { value: new THREE.Vector3(1, 1, 1) }, gain: { value: new THREE.Vector3(1, 1, 1) }, sat: { value: 1 }, grain: { value: 0 }, time: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform sampler2D tDiffuse; uniform float vig; uniform float contrast; uniform vec2 px; uniform float aa; uniform vec3 lift; uniform vec3 gain; uniform float sat; uniform float grain; uniform float time; varying vec2 vUv;',
      'vec3 toSRGB(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }',
      'vec3 S(vec2 u){ return toSRGB(max(texture2D(tDiffuse, u).rgb, 0.0)); }',
      'float L(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }',
      'vec3 fxaa(vec2 u){',
      '  vec3 m = S(u); if (aa < 0.5) return m;',
      '  float nw = L(S(u + vec2(-1.0, -1.0) * px)), ne = L(S(u + vec2(1.0, -1.0) * px)), sw = L(S(u + vec2(-1.0, 1.0) * px)), se = L(S(u + vec2(1.0, 1.0) * px)), lm = L(m);',
      '  float lo = min(lm, min(min(nw, ne), min(sw, se))), hi = max(lm, max(max(nw, ne), max(sw, se)));',
      '  if (hi - lo < max(0.0312, hi * 0.125)) return m;',
      '  vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));',
      '  float r = 1.0 / (min(abs(d.x), abs(d.y)) + max((nw + ne + sw + se) * 0.03125, 1.0 / 128.0));',
      '  d = clamp(d * r, vec2(-8.0), vec2(8.0)) * px;',
      '  vec3 a = 0.5 * (S(u + d * (1.0 / 3.0 - 0.5)) + S(u + d * (2.0 / 3.0 - 0.5)));',
      '  vec3 b = a * 0.5 + 0.25 * (S(u - d * 0.5) + S(u + d * 0.5));',
      '  float lb = L(b); return (lb < lo || lb > hi) ? a : b;',
      '}',
      'void main(){',
      '  vec3 c = fxaa(vUv);',
      '  float l = L(c); c = max(mix(vec3(l), c, sat), 0.0);',
      '  c *= mix(lift, gain, smoothstep(0.05, 0.8, l));',
      '  c = (c - 0.5) * contrast + 0.5;',
      '  vec2 g = floor(vUv / px); c += (fract(sin(dot(g + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * grain;',
      '  float d = length((vUv - 0.5) * vec2(1.15, 1.0));',
      '  c *= mix(1.0, smoothstep(0.95, 0.32, d), vig);',
      '  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);',
      '}'].join('\n')
  };


  // Мягкие контактные тени (SSAO по одной глубине): углы комнат, стыки мебели с полом, ноги людей, складки — темнее.
  // Глубина берётся из того же кадра (DepthTexture у буферов композера), нормали восстанавливаются по соседям.
  // Считается в половине разрешения, затем размывается с учётом глубины и умножается на кадр. На телефоне и «Низком» — нет.
  function makeAO(c) {
    const W2 = () => Math.max(2, Math.floor(c._width * c._pixelRatio / 2)), H2 = () => Math.max(2, Math.floor(c._height * c._pixelRatio / 2));
    for (const rt of [c.renderTarget1, c.renderTarget2]) { rt.depthTexture = new THREE.DepthTexture(); rt.depthTexture.type = THREE.UnsignedIntType; rt.depthBuffer = true; }
    const aoRT = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false });
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
    const sc = new THREE.Scene(); sc.add(quad);
    const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const common = 'uniform sampler2D tDepth; uniform mat4 projInv; uniform mat4 proj;\n' +
      'vec3 vpos(vec2 u){ float d = texture2D(tDepth, u).x; vec4 v = projInv * vec4(u * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }\n';
    const aoMat = new THREE.ShaderMaterial({
      uniforms: { tDepth: { value: null }, projInv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, radius: { value: .4 }, strength: { value: 1.35 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: common + [
        'uniform vec2 px; uniform float radius; uniform float strength; varying vec2 vUv;',
        'float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
        'void main(){',
        '  float d0 = texture2D(tDepth, vUv).x; if (d0 >= 0.9999) { gl_FragColor = vec4(1.0); return; }',
        '  vec3 p = vpos(vUv);',
        '  vec3 pl = vpos(vUv - vec2(px.x, 0.0)), pr = vpos(vUv + vec2(px.x, 0.0)), pd = vpos(vUv - vec2(0.0, px.y)), pu = vpos(vUv + vec2(0.0, px.y));',
        '  vec3 dx = abs(pr.z - p.z) < abs(p.z - pl.z) ? pr - p : p - pl;',
        '  vec3 dy = abs(pu.z - p.z) < abs(p.z - pd.z) ? pu - p : p - pd;',
        '  vec3 n = normalize(cross(dx, dy));',
        '  float a0 = h(floor(gl_FragCoord.xy)) * 6.2832;',
        '  vec3 rv = vec3(cos(a0), sin(a0), 0.0);',
        '  vec3 t = normalize(rv - n * dot(rv, n)); vec3 b = cross(n, t);',
        '  float occ = 0.0; float r = radius * clamp(-p.z / 6.0, 0.35, 1.0);',
        '  for (int i = 0; i < 12; i++) {',
        '    float fi = float(i);',
        '    float ang = fi * 2.39996; float rad = (fi + 0.5) / 12.0; rad = mix(0.12, 1.0, rad * rad);',
        '    float z = sqrt(max(0.0, 1.0 - rad * rad * 0.7));',
        '    vec3 k = (t * cos(ang) * rad + b * sin(ang) * rad + n * z * 0.9) * r;',
        '    vec3 s = p + k;',
        '    vec4 q = proj * vec4(s, 1.0); vec2 uq = q.xy / q.w * 0.5 + 0.5;',
        '    if (uq.x < 0.0 || uq.y < 0.0 || uq.x > 1.0 || uq.y > 1.0) continue;',
        '    float sz = vpos(uq).z;',
        '    float rc = 1.0 - smoothstep(r * 0.6, r * 1.6, abs(p.z - sz));',
        '    occ += (sz >= s.z + 0.02 ? 1.0 : 0.0) * rc;',
        '  }',
        '  float ao = 1.0 - occ / 12.0 * strength;',
        '  gl_FragColor = vec4(vec3(clamp(ao, 0.0, 1.0)), 1.0);',
        '}'].join('\n')
    });
    const cmpMat = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, tAO: { value: null }, tDepth: { value: null }, projInv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, apx: { value: new THREE.Vector2() }, amount: { value: 1 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: common + [
        'uniform sampler2D tDiffuse; uniform sampler2D tAO; uniform vec2 apx; uniform float amount; varying vec2 vUv;',
        'void main(){',
        '  vec4 col = texture2D(tDiffuse, vUv);',
        '  float z0 = vpos(vUv).z; float sum = 0.0, wsum = 0.0;',
        '  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {',
        '    vec2 o = vec2(float(x), float(y)) * apx * 1.5; float zz = vpos(vUv + o).z;',
        '    float w = exp(-abs(zz - z0) * 6.0) * (1.0 - 0.15 * float(x * x + y * y));',
        '    sum += texture2D(tAO, vUv + o).r * w; wsum += w;',
        '  }',
        '  float ao = sum / max(wsum, 1e-4);',
        '  // яркие места (лампы, окна, огонь) не темним — тень в свете пропадает',
        '  float lum = dot(col.rgb, vec3(0.3, 0.59, 0.11));',
        '  ao = mix(ao, 1.0, smoothstep(0.6, 1.4, lum));',
        '  gl_FragColor = vec4(col.rgb * mix(1.0, ao, amount), col.a);',
        '}'].join('\n')
    });
    const pass = { enabled: true, needsSwap: true, clear: false, renderToScreen: false,
      setSize() { aoRT.setSize(W2(), H2()); },
      render(r, writeBuffer, readBuffer) {
        if (aoRT.width !== W2()) aoRT.setSize(W2(), H2());
        const cm = window.camera || camera; cm.updateProjectionMatrix && 0;
        const pi = cm.projectionMatrixInverse, pm = cm.projectionMatrix;
        aoMat.uniforms.tDepth.value = readBuffer.depthTexture; aoMat.uniforms.projInv.value.copy(pi); aoMat.uniforms.proj.value.copy(pm);
        aoMat.uniforms.px.value.set(1 / readBuffer.width, 1 / readBuffer.height);
        quad.material = aoMat; r.setRenderTarget(aoRT); r.render(sc, cam);
        cmpMat.uniforms.tDiffuse.value = readBuffer.texture; cmpMat.uniforms.tAO.value = aoRT.texture; cmpMat.uniforms.tDepth.value = readBuffer.depthTexture;
        cmpMat.uniforms.projInv.value.copy(pi); cmpMat.uniforms.apx.value.set(1 / aoRT.width, 1 / aoRT.height);
        quad.material = cmpMat; r.setRenderTarget(this.renderToScreen ? null : writeBuffer); r.render(sc, cam);
      } };
    FX.ao = pass; FX.aoMat = aoMat; FX.aoCmp = cmpMat;
    return pass;
  }

  async function init() {
    try {
      for (const f of FILES) await load(f);
      if (typeof renderer === 'undefined' || !THREE.EffectComposer) return;
      const size = renderer.getSize(new THREE.Vector2());
      const c = new THREE.EffectComposer(renderer);
      c.addPass(new THREE.RenderPass(scene, camera));
      const aoOn = !(window.GFX && (GFX.phone || GFX.q === 'low' || GFX.ao === false)) && !/[?&]noao/.test(location.search);
      if (aoOn) { try { c.addPass(makeAO(c)); } catch (e) { console.warn('SSAO', e); } }
      const b = new THREE.UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), .55, .45, .82);
      // свечение размытое — считаем его в четверть разрешения вместо половины: в 4 раза меньше работы, разницы не видно
      const bs = b.setSize.bind(b); b.setSize = (w, h) => bs(Math.max(2, w / 2), Math.max(2, h / 2));
      c.addPass(b);
      const fin = new THREE.ShaderPass(Final); c.addPass(fin);
      fin.uniforms.aa.value = window.GFX && GFX.aa === false ? 0 : 1;
      FX.composer = c; FX.bloom = b; FX.final = fin;
      const ds = new THREE.Vector2();
      FX.render = () => { renderer.getDrawingBufferSize(ds); fin.uniforms.px.value.set(1 / ds.x, 1 / ds.y); fin.uniforms.time.value = (performance.now() / 1000) % 100; if (FX.onFrame) FX.onFrame(fin.uniforms); c.render(); };
      // размер и чёткость композера меняет resize() игры (index.html) — он же подстраивает чёткость по скорости
      c.setPixelRatio(renderer.getPixelRatio()); c.setSize(innerWidth, innerHeight);
      FX.ready = true;
    } catch (e) { console.warn('Постобработка не загрузилась, рисуем без неё', e); }
  }
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
