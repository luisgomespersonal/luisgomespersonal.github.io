// Barra 3D da abertura e da tela final. Sem isto o quiz funciona igual.
import * as T from "./three.js?v=14";
export async function iniciar(box, marca, n = 0) {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const r = new T.WebGLRenderer({ antialias: !n, alpha: true, powerPreference: n ? "default" : "low-power" }); // nas novas tentativas pede menos do aparelho
  r.setPixelRatio(Math.min(devicePixelRatio, n ? 1.5 : 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  box.querySelector(".luz").after(r.domElement);
  const g0 = { x: 0, y: 0 };
  const s = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 60);
  // estúdio: painéis de luz que aparecem refletidos no metal
  const st = new T.Scene(), pn = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m) };
  st.background = new T.Color(0x050505);
  pn(0xffffff, 9, 0, 6, 3, 7, 1.6); pn(0xffffff, 5, -6, 1, 3, 1.2, 6); pn(0xff8a3a, 7, 6, -1, 2, 1.5, 6); pn(0xffffff, 3, 2, 1, 7, 5, 1);
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(st, .03).texture; pm.dispose();
  const k = new T.DirectionalLight(0xffffff, 2.2); k.position.set(3, 5, 6); s.add(k);
  const g = new T.Group(); s.add(g);
  const mt = (c, m, q) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: q });
  const steel = mt(0xd4d4d8, 1, .2), rub = mt(0x17171a, .15, .5), org = mt(0xff6a08, .1, .38), dark = mt(0x2b2b30, 1, .3);
  const cil = (a, b, m, z) => { const o = new T.Mesh(new T.CylinderGeometry(a, a, b, 48), m); o.rotation.x = Math.PI / 2; o.position.z = z; g.add(o); return o };
  cil(.13, 9, steel, -3.6); cil(.21, 2.6, steel, 0); cil(.34, .16, dark, -1.02);
  // perfil da anilha: furo, cubo de aço, rebaixo e borda
  const anilha = (R, e, m) => {
    const h = e / 2, P = [[.23, -h], [.5, -h], [.5, -h * .8], [.56, -h * .55], [R * .66, -h * .55], [R * .72, -h], [R - .05, -h], [R, -h + .05], [R, h - .05], [R - .05, h], [R * .72, h], [R * .66, h * .55], [.56, h * .55], [.5, h * .8], [.5, h], [.23, h]].map(p => new T.Vector2(...p));
    const o = new T.Group(), a = new T.Mesh(new T.LatheGeometry(P, 96), m); a.rotation.x = Math.PI / 2; o.add(a);
    const c = new T.Mesh(new T.CylinderGeometry(.48, .48, e + .03, 48, 1), steel); c.rotation.x = Math.PI / 2; o.add(c); g.add(o); return o };
  const pl = [[1.75, .3, rub, -.78], [1.75, .3, org, -.45], [1.3, .24, rub, -.15], [1.0, .2, org, .1]].map(([R, e, m, z]) => { const o = anilha(R, e, m); o.z = z; o.R = R; return o });
  const presilha = cil(.36, .2, dark, .34);
  // nome gravado em círculo na borda da anilha
  try { await document.fonts.load('800 100px "Saira Condensed"') } catch {}
  const cv = document.createElement("canvas"); cv.width = cv.height = 1024; const c = cv.getContext("2d");
  c.translate(512, 512); c.fillStyle = "#fff"; c.font = '800 84px "Saira Condensed","Arial Narrow",sans-serif'; c.textAlign = "center"; c.textBaseline = "middle";
  const arco = (t, a0) => { const L = 7, w = [...t].map(x => c.measureText(x).width + L), tot = w.reduce((a, b) => a + b); let a = a0 - tot / 2 / 438; [...t].forEach((x, i) => { a += w[i] / 2 / 438; c.save(); c.rotate(a); c.fillText(x, 0, -438); c.restore(); a += w[i] / 2 / 438 }) };
  arco(marca, 0); arco(marca, Math.PI);
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const face = new T.Mesh(new T.CircleGeometry(1.75, 64), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 })); face.position.z = .154; pl[1].add(face);
  let W = 0, H = 0, t0 = performance.now(), on = true, raf = 0, sai = 0, yaw = 0, vy = 0, px = null, giro = 0, vg = .25, last = t0;
  const eo = x => 1 - Math.pow(1 - x, 4), cl = x => Math.max(0, Math.min(1, x));
  const med = () => { const a = box.clientWidth, b = box.clientHeight; if (a && b && (a != W || b != H)) { W = a; H = b; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix() } };
  function quadro(n) {
    med(); const dt = Math.min(.05, (n - last) / 1000); last = n; const t = calm ? 9 : (n - t0) / 1000;
    pl.forEach((o, i) => { const q = eo(cl((t - .15 - i * .22) / .8)); o.position.z = o.z + (1 - q) * 9; o.rotation.z = giro + (1 - q) * 5 + i * .4 * (i != 1) });
    presilha.position.z = .34 + (1 - eo(cl((t - 1.1) / .7))) * 9;
    vg += (.25 - vg) * dt * 1.5; if (!calm) giro -= vg * dt; if (px === null) { vy *= .94; yaw += vy; yaw *= .985 }
    g.rotation.y = -.62 + yaw + (calm ? 0 : Math.sin(t * .5) * .07); g.rotation.x = .16;
    const d = Math.max(7.6, 6.6 / Math.min(1, cam.aspect) * .98), hh = Math.tan(16 * Math.PI / 180) * d, hw = hh * cam.aspect, z = sai ? cl((n - sai) / 520) : 0, e = z * z * z;
    // anilha e foto do mesmo tamanho, lado a lado (mesma conta do --D no index.html)
    const es = Math.min(hh * .5, hw * (innerWidth < 900 ? .42 : .36)) / 1.75; g.scale.setScalar(es); g0.x = 1.54 * es; g0.y = 0; g.position.set(g0.x, g0.y, 0);
    cam.position.set(g0.x * e, g0.y * e, d * (1 - e) + 1.2 * es * e); cam.lookAt(g0.x * e, g0.y * e, 0); g.rotation.y *= 1 - e; g.rotation.x *= 1 - e;
    r.render(s, cam) }
  const loop = n => { raf = 0; if (!on || document.hidden) return; quadro(n); if (!calm) raf = requestAnimationFrame(loop) };
  const vai = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } };
  document.addEventListener("visibilitychange", vai); new ResizeObserver(vai).observe(box);
  box.addEventListener("pointerdown", e => { px = e.clientX; box.setPointerCapture(e.pointerId); vg = 2.5 });
  box.addEventListener("pointermove", e => { if (px === null) return; vy = (e.clientX - px) * .006; yaw = Math.max(-1.1, Math.min(1.5, yaw + vy)); px = e.clientX; if (calm) vai() });
  for (const x of ["pointerup", "pointercancel"]) box.addEventListener(x, () => px = null);
  // o iPhone às vezes desliga o 3D para poupar memória: avisa a página, que monta de novo
  r.domElement.addEventListener("webglcontextlost", () => { on = false; box.dispatchEvent(new Event("caiu")) });
  vai();
  return { para() { on = false }, mostra() { on = true; sai = 0; yaw = 0; t0 = performance.now(); vg = 6; vai() }, entra() { if (calm) return 0; sai = performance.now(); vg = 9; return 520 } }
}
