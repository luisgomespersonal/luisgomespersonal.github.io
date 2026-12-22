// Monta os dois PDFs: o do aluno (guia, sem gramas) e a ficha do personal (números, alertas e decisões).
import { F } from "./alimentos.js";
import { tot, qtd } from "./plano.js";
import * as LG from "./logo.js";
const BK = "#0b0b0c", OR = "#ff7a1a", ORE = "#b34700", INK = "#1b1b1e", DIM = "#5f5f66", LN = "#dcdcdf", SF = "#f4f3f1", W = 595.28, H = 841.89, MX = 40, CW = W - 80;
const ESP = "Especialista em Fisiologia Clínica na Reabilitação Física";
let base = null;
const b64 = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); const a = new Uint8Array(await r.arrayBuffer()); let s = ""; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) };
export function prepara() { // carrega biblioteca, letras e foto uma única vez
  return base ||= (async () => { const lib = window.jspdf ? 0 : new Promise((ok, no) => { const s = document.createElement("script"); s.src = new URL("jspdf.js", import.meta.url); s.onload = ok; s.onerror = no; document.head.append(s) }); const [R, B, T, foto] = await Promise.all(["fR.ttf", "fB.ttf", "fT.ttf", "foto.jpg"].map(x => b64(new URL(x, import.meta.url))).concat(lib)); return { R, B, T, foto } })().catch(e => { base = null; throw e }) }
const curto = s => String(s).replace(/ (cozido|cozida|grelhado|assado|assada|refogada|em flocos|torrado|com casca|prata|papaia|pera|\(peso seco\)|de milho|minas frescal|integral(?=$| sem))/g, "").replace(/^Ovo$/, "Ovos").replace("Peito de frango", "Frango").replace("Arroz branco", "Arroz").replace("Patinho", "Carne magra").replace("Lombo suíno", "Lombo de porco").replace("Peixe branco", "Peixe");
const mil = x => Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, "."), mi = s => s ? s[0].toLowerCase() + s.slice(1) : s, limpa = s => String(s).replace(/[^\n\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018-\u201d\u2022\u2026]/g, "");

function folha(A, p, titulo) {
  const d = new window.jspdf.jsPDF({ unit: "pt", format: "a4", compress: true });
  for (const k of "RBT") { d.addFileToVFS(k + ".ttf", A[k]); d.addFont(k + ".ttf", k, "normal") }
  d.setProperties({ title: titulo, author: "Luis Gomes Personal Trainer", subject: p.nome });
  const o = { d, y: 0, sec: "" };
  o.f = (k, s, c = INK) => { d.setFont(k, "normal"); d.setFontSize(s); d.setTextColor(c) };
  o.t = (s, x, y, { k = "R", z = 10, c = INK, w = CW, l = 1.4, a = "left", max = 99 } = {}) => { o.f(k, z, c); let r = d.splitTextToSize(limpa(s), w); if (r.length > max) { r = r.slice(0, max); r[max - 1] = r[max - 1].replace(/.{2}$/, "…") } r.forEach((q, i) => d.text(q, x, y + z * .8 + i * z * l, { align: a })); return r.length * z * l };
  o.alt = (s, { k = "R", z = 10, w = CW, l = 1.4 } = {}) => { o.f(k, z); return d.splitTextToSize(limpa(s), w).length * z * l };
  o.r = (x, y, w, h, c, q = 0) => { d.setFillColor(c); q ? d.roundedRect(x, y, w, h, q, q, "F") : d.rect(x, y, w, h, "F") };
  o.li = (x1, y1, x2, y2, c = LN, w = .7) => { d.setDrawColor(c); d.setLineWidth(w); d.line(x1, y1, x2, y2) };
  o.logo = (g, x, y, h, c = "#ffffff") => { const s = h / g.h; d.setFillColor(c); d.path(g.p.map(([op, ...v]) => ({ op: { M: "m", L: "l", C: "c", Z: "h" }[op], c: v.map((n, i) => i % 2 ? y + n * s : x + n * s) }))); d.fillEvenOdd(); return g.w * s };
  o.topo = () => { o.r(0, 0, W, 50, BK); o.r(0, 50, W, 3, OR); const w = o.logo(LG.L, MX, 11, 28); o.logo(LG.N, MX + w + 10, 10, 20); o.t(ESP, MX + w + 10, 33.5, { z: 6.8, c: "#ffb27a" }); o.t(p.nome, W - MX, 20, { k: "B", z: 10, c: "#ffffff", w: 260, a: "right", max: 1 }); o.y = 76 };
  o.nova = () => { d.addPage(); o.topo() };
  o.cabe = h => { if (o.y + h > H - 46) { o.nova(); return true } };
  o.h1 = s => { o.y += o.t(s, MX, o.y, { k: "T", z: 27, l: 1.05 }) + 6 };
  o.h2 = (s, h = 60) => { o.cabe(h + 34); o.y += 12; o.y += o.t(s, MX, o.y, { k: "T", z: 16.5, l: 1.1 }) + 6 };
  o.p = (s, q = {}) => { const h = o.alt(s, q); o.cabe(h); o.y += o.t(s, MX, o.y, q) + 4 };
  o.tab = (cols, rows, { z = 9, head = true, neg = [0], pad = 5 } = {}) => { const S = cols.reduce((a, c) => a + c[1], 0), w = cols.map(c => c[1] / S * CW); const topo = () => { if (!head) return; o.r(MX, o.y, CW, 20, BK); let x = MX; cols.forEach((c, i) => { o.t(c[0], x + 7, o.y + 5.5, { k: "B", z: 8.6, c: "#ffffff", w: w[i] - 9 }); x += w[i] }); o.y += 20 }; const hh = r => Math.max(...r.map((c, i) => o.alt(c, { k: neg.includes(i) ? "B" : "R", z, w: w[i] - 13, l: 1.32 }))) + pad * 2; if (rows.length) o.cabe(20 + hh(rows[0])); topo(); rows.forEach((r, n) => { const h = hh(r); if (o.cabe(h)) topo(); if (n % 2 == 0) o.r(MX, o.y, CW, h, SF); let x = MX; r.forEach((c, i) => { o.t(c, x + 7, o.y + pad, { k: neg.includes(i) ? "B" : "R", z, w: w[i] - 13, l: 1.32 }); x += w[i] }); o.y += h }); o.li(MX, o.y, MX + CW, o.y); o.y += 8 };
  o.fim = (rod) => { const n = d.getNumberOfPages(); for (let i = 1; i <= n; i++) { d.setPage(i); o.t(rod, MX, H - 28, { z: 7.8, c: DIM, w: CW - 40 }); o.t(i + " / " + n, W - MX, H - 28, { k: "B", z: 7.8, c: DIM, a: "right" }) } return d.output("blob") };
  return o }

function capa(o, A, p, l1, l2, ym) {
  const { d } = o, h = 356; o.r(0, 0, W, h, BK); o.r(0, h, W, 4, OR);
  d.addImage("data:image/jpeg;base64," + A.foto, "JPEG", W - 262, h - 246, 236, 236, "foto", "FAST");
  const w = o.logo(LG.L, MX, 34, 50); o.logo(LG.N, MX + w + 14, 38, 42); o.t(ESP, MX, 92, { k: "B", z: 9.6, c: "#ffb27a", w: 400 });
  let y = 122; y += o.t(l1, MX, y, { k: "T", z: 23, c: "#ffffff", w: 300, l: 1.06 }) + 12;
  let z = 50, r; for (; z > 24; z -= 2) { o.f("T", z); r = d.splitTextToSize(limpa(p.nome), 296); if (r.length * z * .98 < h - y - 52 && r.every(q => d.getTextWidth(q) <= 298)) break }
  o.t(p.nome, MX, y, { k: "T", z, c: OR, w: 298, l: .98 }); o.t(l2, MX, h - 32, { z: 10.5, c: "#c9c6c1", w: 300 }); o.y = h + 24 }

function prato(o, p, x, y, r) { // prato dividido
  const { d } = o, N = ["Verduras e legumes", "Proteína", "Arroz, massa ou raiz"], C = ["#3f8f4f", "#c2410c", "#e9b44c"]; d.setFillColor("#e9e8e5"); d.circle(x, y, r + 9, "F"); d.setFillColor("#ffffff"); d.circle(x, y, r + 3, "F");
  let a = -Math.PI / 2; p.prato.forEach((v, i) => { const b = a + v / 100 * 2 * Math.PI, pts = [[x, y]]; for (let k = 0; k <= 40; k++) pts.push([x + r * Math.cos(a + (b - a) * k / 40), y + r * Math.sin(a + (b - a) * k / 40)]); d.setFillColor(C[i]); d.setDrawColor("#ffffff"); d.setLineWidth(2.5); d.path(pts.map((q, k) => ({ op: k ? "l" : "m", c: q })).concat({ op: "h", c: [] })); d.fillStroke(); a = b });
  return N.map((n, i) => [n, C[i], p.prato[i]]) }
const fra = v => v >= 48 ? "metade do prato" : v >= 37 ? "pouco mais de um terço" : v >= 31 ? "um terço do prato" : v >= 28 ? "quase um terço" : "um quarto do prato";

export async function pdfAluno(p) {
  const A = await prepara(), o = folha(A, p, "Orientação de treino e direcionamento alimentar"), { d } = o;
  capa(o, A, p, "ORIENTAÇÃO DE TREINO E DIRECIONAMENTO ALIMENTAR", "Semana de treinos e referência alimentar");
  // objetivo
  o.t("Seu objetivo", MX, o.y, { z: 10, c: DIM }); o.y += 15; o.y += o.t(p.objetivo, MX, o.y, { k: "T", z: 25, l: 1.05 }) + 6;
  o.y += o.t("Como você se vê hoje: " + mi(p.perfil) + (p.localizada.length ? " (" + p.localizada.join(", ").toLowerCase() + ")" : "") + ".", MX, o.y, { z: 10.5, c: DIM }) + 10;
  const tl = [[p.dias + "x", "treinos na semana"], [p.min == 80 ? "1h15" : p.min == 60 ? "1 h" : "45 min", "por treino"], [String(p.refs), "refeições por dia"], p.caminhadas ? [p.caminhadas + "x", "caminhadas de 30 min"] : ["12", "semanas de plano"]], q = (CW - 30) / 4;
  tl.forEach(([a, b], i) => { const x = MX + i * (q + 10); o.r(x, o.y, q, 66, BK, 7); o.t(a, x + 11, o.y + 11, { k: "T", z: 25, c: OR }); o.t(b, x + 11, o.y + 43, { z: 9, c: "#ffffff", w: q - 14 }) }); o.y += 80;
  o.h2("Seu direcionamento"); o.p(p.direcao, { z: 11.5, l: 1.5 });
  if (p.localizada.length && !p.trava) o.p("Sobre gordura localizada: nenhum exercício queima gordura só em um lugar. Ela sai do corpo todo, e a sua região vai junto com o tempo.", { z: 10.5, l: 1.5, c: DIM });
  if (p.recado) { const h = o.alt(p.recado, { z: 11, w: CW - 32, l: 1.45 }) + 40; o.cabe(h + 8); o.y += 6; o.r(MX, o.y, CW, h, "#fff0e4", 7); o.t("Recado do Luis", MX + 16, o.y + 12, { k: "B", z: 10.5, c: ORE }); o.t(p.recado, MX + 16, o.y + 28, { z: 11, w: CW - 32, l: 1.45 }); o.y += h + 6 }
  if (p.trava) { const s = "Antes de começar, converse com um médico e com um nutricionista. Este material é um ponto de partida geral e não substitui essa consulta."; const h = o.alt(s, { k: "B", z: 11, w: CW - 32 }) + 24; o.cabe(h); o.y += 4; o.r(MX, o.y, CW, h, "#fff0e4", 7); o.t(s, MX + 16, o.y + 12, { k: "B", z: 11, c: ORE, w: CW - 32 }); o.y += h + 6 }

  { const l = [["Cumprir os " + p.dias + " treinos", "Constância vale mais que treino perfeito."], ["Proteína em todas as refeições", "É ela que protege e constrói o músculo."], p.hab[0]]; while (l.length > 1 && o.y + 46 + l.length * 50 > H - 34) l.pop(); if (l.length > 1) { o.h2("O que mais vai te dar resultado", 20); l.forEach(([a, b], i) => { const h = Math.max(38, o.alt(b, { z: 10.3, w: CW - 60 }) + 28); o.r(MX, o.y, CW, h, SF, 6); o.t(String(i + 1), MX + 13, o.y + 9, { k: "T", z: 20, c: ORE }); o.t(a, MX + 38, o.y + 7, { k: "B", z: 10.8 }); o.t(b, MX + 38, o.y + 21, { z: 10.3, w: CW - 60, c: DIM }); o.y += h + 5 }) } }

  // semana
  o.nova(); o.h1("Sua semana de treino"); o.p(p.trava ? "Esta é a divisão para quando você estiver liberado para treinar." : "Os dias podem mudar. O que importa é cumprir " + p.dias + " treinos e não deixar todos seguidos.", { c: DIM, z: 10.5 }); o.y += 4;
  const cw = (CW - 36) / 7; p.semana.forEach((s, i) => { const x = MX + i * (cw + 6), T = s.t == "Treino", K = s.t == "Caminhada"; o.r(x, o.y, cw, 82, T ? OR : K ? "#2a2a2f" : SF, 7); const c = T ? "#1b0d02" : K ? "#ffffff" : DIM; o.t(s.d, x + cw / 2, o.y + 12, { k: "T", z: 18, c, a: "center" }); o.t(s.t, x + cw / 2, o.y + 40, { k: "B", z: s.t == "Caminhada" ? 9 : 10, c, a: "center", w: cw }); if (s.s) o.t(s.s, x + cw / 2, o.y + 56, { z: 9, c, a: "center" }) }); o.y += 96;
  o.h2("Seu dia"); { const hr = s => { const [a, b] = s.split("h"); return +a + (+b || 0) / 60 }, ev = [...p.slots.map(s => [p.NM[s].replace("Café da manhã", "Café").replace("Lanche da manhã", "Lanche").replace("Lanche da tarde", "Lanche"), p.H[s], 0]), ...(p.H.tr ? [["Treino", p.H.tr, 1]] : [])].sort((a, b) => hr(a[1]) - hr(b[1])), n = ev.length, st = (CW - 70) / (n - 1), y = o.y + 28; o.li(MX + 35, y, MX + CW - 35, y, "#c8c8cc", 2.5); ev.forEach(([a, b, t], i) => { const x = MX + 35 + i * st; d.setFillColor(t ? OR : BK); d.circle(x, y, t ? 9 : 6, "F"); o.t(a, x, y - 25, { k: "B", z: 9.6, a: "center", c: t ? ORE : INK }); o.t(b, x, y + 14, { z: 9.6, a: "center", c: DIM }) }); o.y += 62 }
  o.p(p.pre, { c: DIM });
  o.h2("Intensidade: " + mi(p.intens[0])); o.p(p.intens[1], { z: 10.8, l: 1.45 });
  o.h2("Como evoluir em 12 semanas"); o.tab([["Semanas", .9], ["No treino", 3], ["Na comida", 3]], p.etapas, { z: 9.8 });
  o.p("Os exercícios, as séries e as cargas quem passa sou eu, no seu treino." + (p.local && p.local.includes("me mande") ? " " + p.local : ""), { z: 10.3 });
  if (p.cuidados.length) { o.h2("Cuidados para você"); p.cuidados.forEach(c => o.p("•  " + c, { z: 10.3 })) }

  // alimentação
  const nome = k => mi(k == "arrozi" || k == "paoi" ? p.nz(k).replace(" cozido", "") : curto(p.nz(k))), M = s => s[0].toUpperCase() + s.slice(1), VD = ["brocolis", "couve", "alface", "tomate", "cenoura", "beterraba", "abobora", "abobrinha"];
  // medida: sempre gramas e, quando existe, a unidade do dia a dia
  const mei = (n, um, dois) => { n = Math.max(.5, Math.round(n * 2) / 2); return n == .5 ? (/^(colher|fatia|concha|dose|banana|maçã|laranja)/.test(um) ? "meia " : "meio ") + um : n % 1 ? Math.floor(n) + " " + (n > 2 ? dois : um) + (/^(colher|fatia|concha|dose|banana|maçã|laranja)/.test(um) ? " e meia" : " e meio") : n + " " + (n > 1 ? dois : um) };
  const UM = { frango: [100, "filé", "filés"], patinho: [100, "bife", "bifes"], lombo: [100, "bife", "bifes"], merluza: [100, "filé", "filés"], ovo: [50, "ovo", "ovos"], pao: [50, "pão francês", "pães franceses"], paoi: [25, "fatia", "fatias"], banana: [80, "banana", "bananas"], maca: [130, "maçã", "maçãs"], laranja: [180, "laranja", "laranjas"], feijao: [140, "concha", "conchas"], feijaop: [140, "concha", "conchas"], lentilha: [140, "concha", "conchas"], aveia: [15, "colher de sopa", "colheres de sopa"], leite: [200, "copo", "copos"], iogurte: [170, "pote", "potes"], queijo: [30, "fatia", "fatias"], mamao: [170, "fatia", "fatias"], whey: [30, "dose", "doses"], veg: [30, "dose", "doses"] };
  const uni = (k, g) => k == "arroz" || k == "arrozi" ? (g > 200 ? Math.round(g / 45) + " colheres de servir" : Math.max(1, Math.round(g / 25)) + (g < 38 ? " colher" : " colheres") + " de sopa") : k == "azeite" ? (g < 8 ? "1 colher de chá" : mei(g / 13, "colher de sopa", "colheres de sopa")) : UM[k] ? mei(g / UM[k][0], UM[k][1], UM[k][2]) : "";
  const gr = (k, g) => g + (k == "leite" ? " ml" : " g") + (k == "macarrao" || k == "pts" ? " (peso seco)" : ""), CONTA = ["ovo", "pao", "banana", "maca", "laranja"];
  const med = (k, g) => { const u = uni(k, g); return gr(k, g) + (u ? " (" + u + ")" : "") };
  const cada = ([k, g]) => g === undefined ? k : CONTA.includes(k) ? uni(k, g) + (k == "ovo" ? "" : " (" + g + " g)") : gr(k, g).replace(" (peso seco)", "") + " de " + nome(k) + (k == "macarrao" || k == "pts" ? " (peso seco)" : uni(k, g) ? " (" + uni(k, g) + ")" : "");
  const curta = ([k, g]) => g === undefined ? k : k == "ovo" ? uni(k, g) : nome(k) + " " + g + (k == "leite" ? " ml" : " g") + (k == "macarrao" || k == "pts" ? " seco" : "");
  const ou = l => l.join(" ou ");
  o.nova();
  if (p.gramas) {
    o.h1("Seu direcionamento alimentar"); o.p("Calculado pelo seu peso, altura, idade, sexo, rotina e objetivo. É uma referência do que comer mais ou menos em cada refeição. Não é dieta nem obrigação.", { c: DIM, z: 10.5 }); o.y += 4;
    const t0 = p.cardapio.map(c => c.tot[0]), md = m => t0.reduce((a, t) => a + t[m], 0) / t0.length, tq = [[mil(Math.round(md("k") / 10) * 10), "calorias por dia"], [Math.round(md("p")) + " g", "proteína"], [Math.round(md("c")) + " g", "carboidrato"], [Math.round(md("f")) + " g", "gordura"]], qq = (CW - 30) / 4; tq.forEach(([a, b], i) => { const x = MX + i * (qq + 10); o.r(x, o.y, qq, 50, BK, 7); o.t(a, x + 11, o.y + 8, { k: "T", z: 20, c: OR }); o.t(b, x + 11, o.y + 32, { z: 8.8, c: "#ffffff" }) }); o.y += 58;
    p.cardapio.forEach((c, ci) => {
      o.h2(p.Npos == 1 ? "Sugestão para o dia a dia" : "Sugestão " + "ABC"[ci], 130); if (ci == 0) o.p((p.Npos > 1 ? "Alterne as sugestões durante a semana. " : "") + "Quantidades das semanas 1 e 2. Pese o alimento pronto.", { c: DIM, z: 9.6 });
      o.cabe(60); o.r(MX, o.y, CW, 19, BK, 4); o.t("Refeição", MX + 10, o.y + 5, { k: "B", z: 8.8, c: "#ffffff" }); o.t("O que comer", MX + 103, o.y + 5, { k: "B", z: 8.8, c: "#ffffff" }); o.t("Se não tiver, troque por", MX + 299, o.y + 5, { k: "B", z: 8.8, c: OR }); o.y += 23;
      p.slots.forEach(s => { const it = c.ref[0][s], L = it.map(([k, g]) => VD.includes(k) ? [M(nome(k)) + ": à vontade", "qualquer verdura que tiver"] : [k == "ovo" ? uni(k, g) : M(nome(k)) + ": " + med(k, g), ou(p.trocar(k, g, s).slice(0, 2).map(cada))]).sort((a, b) => /vontade/.test(a[0]) - /vontade/.test(b[0]));
        const wA = 184, wB = CW - 299 - 10, hs = L.map(([a, b]) => Math.max(o.alt(a, { k: "B", z: 9.8, w: wA, l: 1.3 }), b ? o.alt(b, { z: 9.3, w: wB, l: 1.3 }) : 0) + 6), h = Math.max(42, hs.reduce((a, b) => a + b, 0) + 10); o.cabe(h + 5); o.r(MX, o.y, CW, h, SF, 6); o.r(MX, o.y, 92, h, BK, 6); o.t(p.H[s], MX + 10, o.y + 8, { k: "T", z: 15, c: OR }); o.t(p.NM[s], MX + 10, o.y + 25, { z: 8.4, c: "#ffffff", w: 84 }); let y = o.y + 8; L.forEach(([a, b], i) => { o.t(a, MX + 103, y, { k: "B", z: 9.8, w: wA, l: 1.3 }); if (b) o.t(b, MX + 299, y + .5, { z: 9.3, w: wB, l: 1.3, c: DIM }); y += hs[i]; if (i < L.length - 1) o.li(MX + 103, y - 3.5, MX + CW - 10, y - 3.5, "#e2e0dd", .5) }); o.y += h + 5 }) });
    const muda = p.fases.some(f => f.k != p.fases[0].k); if (muda) { o.h2(p.rumo == "ganhar" ? "Quando aumentar a comida" : "Quando diminuir a comida", 62 + p.Npos * 2 * 26); o.p("Só o carboidrato principal do almoço e do jantar muda. O resto continua igual.", { c: DIM }); const linhas = p.cardapio.flatMap((c, ci) => ["alm", "jan"].map(s => { const ks = [...new Set(c.ref.flatMap(m => m[s].map(x => x[0])))].filter(k => new Set(c.ref.map(m => (m[s].find(x => x[0] == k) || [0, 0])[1])).size > 1); return ks.length ? [(p.Npos > 1 ? "Sugestão " + "ABC"[ci] + ", " : "") + (p.Npos > 1 ? mi(p.NM[s]) : p.NM[s]), ...c.ref.map(m => ks.map(k => { const x = m[s].find(x => x[0] == k); return x ? nome(k) + " " + x[1] + " g" : "" }).filter(Boolean).join(" e "))] : null }).filter(Boolean)); o.tab([["Refeição", 1.7], ["Semanas 1 e 2", 1.5], ["Semanas 3 e 4", 1.5], ["Semana 5 em diante", 1.5]], linhas, { z: 9.4 }) }
    o.h2("Tabela de trocas", 150); o.p("Em cada linha, uma opção vale pela outra. Troque sem medo de sair do plano.", { c: DIM }); o.tab([["Grupo", 1.5], ["Tudo isto se equivale", 5]], p.porcoes.map(([n, l]) => [n, l.map(curta).join("  =  ")]), { z: 9.6 }); o.p("As medidas caseiras são aproximadas. Um bife ou filé conta 100 g já pronto.", { z: 9.4, c: DIM }); if (p.dica) o.p(p.dica); p.extra.forEach(e => o.p(e));
  } else {
  o.h1("Seu direcionamento alimentar"); o.p("Orientação geral para o seu objetivo, com os alimentos que você marcou. Quantidades exatas são assunto para nutricionista.", { c: DIM, z: 10.5 });
  { const y0 = o.y + 8, lg = prato(o, p, MX + 88, y0 + 84, 74); o.t("Monte assim o almoço e o jantar", MX + 206, y0 + 4, { k: "T", z: 17 }); let y = y0 + 32; lg.forEach(([n, c, v]) => { o.r(MX + 206, y + 1, 12, 12, c, 2); o.t(n, MX + 226, y, { k: "B", z: 11 }); o.t(fra(v) + (n == "Proteína" ? ", do tamanho da " + (p.fo ? "palma da mão" : "sua mão aberta") : ""), MX + 226, y + 15, { z: 10, c: DIM, w: CW - 230 }); y += 36 }); o.t("Mais um fio de azeite por prato.", MX + 206, y + 1, { z: 10 }); o.y = y0 + 180 }
  const vist = p.Npos > 1 ? ["Opção A", "Opção B", "Opção C"] : [""];
  o.h2(p.Npos == 1 ? "Sugestão para o dia a dia" : "Suas opções de refeição", 90); if (p.Npos > 1) o.p("Alterne as opções durante a semana. Em cada uma, o dia inteiro combina.", { c: DIM });
  p.slots.forEach(s => { const ls = p.cardapio.map((c, i) => [vist[i], [...new Set(c.ref[2][s].map(x => x[0]))].filter(k => k != "azeite").map(nome).join(", ")]), wT = p.Npos > 1 ? 58 : 0, hs = ls.map(l => o.alt(l[1], { z: 10.3, w: CW - 128 - wT, l: 1.35 })), h = Math.max(38, hs.reduce((a, b) => a + b + 3, 0) + 16); o.cabe(h + 5); o.r(MX, o.y, CW, h, SF, 6); o.r(MX, o.y, 100, h, BK, 6); o.t(p.H[s], MX + 11, o.y + 8, { k: "T", z: 15, c: OR }); o.t(p.NM[s], MX + 11, o.y + 25, { z: 8.6, c: "#ffffff", w: 90 }); let y = o.y + 9; ls.forEach((l, i) => { if (wT) o.t(l[0], MX + 113, y, { k: "B", z: 10.3, c: ORE }); o.t(l[1], MX + 113 + wT, y, { z: 10.3, w: CW - 128 - wT, l: 1.35 }); y += hs[i] + 3 }); o.y += h + 5 });
  }

  // trocas e feira
  if (o.y > 400) o.nova(); else o.y += 18; if (p.gramas) o.h1("Compras e hábitos"); else { o.h1("Trocas e lista de compras"); o.p("Não tem um alimento em casa? Troque por outro da mesma linha.", { c: DIM, z: 10.5 }); o.y += 2;
  o.tab([["Grupo", 1.5], ["Pode trocar entre", 5]], p.trocas.map(([a, b]) => [a, [...new Set(b.map(x => mi(/integral/.test(x) && /Arroz|Pão/.test(x) ? x.replace(" cozido", "") : curto(x))))].join(", ")]), { z: 10 }); p.extra.forEach(e => o.p(e)) }
  o.h2("Lista de compras", 140); { const n = p.feira.length, w = CW / n, y0 = o.y; let m = 0; o.cabe(30 + Math.max(...p.feira.map(f => f[1].length)) * 17); const yy = o.y; p.feira.forEach(([t, l], i) => { const x = MX + i * w; o.t(t, x, yy, { k: "B", z: 10, w: w - 8, c: ORE }); let y = yy + 20; l.forEach(([a, , k]) => { d.setDrawColor("#8a8a90"); d.setLineWidth(.9); d.roundedRect(x, y, 9, 9, 2, 2, "S"); const h = o.t(curto(a), x + 14, y, { z: 9.6, w: w - 20, l: 1.2 }); y += Math.max(17, h + 5) }); m = Math.max(m, y) }); o.y = m + 4 }
  o.h2("Seus hábitos em ordem de importância"); p.hab.slice(0, 4).forEach(([a, b], i) => { const h = Math.max(30, o.alt(b, { z: 10.3, w: CW - 130 }) + 14); o.cabe(h + 4); o.r(MX, o.y, CW, h, SF, 6); o.t(String(i + 1), MX + 12, o.y + 7, { k: "T", z: 16, c: ORE }); o.t(a, MX + 32, o.y + 8, { k: "B", z: 10.5 }); o.t(b, MX + 116, o.y + 8, { z: 10.3, w: CW - 130 }); o.y += h + 4 });

  // acompanhamento
  const alt = 250; if (o.y + alt > H - 46) o.nova(); o.h2("Acompanhe sua evolução", 150); o.p(p.trava ? "Anote toda semana. Constância é o que conta agora." : "Meça sempre no mesmo dia da semana, de manhã. A cintura e as roupas dizem mais que a balança.", { c: DIM });
  { const l = p.trava ? ["Treinos feitos", "Caminhadas", "Disposição (0 a 10)"] : ["Peso (kg)", "Cintura (cm)", "Treinos feitos", "Disposição (0 a 10)"], a = 110, w = (CW - a) / 12; o.r(MX, o.y, CW, 20, BK); o.t("Semana", MX + 7, o.y + 5.5, { k: "B", z: 8.8, c: "#ffffff" }); for (let i = 0; i < 12; i++) o.t(String(i + 1), MX + a + w * (i + .5), o.y + 5.5, { k: "B", z: 8.8, c: "#ffffff", a: "center" }); o.y += 20; l.forEach(n => { o.t(n, MX + 7, o.y + 7, { k: "B", z: 9 }); d.setDrawColor(LN); d.setLineWidth(.7); for (let i = 0; i < 12; i++) d.rect(MX + a + w * i, o.y, w, 24); o.li(MX, o.y + 24, MX + a, o.y + 24); o.y += 24 }); o.y += 8 }
  o.p("Este direcionamento alimentar é uma referência geral de quantidades. Não é dieta nem prescrição. Para um acompanhamento individual, procure um nutricionista. Se sentir dor no peito, tontura ou falta de ar fora do normal, pare o treino e procure um médico.", { z: 8.8, c: DIM });
  return o.fim("Luis Gomes Personal Trainer, " + mi(ESP) + "  |  "  + p.nome) }

export async function pdfFicha(p) {
  const A = await prepara(), o = folha(A, p, "Ficha do personal"), { d } = o;
  o.topo(); o.h1("Ficha do personal: " + p.nome); o.p("Só para você. Não encaminhe ao aluno. WhatsApp: " + p.fone + ".", { c: DIM, z: 10.5 });
  if (p.alertas.length) { o.h2("Leia antes de mandar"); p.alertas.forEach(a => { const g = a.n == 2, h = Math.max(28, o.alt(a.t, { z: 10, w: CW - 104, l: 1.35 }) + 14); o.cabe(h + 4); o.r(MX, o.y, CW, h, g ? "#fde4e1" : "#fff0e4", 6); o.t(g ? "Não aplicar" : "Atenção", MX + 11, o.y + 7, { k: "B", z: 10, c: g ? "#a3160a" : ORE }); o.t(a.t, MX + 90, o.y + 7, { z: 10, w: CW - 104, l: 1.35 }); o.y += h + 4 }) } else { o.h2("Sem alertas"); o.p("Nenhuma resposta pede cuidado especial.") }
  o.h2("Resumo"); o.p(p.objetivo + ". " + p.perfil + ". " + p.idade + " anos, " + String(p.peso).replace(".", ",") + " kg, " + p.alt + " cm, IMC " + p.imc.toFixed(1).replace(".", ",") + ".", { k: "B", z: 10.8 });
  o.h2("Treino sugerido"); o.tab([["Item", 1.4], ["Sugestão", 4]], [["Frequência", p.dias + " treinos por semana. " + p.formato], ["Cada músculo", p.freq + " vezes por semana"], ["Volume", p.series + " séries por músculo na semana" + (p.n2 <= 1 ? ". Comece com 5 e suba aos poucos" : "")], ["Por sessão", "Até cerca de " + p.cab + " séries"], ["Local", p.local || "-"], ["Caminhadas", p.caminhadas ? p.caminhadas + " de 30 minutos" : "Definir após liberação"]]);
  if (p.trava) { o.h2("Metas em números"); o.p("Calorias, proteína e gramas não foram calculadas por causa dos alertas marcados como “Não aplicar”. O PDF do aluno saiu só com orientações gerais. Peça liberação do médico e indique um nutricionista.", { z: 10.5 }) }
  else {
    o.h2("Calorias e macros"); o.p("Regra por peso: " + p.kkg + " kcal × " + String(p.peso).replace(".", ",") + " kg = " + mil(p.kV) + ". Gasto em repouso de " + mil(p.tmb) + " com atividade: " + mil(p.kM) + (p.rfm == null ? "" : ". Gordura estimada pela cintura: " + Math.round(p.rfm) + "%") + ". Manutenção usada: " + mil(p.manut) + " kcal.", { z: 10.2 });
    const T0 = p.cardapio[0].tot; o.tab([["Fase", 1], ["Quando", 1.7], ["Ajuste", .8], ["Calorias", 1], ["Proteína", 1], ["Gordura", 1], ["Carboidrato", 1.1]], p.fases.map(f => [f.n, f.q, f.baixo ? "limite" : (f.a > 0 ? "+" : "") + f.a + "%", mil(f.k), p.prot + " g", p.gord + " g", Math.round((f.k - 4 * p.prot - 9 * p.gord) / 4) + " g"]));
    o.p("Proteína em " + String(p.gp).replace(".", ",") + " g por kg" + (p.ref < p.peso ? " de peso de referência (" + Math.round(p.ref) + " kg)" : "") + ". Se o peso médio não mudar em 2 semanas, ajuste mais 5%. Se mudar já no teste, corrija a manutenção no link de revisão.", { z: 9.6, c: DIM });
    o.nova(); o.h1("Cardápio em gramas"); o.p("Três números significam: teste / ajuste 1 / ajuste 2. O resto não muda. Pesos do alimento pronto, exceto macarrão e soja, que são secos. Referência sua: a prescrição de dieta é do nutricionista.", { c: DIM, z: 10 });
    p.cardapio.forEach((c, i) => { o.h2(p.Npos > 1 ? "Opção " + "ABC"[i] : "Todos os dias", 120); const R = p.slots.map(s => { const ms = c.ref.map(m => m[s]), its = [...new Set(ms.flatMap(m => m.map(x => x[0])))].map(k => { const v = ms.map(m => m.filter(x => x[0] == k).reduce((a, x) => a + x[1], 0)), n = p.nz(k); return v.every(x => x == v[2]) ? n + " " + qtd(k, v[2]) : n + " " + v.join(" / ") + " g" }), t = tot(ms[2]); return [p.H[s] + " " + p.NM[s], its.join("; "), mil(t.k), Math.round(t.p) + " g"] }); o.tab([["Refeição", 1.25], ["Alimentos", 4.6], ["kcal", .6], ["Prot.", .65]], R, { z: 9.2 }); o.p(p.fases.map((f, j) => f.n + ": " + mil(c.tot[j].k) + " kcal, P " + Math.round(c.tot[j].p) + ", C " + Math.round(c.tot[j].c) + ", G " + Math.round(c.tot[j].f) + ", fibra " + Math.round(c.tot[j].fib) + " g").join("   |   "), { z: 7.9, c: DIM }) });
    o.h2("Compras da semana, ajuste 2"); o.tab(p.feira.map(f => [f[0], 1]), [p.feira.map(f => f[1].map(([n, q, k]) => n + ": " + (k == "ovo" ? Math.ceil(q / 50) + " un." : q >= 1000 ? (q / 1000).toFixed(1).replace(".", ",") + (k == "leite" ? " L" : " kg") : Math.round(q) + " g")).join("\n"))], { neg: [], z: 9 });
    o.p("Pesos prontos. Carne crua: some cerca de 35%. Arroz seco: divida por 2,5. Feijão seco: divida por 2,3.", { z: 8.8, c: DIM }) }
  o.nova(); o.h1("O que cada resposta mudou"); o.tab([["Pergunta", 1.3], ["Resposta", 2.4], ["Efeito no plano", 2.9]], p.dec, { z: 9 });
  o.p("Fontes: regras de volume, calorias, proteína, gordura e refeições do vídeo de @fiuzacort. Alimentos: Tabela TACO, 4ª edição (Unicamp); whey, soja, tofu e leite com valores típicos de rótulo.", { z: 8.6, c: DIM });
  return o.fim("Ficha do personal, uso interno  |  " + p.nome) }
export const arquivo = (p, t) => (t == "ficha" ? "Ficha do personal - " : "Direcionamento - ") + p.nome.replace(/[^\p{L}\d ._-]/gu, "").slice(0, 60) + ".pdf";
