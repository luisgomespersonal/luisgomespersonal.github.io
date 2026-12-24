// REGRAS DO PLANO. Entra: respostas do quiz. Sai: tudo que o PDF precisa.
// Base: 5 a 12 séries por músculo, 2 a 3 vezes por semana; manutenção perto de 33 kcal/kg, testada
// por 1 a 2 semanas; ajuste de 5 a 10%; proteína de 1,6 a 2,2 g/kg; gordura perto de 1 g/kg; resto em carboidrato.
import { F } from "./alimentos.js?v=19";
import { evolui, dias as entre, tempo } from "./evolucao.js?v=19";
const num = v => parseFloat(String(v ?? "").replace(",", ".")) || 0;
const r5 = x => Math.round(x / 5) * 5, r10 = x => Math.round(x / 10) * 10, lim = (x, a, b) => Math.max(a, Math.min(b, x));
const sem = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const tot = it => { const t = { p: 0, c: 0, f: 0, fib: 0 }; for (const [k, g] of it) for (const m in t) t[m] += F[k][m] * g / 100; t.k = 4 * t.p + 4 * t.c + 9 * t.f; return t };
const UN = { ovo: 50, pao: 50, banana: 80, maca: 130, laranja: 180, paoi: 25 };
export const qtd = (k, g) => { const u = UN[k], n = u ? g / u : 0, nm = { ovo: ["ovo", "ovos"], pao: ["pão", "pães"], banana: ["unidade", "unidades"], maca: ["unidade", "unidades"], laranja: ["unidade", "unidades"], paoi: ["fatia", "fatias"] }[k]; return g + (k == "leite" ? " ml" : " g") + (n ? " (" + String(Math.round(n * 2) / 2).replace(".", ",") + " " + nm[n > 1 ? 1 : 0] + ")" : "") };

// palavra escrita pela pessoa -> alimentos que saem do plano
const PAL = { frango: ["frango"], galinha: ["frango"], "carne vermelha": ["patinho", "moida"], boi: ["patinho", "moida"], bife: ["patinho"], "carne moida": ["moida"], atum: ["atum"], tapioca: ["tapioca"], porco: ["lombo"], suin: ["lombo"], peixe: ["merluza", "sardinha", "atum"], sardinha: ["sardinha"], ovo: ["ovo"], leite: ["leite", "iogurte", "queijo"], lactose: ["leite", "iogurte", "queijo"], iogurte: ["iogurte"], queijo: ["queijo"], laticin: ["leite", "iogurte", "queijo"], arroz: ["arroz", "arrozi"], feijao: ["feijao", "feijaop"], lentilha: ["lentilha"], pao: ["pao", "paoi"], gluten: ["pao", "paoi", "macarrao", "aveia"], trigo: ["pao", "paoi", "macarrao"], macarrao: ["macarrao"], massa: ["macarrao"], aveia: ["aveia"], cuscuz: ["cuscuz"], milho: ["cuscuz"], batata: ["bdoce", "binglesa"], mandioca: ["mandioca", "tapioca"], macaxeira: ["mandioca"], banana: ["banana"], mamao: ["mamao"], laranja: ["laranja"], citric: ["laranja", "abacaxi"], maca: ["maca"], morango: ["morango"], abacaxi: ["abacaxi"], manga: ["manga"], abacate: ["abacate"], castanha: ["caju", "para"], nozes: ["caju", "para"], amendoim: ["amendoim"], brocolis: ["brocolis"], couve: ["couve"], alface: ["alface"], tomate: ["tomate"], cenoura: ["cenoura"], beterraba: ["beterraba"], abobora: ["abobora"], abobrinha: ["abobrinha"], soja: ["tofu", "pts", "veg"], tofu: ["tofu"], whey: ["whey"], azeite: ["azeite"] };
const VERDURAS = ["brocolis", "couve", "alface", "tomate", "cenoura", "beterraba", "abobora", "abobrinha"];

export function montar(A, O = {}) {
  const T4 = { "Em pé, quase parado(a)": 1.45, "Andando boa parte do dia": 1.55 }[A.trab4]; if (A.trab4) A = { ...A, trab: T4 ? "Boa parte em pé ou andando" : A.trab4 };
  // segunda avaliação em diante: o que foi sugerido antes serve de base para a correção
  const Hs = O.hist && O.hist.length > 1 ? O.hist : null, ant = Hs ? Hs[Hs.length - 2] : null, p0 = ant ? montar(ant, { hist: Hs.slice(0, -1) }) : null, dRet = ant ? entre(ant.quando, A.quando) : null;
  const alertas = [], dec = [], cuidados = [], fo = A.sexo == "Mulher", g = (m, f) => fo ? f : m;
  const tem = (id, x) => (A[id] || []).includes(x), outro = id => (A[id + "_x"] || "").trim();
  const lista = id => [...(A[id] || []), ...(outro(id) ? [outro(id)] : [])].join(", ") || "-";
  const D = (q, r, e) => dec.push([q, String(r || "-"), e]), al = (n, t) => alertas.push({ n, t }); // n: 2 trava metas, 1 atenção
  const peso = num(A.peso), alt = num(A.altura), idade = num(A.idade), imc = peso / (alt / 100) ** 2;
  let nome = String(A.nome || "").trim().replace(/\s+/g, " ");
  if (nome == nome.toUpperCase() || nome == nome.toLowerCase()) nome = nome.toLowerCase().replace(/(^|\s)(\S+)/g, (m, e, w) => e + (/^(de|da|do|das|dos|e)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1)));

  // ---------- saúde: decide se as metas em números podem ser geradas
  if (!(A.doen || []).length && !(A.doen_x || "").trim() || !A.parq) al(2, "Faltam as respostas de saúde. Pergunte ao aluno ou peça para refazer o quiz antes de usar metas.");
  if (idade < 18) al(2, "Menor de 18 anos (responsável: " + (A.resp || "não informado") + "). Metas de calorias só com pediatra ou nutricionista.");
  if (A.grav == "Estou grávida") al(2, "Grávida. Treino só com liberação do obstetra e alimentação com nutricionista.");
  if (A.grav == "Estou amamentando") al(2, "Amamentando. Não fazer corte de calorias sem nutricionista.");
  if (A.parq == "Sim") al(2, "Já sentiu dor no peito, tontura ou desmaio no esforço. Peça avaliação médica antes do primeiro treino.");
  for (const [k, t] of [["Coração", "Problema no coração. Peça liberação do cardiologista e limites de intensidade."], ["Rins", "Problema nos rins. Proteína alta pode fazer mal: dieta só com nefrologista ou nutricionista."], ["Diabetes", "Diabetes. Mudar carboidrato e treino altera a glicose e o efeito do remédio: alinhar com o médico."]]) if (tem("doen", k)) al(2, t);
  if (outro("doen")) al(2, "Escreveu em problema de saúde: “" + outro("doen") + "”. Avalie antes de usar metas.");
  if (imc < 18.5) al(A.objetivo == "Reduzir gordura" ? 2 : 1, "IMC de " + imc.toFixed(1).replace(".", ",") + ", abaixo do peso." + (A.objetivo == "Reduzir gordura" ? " Quer reduzir gordura: não aplique corte e converse sobre a relação com a comida." : " Sem corte de calorias."));
  if (tem("doen", "Pressão alta")) al(1, "Pressão alta. Confirme se está controlada; evite prender a respiração e isometria pesada."), cuidados.push("Pressão alta: não prenda a respiração na força, use pouco sal e meça a pressão com frequência.");
  if (tem("doen", "Colesterol alto")) al(1, "Colesterol alto. A sugestão usa menos ovos e mais aveia, feijão e azeite."), cuidados.push("Colesterol alto: prefira azeite, aveia, feijão e carnes magras, e evite frituras.");
  if (tem("doen", "Tireoide")) al(1, "Tireoide. O gasto de calorias pode ser menor que o calculado: confie no teste das 2 primeiras semanas.");
  if (tem("doen", "Asma")) al(1, "Asma. Bombinha por perto e aquecimento mais longo."), cuidados.push("Asma: aqueça por mais tempo e deixe a bombinha por perto.");
  if (A.rem == "Sim") al(1, "Usa remédio: " + (A.quais || "não informou qual") + ". Confirme com o médico se interfere no treino ou no peso.");
  if (idade >= 60) al(1, "60 anos ou mais. Priorize força, equilíbrio e exames em dia."), cuidados.push("Inclua exercícios de equilíbrio e comece com cargas leves.");
  if (A.objetivo == "Reduzir gordura" && A.gordura == "Pouca gordura" && imc >= 18.5) al(1, "Quer reduzir gordura, mas diz ter pouca. Converse sobre o objetivo: ganhar massa pode dar o visual que procura.");
  const DOR = { Ombro: "Ombro: evite supino e desenvolvimento muito profundos ou acima da cabeça com dor.", "Coluna ou lombar": "Coluna: aprenda a firmar o abdômen antes de subir carga no agachamento e no levantamento.", Joelho: "Joelho: use amplitude sem dor e fortaleça quadríceps e glúteos aos poucos.", Quadril: "Quadril: ajuste a abertura das pernas e a profundidade do agachamento.", "Punho ou cotovelo": "Punho ou cotovelo: prefira pegada neutra e halteres.", "Tornozelo ou pé": "Tornozelo ou pé: evite saltos e corrida até melhorar." };
  const dores = (A.dor || []).filter(x => DOR[x]); dores.forEach(x => cuidados.push(DOR[x]));
  if (outro("dor")) cuidados.push("Você citou “" + outro("dor") + "”: avise se doer durante o treino.");
  if (dores.length || outro("dor")) al(1, "Dor ou lesão: " + lista("dor") + ". Adapte os exercícios.");
  const trava = alertas.some(a => a.n == 2);

  // ---------- perfil: músculo x gordura
  const M = { "Pouco músculo": 0, "Músculo mediano": 1, "Muito músculo": 2 }[A.musculo] ?? 1, G = { "Pouca gordura": 0, "Gordura localizada": 1, "Muita gordura": 2 }[A.gordura] ?? 1;
  const perfil = [[g("Magro", "Magra"), g("Magro", "Magra") + " com gordura localizada", "Pouco músculo e bastante gordura"], ["Músculo mediano e corpo seco", "Músculo mediano com gordura localizada", "Músculo mediano e bastante gordura"], [g("Musculoso e seco", "Musculosa e seca"), g("Musculoso", "Musculosa") + " com gordura localizada", g("Musculoso", "Musculosa") + " com bastante gordura"]][M][G];
  const obj = O.objetivo || A.objetivo;
  const TAB = { "Reduzir gordura": [[0, -5], [-5, -10], [-5, -10]], "Ganhar massa muscular": [[5, 10], [5, 5], [0, 0]], "Os dois: reduzir gordura e ganhar massa": [[0, 5], M == 0 ? [0, 0] : [-5, -10], [-5, -10]], "Saúde e disposição": [[0, 0], [0, -5], [-5, -5]] };
  let aj = [...(TAB[obj] || [[0, 0], [0, 0], [0, 0]])[G]];
  if (imc < 18.5) aj = aj.map(x => Math.max(0, x)); if (idade >= 60) aj = aj.map(x => Math.max(-5, x));
  if (Number.isFinite(O.aj)) aj = [Math.abs(O.aj) > 5 ? Math.sign(O.aj) * 5 : O.aj, O.aj];
  if (ant && aj[1] < 0 && A.vQtd == "Pouca, passei fome" && !Number.isFinite(O.aj)) { aj = [0, -5]; al(1, "Passou fome da última vez. O corte ficou mais leve: até 5%.") }
  const segue = !!ant && /quase sempre|mais ou menos/.test(A.vSeg || ""), rumo = aj[1] < 0 ? "perder" : aj[1] > 0 ? "ganhar" : "manter";
  const porque = {
    "Reduzir gordura": ["Seu corpo já é mais seco. O caminho é um ajuste bem leve na comida e foco em ganhar força, para dar forma sem perder músculo.", "O foco é diminuir a gordura aos poucos, segurando todo o músculo que você tem.", "O foco é diminuir a gordura com um ajuste que você consiga manter, sem passar fome, enquanto o treino protege o músculo."],
    "Ganhar massa muscular": ["Você precisa comer um pouco mais do que gasta e treinar com carga que evolui. Seu corpo seco permite ganhar com tranquilidade.", "O foco é ganhar músculo comendo só um pouco a mais, para a gordura localizada não aumentar.", "Primeiro vamos construir músculo sem aumentar a comida. Seu corpo usa a gordura guardada como energia enquanto a força cresce."],
    "Os dois: reduzir gordura e ganhar massa": ["Você tem pouca gordura para perder. A prioridade é ganhar músculo, e a definição vem junto.", M == 0 ? "O que mais muda o seu corpo agora é ganhar músculo. A comida fica equilibrada, sem corte, e a gordura localizada diminui conforme o músculo aparece." : "Vamos reduzir a comida só um pouco, manter a proteína alta e treinar pesado. Assim a gordura desce e o músculo fica ou cresce.", "Reduzir a gordura vem primeiro, com proteína alta e treino de força para ganhar músculo no caminho."],
    "Saúde e disposição": ["O foco é constância: treinar toda semana, comer bem e dormir melhor.", "O foco é constância, com pequenos ajustes na comida.", "O foco é criar o hábito e melhorar a saúde, com um ajuste leve na comida."] }[obj]?.[G] || "";
  const direcao = trava ? "Vamos começar com calma: movimento regular, comida de verdade e bons hábitos. Pelas suas respostas, as metas individuais dependem de uma conversa com um profissional de saúde." : porque;

  // ---------- calorias e macros
  const ref = imc > 30 ? 30 * (alt / 100) ** 2 + .3 * (peso - 30 * (alt / 100) ** 2) : peso; // peso de referência quando o IMC passa de 30
  const mif = 10 * peso + 6.25 * alt - 5 * idade + (fo ? -161 : 5), DS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"], idx = l => (l || []).map(d => DS.indexOf(d.toLowerCase())).filter(i => i >= 0).sort();
  // dias reais: de 2 para cima fica o que a pessoa marcou; nenhum ou 1 dia vira sugestão de 2
  const novoD = !!(A.treina || O.qd), camNova = !!(A.treina || O.cam), marc = A.treina == "Sim" ? idx(A.diasT) : [], andaJa = idx(A.camin);
  const segundo = d => [d + 2, d + 3, d - 2, d - 3].filter(x => x >= 0 && x < (d > 4 ? 5 : 6)).sort((a, b) => andaJa.includes(a) - andaJa.includes(b))[0];
  const qd = O.qd || (novoD ? marc.length > 1 ? marc : marc.length ? [marc[0], segundo(marc[0])].sort() : [1, 3] : { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] }[lim(Math.round(num(A.dias)) || 3, 2, 6)]), dias = qd.length;
  const junta = l => l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l[0] || "", diasTxt = junta(qd.map(i => DS[i])), seguidos = qd.some(d => qd.includes((d + 1) % 7));
  // cintura -> % de gordura (fórmula RFM) -> gasto em repouso pela massa magra (Katch-McArdle), em média com Mifflin
  const cint = num(A.cintura), rfm = cint && cint / alt > .35 && cint / alt < .95 ? lim((fo ? 76 : 64) - 20 * alt / cint, 5, 60) : null, gMed = lim(num(A.gordM), 0, 65), gUsa = gMed || rfm, tmb = gUsa == null ? mif : (mif + 370 + 21.6 * peso * (1 - gUsa / 100)) / 2;
  const extraAt = { "1 ou 2 vezes por semana": 1, "3 vezes ou mais por semana": 2 }[A.outra] || 0, tend = { Subiu: .97, Desceu: 1.03 }[A.tend] || 1;
  const ativ = (T4 || { "Quase todo sentado(a)": 1.35, "Boa parte em pé ou andando": 1.5, "Trabalho pesado": 1.65 }[A.trab] || 1.4) + dias * .025 + extraAt * .05 + (camNova ? (O.cam || andaJa).length * ({ "Até 20 minutos": .005, "De 20 a 40 minutos": .008, "De 40 minutos a 1 hora": .013, "Mais de 1 hora": .018 }[A.camMin] || .01) : 0);
  const kkg = 33 + ({ "Quase todo sentado(a)": -1, "Trabalho pesado": 3 }[A.trab] || 0) + (G == 2 ? -2 : 0) + (fo ? -1 : 0) + (idade >= 50 ? -1 : 0) + (dias >= 5 ? 1 : dias <= 2 ? -1 : 0) + extraAt;
  const kV = kkg * peso, kM = tmb * ativ, difere = Math.abs(kV / kM - 1);
  let manut = O.manut ? r10(O.manut) : r10((difere <= .08 ? kV : (kV + kM) / 2) * tend), corrigiu = 0;
  // seguiu a sugestão por 3 semanas ou mais: o próprio peso mostra quanto a pessoa gasta
  if (ant && !O.manut && A.vSeg == "Segui quase sempre" && dRet >= 21 && dRet <= 200 && !trava && !p0.trava) {
    const f = p0.fases, med = (14 * f[0].k + Math.min(14, dRet - 14) * f[1].k + Math.max(0, dRet - 28) * f[2].k) / dRet, real = lim(med - (peso - p0.peso) * 7700 / dRet, manut * .8, manut * 1.2), novo = r10((manut + real) / 2);
    corrigiu = novo - manut; manut = novo; if (Math.abs(corrigiu) >= 40) al(1, "Manutenção corrigida em " + (corrigiu > 0 ? "+" : "") + corrigiu + " kcal pelo que o peso mostrou em " + tempo(dRet) + ". A conta supõe que você mandou as calorias padrão da última vez: se mudou, ajuste abaixo.") }
  let gp = O.gp || (rumo == "perder" ? (M == 2 || A.nivel == "Avançado" ? 2.2 : 2) : rumo == "ganhar" ? 1.8 : obj == "Saúde e disposição" ? 1.6 : 2); if (idade >= 50) gp = Math.max(1.8, gp); gp = lim(gp, 1.6, 2.2);
  const piso = Math.max(tmb, fo ? 1300 : 1600);
  const fases = [[segue ? "Retomada" : "Teste", "Semanas 1 e 2", segue ? aj[0] : 0], ["Ajuste 1", "Semanas 3 e 4", aj[0]], ["Ajuste 2", "Semana 5 em diante", aj[1]]].map(([n, q, a]) => { let k = manut * (1 + a / 100), baixo = false; if (a < 0 && k < piso) { k = Math.min(manut, piso); baixo = true } k = r10(k); return { n, q, a, k, baixo } }), faixaTxt = l => l[0] == l[1] ? "cerca de " + l[0] : l[0] + " a " + l[1];
  if (!trava && fases.some(f => f.baixo)) al(1, "O corte passaria do gasto de repouso. As calorias foram travadas em " + r10(piso) + ": aumente o gasto em vez de comer menos.");
  const prot = Math.round(gp * ref); let gord = ref; { const m = Math.min(...fases.map(f => f.k)); if ((m - 4 * prot - 9 * gord) / 4 < 1.8 * ref) gord = .8 * ref } gord = Math.round(gord);

  // ---------- treino
  const nv = { "Nunca treinei": 0, "Estou parado(a)": 1, "Iniciante": 1, "Intermediário": 2, "Avançado": 3 }[A.nivel] ?? 1;
  const curto = ["Menos de 6 meses"].includes(A.tempo) && nv >= 2; if (curto) al(1, "Diz ser " + A.nivel.toLowerCase() + " com menos de 6 meses de treino. Volume calculado como iniciante: confira a técnica.");
  const n2 = curto ? 1 : nv, faixa = [[5, 6], [6, 8], [8, 10], [10, 12]][n2], min = { "Até 45 minutos": 45, "Cerca de 1 hora": 60, "Mais de 1 hora": 80 }[A.dura] || 60;
  const cab = { 45: 15, 60: 21, 80: 26 }[min], teto = Math.max(5, Math.floor(cab * dias / 8)), series = [Math.min(faixa[0], teto), Math.min(faixa[1], teto)];
  const formato = dias <= 3 ? seguidos && dias > 1 ? "Dividir os músculos entre os dias seguidos" : "Corpo todo em cada treino" : dias == 4 ? "Superior e inferior, 2 vezes cada" : dias == 5 ? "Superior, inferior e 1 dia de corpo todo ou ponto fraco" : "Empurrar, puxar e pernas, 2 vezes cada", freq = dias <= 3 ? seguidos && dias > 1 ? "1 a 2" : dias : dias == 4 ? 2 : "2 a 3";
  if (dias >= 6 && n2 <= 1) al(1, "Treina " + dias + " vezes, mas está começando. Vale sugerir 3 ou 4 nas primeiras semanas.");
  if (dias == 7) al(1, "Marcou treino nos 7 dias, sem descanso. Mantive, mas vale conversar sobre um dia livre.");
  if (novoD && !O.qd && marc.length < 2) al(1, marc.length ? "Treina só 1 vez (" + DS[marc[0]] + "). Coloquei mais 1 dia como sugestão: " + DS[qd.find(d => d != marc[0])] + "." : "Não treina hoje. Coloquei 2 treinos como sugestão: " + diasTxt + ".");
  if (novoD && dias < 4 && seguidos) al(1, "Os treinos caem em dias seguidos (" + diasTxt + "). Evite repetir o mesmo músculo no dia seguinte.");
  if (series[1] < faixa[0]) al(1, "Com " + dias + (dias == 1 ? " treino de " : " treinos de ") + min + " min cabem cerca de " + series[1] + " séries por músculo. Priorize os exercícios grandes.");
  const andar = trava ? 0 : rumo == "perder" ? 2 : A.trab == "Quase todo sentado(a)" ? 2 : rumo == "ganhar" ? 1 : 2;
  const livres = camNova ? O.cam || andaJa : [2, 6, 5, 3, 0, 1, 4].filter(d => !qd.includes(d)).slice(0, andar);
  const semana = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d, i) => ({ d, t: qd.includes(i) ? "Treino" : livres.includes(i) ? "Caminhada" : "Descanso", mais: camNova && qd.includes(i) && livres.includes(i) ? "+ caminhada" : "", s: qd.includes(i) ? (min == 80 ? "1h15" : min == 60 ? "1 hora" : "45 min") : livres.includes(i) && !camNova ? "30 min" : "" }));
  const ONDE = d => d > 4 ? "no " + DS[d] : "na " + DS[d], notaDias = (!novoD ? "Os dias podem mudar. O que importa é cumprir " + dias + " treinos e não deixar todos seguidos." : O.qd ? "Estes são os dias que sugiro para você. O que importa é cumprir os treinos da semana." : marc.length > 1 ? "Mantive os dias que você já treina: " + diasTxt + "." : marc.length ? "Você treina 1 vez por semana. Minha sugestão é treinar pelo menos 2, por isso coloquei mais um treino " + ONDE(qd.find(d => d != marc[0])) + ". Se outro dia for melhor, pode trocar." : "Para começar, minha sugestão é treinar pelo menos 2 vezes por semana, " + diasTxt + ". Se outros dias forem melhores, pode trocar.") + (camNova && !livres.length && dias < 7 && !trava ? " Se quiser caminhar também, 30 minutos em um dia livre já ajudam." : "");
  const local = { "Em casa": "Halteres, elásticos e peso do corpo resolvem o começo.", "Ao ar livre": "Leve elástico e use barras, bancos e escadas do local.", "Academia do condomínio": "Vou montar com os aparelhos que tiver lá: me mande fotos.", Academia: "Todos os aparelhos disponíveis para evoluir carga." }[A.local] || "";
  const etapas = [
    ["1 e 2", n2 == 0 ? "Aprender os movimentos com carga leve" : n2 == 1 ? (nv == 1 && A.nivel == "Estou parado(a)" ? "Retomar o ritmo com carga leve" : "Firmar a técnica com carga leve a média") : "Conhecer o treino, parando 3 repetições antes do limite", trava ? "Comer nos horários certos" : segue ? "Começar já com as quantidades novas" : "Seguir o guia sem mudar nada, para testar"],
    ["3 e 4", n2 <= 1 ? "Mais uma série nos exercícios principais" : "Subir carga, parando 2 repetições antes do limite", trava ? "Verdura no almoço e na janta" : segue ? "Manter as quantidades e subir a carga" : aj[0] < 0 ? "Diminuir o carboidrato do almoço e do jantar" : aj[0] > 0 ? "Aumentar o carboidrato do almoço e do jantar" : "Manter o guia e caprichar na proteína"],
    ["5 e 6", "Subir carga toda vez que ficar fácil", trava ? "Proteína em todas as refeições" : aj[1] < aj[0] ? "Mais um ajuste leve, se o corpo não mudou" : aj[1] > aj[0] ? "Mais um aumento leve, se o peso não subiu" : "Continuar igual"],
    ["7", n2 >= 2 ? "Semana leve: metade das séries" : "Semana mais leve para recuperar", "Igual, sem relaxar no fim de semana"],
    ["8 a 11", trava ? "Evoluir no seu ritmo, sem dor" : "Buscar suas melhores marcas", trava ? "Manter os hábitos" : "Igual. Se travar por 2 semanas, me avise"],
    ["12", "Comparar com a semana 1", "Nova avaliação e próximo ciclo"]];

  const Np0 = { "Pouca variedade": 1, "Variedade média": 2, "Muita variedade": 3, "Bem simples": 1, "Um pouco de variedade": 2, "Bem variada": 3 }[A.prat] || 2, varia = !!ant && A.vMuda == "Variar um pouco", Npos = varia ? Math.max(2, Np0) : Np0, simples = Npos == 1;

  // ---------- alimentos permitidos
  const fora = new Set(), tira = l => l.forEach(x => fora.add(x)), carnes = ["frango", "patinho", "moida", "lombo", "merluza", "sardinha", "atum"], lacteos = ["leite", "iogurte", "queijo", "whey"];
  const vega = tem("restr", "Sou vegano(a)"), vege = vega || tem("restr", "Sou vegetariano(a)");
  if (vege) tira(carnes); if (vega) tira(["ovo", ...lacteos]); if (tem("restr", "Ovo")) tira(["ovo"]); if (tem("restr", "Glúten")) tira(["pao", "paoi", "macarrao", "aveia"]); if (tem("restr", "Amendoim ou castanhas")) tira(["caju", "para", "amendoim"]); if (tem("restr", "Frutos do mar")) tira(["merluza", "sardinha", "atum"]);
  const zero = tem("restr", "Lactose"); if (zero) tira(["whey"]);
  const livre = [A.nao, outro("restr"), O.tirar].filter(Boolean).join(" ; "), achou = [];
  for (const p in PAL) if (new RegExp("(^|[^a-z])" + p + (p.length > 4 ? "" : "(s|es)?($|[^a-z])")).test(sem(livre))) { tira(PAL[p]); achou.push(p) }
  if (/(^|[^a-z])paes($|[^a-z])/.test(sem(livre))) tira(PAL.pao);
  if (outro("restr")) al(1, "Alergia ou restrição escrita: “" + outro("restr") + "”. " + (achou.length ? "Retirei o que reconheci; confira os rótulos." : "Não reconheci no cardápio: confira item por item."));
  if (["Ovo", "Amendoim ou castanhas", "Frutos do mar"].some(x => tem("restr", x))) al(1, "Alergia marcada: " + lista("restr") + ". Os alimentos foram retirados; confira se já teve reação forte.");
  const ok = l => l.filter(x => F[x] && !fora.has(x)), nova = !!(A.cafeA || A.almA || A.janA), X = (id, ...o) => o.some(x => tem(id, x));
  const janta = X("janA", "Igual ao almoço") ? ["almA", "janA"] : ["janA"], ondeQ = (ids, ...o) => ids.some(i => X(i, ...o)), TUDO = ["cafeA", "almA", "lanA", "janA"];
  const NP = { Frango: ["Frango"], "Carne vermelha": ["Carne vermelha (bife)", "Carne moída"], Ovos: ["Ovos"], Peixe: ["Peixe", "Atum ou sardinha em lata"], "Carne de porco": ["Carne de porco"], "Leite, iogurte e queijo": ["Leite", "Iogurte", "Queijo"] }, NCb = { Arroz: ["Arroz"], Feijão: ["Feijão"], "Pão": ["Pão francês", "Pão integral", "Pão"], "Cuscuz ou tapioca": ["Cuscuz", "Tapioca"], "Batata ou mandioca": ["Batata inglesa", "Batata-doce", "Mandioca"], "Macarrão": ["Macarrão"], Aveia: ["Aveia"], Frutas: ["Banana", "Mamão", "Maçã", "Outras frutas"] };
  const P = x => nova ? ondeQ(TUDO, ...NP[x]) : tem("prot", x), C = x => nova ? ondeQ(TUDO, ...NCb[x]) : tem("carb", x);
  // alimentos marcados em cada refeição, já sem os proibidos
  const LP = [["Frango", "frango"], ["Carne vermelha (bife)", "patinho"], ["Carne moída", "moida"], ["Peixe", "merluza"], ["Carne de porco", "lombo"], ["Atum ou sardinha em lata", "atum"], ["Proteína de soja ou tofu", "pts"], ["Ovos", "ovo"]], LC = [["Arroz", "arroz"], ["Batata inglesa", "binglesa"], ["Batata-doce", "bdoce"], ["Mandioca", "mandioca"], ["Macarrão", "macarrao"], ["Cuscuz", "cuscuz"], ["Tapioca", "tapioca"], ["Pão", "pao"]], LM = [["Pão francês", "pao"], ["Pão integral", "paoi"], ["Cuscuz", "cuscuz"], ["Tapioca", "tapioca"], ["Aveia", "aveia"]], LF = [["Banana", "banana"], ["Mamão", "mamao"], ["Maçã", "maca"], ["Outras frutas", "laranja", "manga", "abacaxi"]], LL = [["Ovos", "ovo"], ["Queijo", "queijo"], ["Iogurte", "iogurte"], ["Leite", "leite"]];
  const cols = (ids, l) => ok(l.filter(x => ondeQ(ids, x[0])).flatMap(x => x.slice(1)));
  const chol = tem("doen", "Colesterol alto");
  let main = ok([...(P("Frango") ? ["frango"] : []), ...(P("Carne vermelha") ? ["patinho"] : []), ...(P("Peixe") ? ["merluza", "sardinha"] : []), ...(P("Carne de porco") ? ["lombo"] : [])]);
  if (vege) main = ok(["pts", ...(P("Ovos") && !chol ? ["ovo"] : []), "tofu"]);
  if (!vege && main.length == 1 && !simples && P("Ovos") && !chol) main.push(...ok(["ovo"])); // omelete no lugar da carne em um dos pratos
  if (!main.length && P("Ovos")) main = ok(["ovo"]);
  if (nova && !vege) main = [...new Set([...cols(["almA"], LP), ...cols(janta, LP)])].filter((k, i, l) => !(k == "ovo" && chol && l.length > 1));
  if (nova && vege) main = ok([...new Set([...cols(["almA", ...janta], LP), "pts"])]).filter(k => !(k == "ovo" && chol));
  if (!main.length) { main = ok(vege ? ["tofu", "pts"] : ["frango", "patinho", "merluza", "lombo", "ovo", "pts", "tofu"]).slice(0, 2); al(1, "Não marcou uma proteína principal que sirva. Usei: " + (main.map(x => F[x].n).join(", ") || "feijão e lentilha") + ".") }
  if (!main.length) main = ["lentilha"];
  const lac = ok(P("Leite, iogurte e queijo") ? ["iogurte", "leite", "queijo"] : []), ovos = P("Ovos") && ok(["ovo"]).length > 0;
  const po = A.whey == "Não quero usar" ? null : vega || zero || fora.has("whey") ? (fora.has("veg") ? null : "veg") : "whey";
  let base = nova ? [...new Set([...cols(["almA"], LC), ...cols(janta, LC)])] : ok([...(C("Arroz") ? ["arroz"] : []), ...(C("Batata ou mandioca") ? ["bdoce", "mandioca"] : []), ...(C("Macarrão") ? ["macarrao"] : []), ...(C("Cuscuz ou tapioca") ? ["cuscuz"] : [])]); if (!base.length) { base = ok(["arroz", "bdoce", "mandioca"]).slice(0, 1); if (!base.length) base = ["mandioca"]; al(1, "Não marcou arroz, massa ou raiz. Usei " + F[base[0]].n.toLowerCase() + " como base.") }
  let feij = ok(C("Feijão") ? ["feijao", "feijaop"] : vege ? ["lentilha", "feijao"] : []);
  let manha = ok([...(C("Pão") ? ["pao"] : []), ...(C("Cuscuz ou tapioca") ? ["cuscuz"] : []), ...(C("Aveia") ? ["aveia"] : [])]);
  let frutas = ok(["banana", "mamao", "maca", "laranja", "morango", "manga", "abacaxi"]); const comeFruta = C("Frutas");
  if (!comeFruta) frutas = frutas.slice(0, 1); const semManha = !manha.length; if (semManha) manha = [ok(["aveia", "bdoce", "mandioca", "arroz"])[0] || base[0]];
  if (!nova && (semManha || !comeFruta)) al(1, "Acrescentei " + [semManha && F[manha[0]].n.toLowerCase(), !comeFruta && frutas[0] && F[frutas[0]].n.toLowerCase()].filter(Boolean).join(" e ") + ", que a pessoa não marcou, para fechar o café da manhã.");
  const gb = ok(["caju", "para", "amendoim"]), verd = ok(A.verd == "Quase nunca" ? ["tomate", "cenoura", "alface", "abobrinha", "brocolis"] : VERDURAS), vg = verd.length ? verd : ["tomate"], oleo = fora.has("azeite") ? null : "azeite";
  // cardápio por refeição: cada lista só tem o que foi marcado para aquela hora
  const usa = l => l.length ? l : null, sg = {
    alm: { p: usa(cols(["almA"], LP).filter(k => main.includes(k))) || main, c: usa(cols(["almA"], LC)) || base, fj: X("almA", "Feijão") },
    jan: { p: usa(cols(janta, LP).filter(k => main.includes(k))) || main, c: usa(cols(janta, LC)) || base, fj: ondeQ(janta, "Feijão") },
    cafe: { c: cols(["cafeA"], LM), f: cols(["cafeA"], LF), p: cols(["cafeA"], LL) }, lan: { c: cols(["lanA"], LM), f: cols(["lanA"], LF), p: cols(["lanA"], LL), g: X("lanA", "Castanhas ou amendoim") } };
  if (varia) for (const k of ["alm", "jan", "cafe", "lan"]) for (const j of ["p", "c", "f"]) { const l = sg[k][j]; if (l && l.length > 1) sg[k][j] = [...l.slice(1), l[0]] } // muda o que aparece primeiro
  sg.mei = { c: [...new Set([...sg.lan.c, ...sg.cafe.c])], f: [...new Set([...sg.lan.f, ...sg.cafe.f])], p: [...new Set([...sg.lan.p, ...sg.cafe.p])].filter(k => k != "ovo"), g: sg.lan.g };
  if (nova && po) { if (A.whey == "Já uso") sg.lan.p.unshift(po); else if (!sg.lan.p.some(k => k != "leite")) sg.lan.p.unshift(po) }
  if (nova && vege && !cols(["almA"], LP).length) al(1, "Vegetariano(a) sem proteína marcada no almoço. Usei proteína de soja.");
  if (nova && !sg.cafe.c.length && !sg.cafe.f.length) { sg.cafe.c = [ok(["pao", "aveia", "cuscuz", "tapioca", "bdoce"])[0] || base[0]]; al(1, "Não marcou carboidrato nem fruta que sirva no café. Usei " + F[sg.cafe.c[0]].n.toLowerCase() + ".") }
  if (nova && !sg.cafe.p.length) al(1, "O café da manhã ficou sem fonte de proteína, porque a pessoa não marcou nenhuma. Vale sugerir ovo, queijo ou iogurte.");
  const semCarne = nova && !vege && !cols(["almA"], LP).some(k => main.includes(k)); if (semCarne) al(1, "A proteína marcada no almoço não pôde ser usada. Confira o almoço.");
  const pedida = O.refs || parseInt(A.refs) || 0, refs = pedida || (rumo == "ganhar" && fases[2].k > 2900 ? 5 : simples && fases[2].k < 1900 ? 3 : 4);

  // ---------- horários
  const H = { Ce: { cafe: "7h30", mei: "10h", alm: "12h30", lan: "16h", jan: "20h", tr: "6h" }, Ma: { cafe: "7h", mei: "11h", alm: "12h30", lan: "16h", jan: "20h", tr: "9h" }, Ta: { cafe: "7h", mei: "9h30", alm: "12h", lan: "17h", jan: "20h30", tr: "15h" }, No: { cafe: "7h", mei: "10h", alm: "12h30", lan: "16h30", jan: "20h30", tr: "18h30" }, Mu: { cafe: "7h", mei: "10h", alm: "12h30", lan: "16h30", jan: "20h", tr: "" } }[(A.hora || "Mu").slice(0, 2)] || {};
  const pre = { Ce: "Se treinar em jejum incomodar, coma uma fruta antes.", Ma: "O café da manhã é a sua refeição antes do treino.", Ta: "O almoço é a sua refeição antes do treino. Espere cerca de 2 a 3 horas.", No: "O lanche da tarde dá energia para o treino" + (refs == 3 ? ": como você faz 3 refeições, coma uma fruta antes se precisar." : "."), Mu: "Como o seu horário muda, coma algo leve de 1 a 2 horas antes de treinar." }[(A.hora || "Mu").slice(0, 2)] || "";
  const slots = refs == 3 ? ["cafe", "alm", "jan"] : refs == 5 ? ["cafe", "mei", "alm", "lan", "jan"] : ["cafe", "alm", "lan", "jan"], NM = { cafe: "Café da manhã", mei: "Lanche da manhã", alm: "Almoço", lan: "Lanche da tarde", jan: "Jantar" };

  // ---------- cardápio: monta o dia e resolve as gramas
  const rd = (k, x) => UN[k] ? Math.max(UN[k] * (k == "pao" ? .5 : 1), Math.round(x / UN[k] / (k == "pao" ? .5 : 1)) * UN[k] * (k == "pao" ? .5 : 1)) : k == "whey" || k == "veg" || k == "caju" || k == "para" || k == "amendoim" ? Math.max(5, r5(x)) : Math.max(10, r5(x));
  const pega = (l, i) => l.length ? l[i % l.length] : null;
  function fixos(i, s, magro) {
    const R = {}, fr = pega(frutas, i), fr2 = pega(frutas, i + 1), FR = { banana: 100, mamao: 180, maca: 130, laranja: 180, morango: 150, manga: 130, abacaxi: 150 }, m = pega(manha, i), cf = [], ot = [];
    const MA = { pao: 100, cuscuz: 180, aveia: 55, bdoce: 200, mandioca: 130, arroz: 160, macarrao: 60 };
    cf.push([m, MA[m] * s]);
    const usaOvo = ovos && !(chol && i % 2), nOvo = magro ? 100 : 150;
    if (m == "aveia" && lac.includes("leite")) cf.push(["leite", 200]);
    if (usaOvo) cf.push(["ovo", (chol ? 100 : nOvo) * Math.min(1.35, Math.max(.7, s))]); else if (lac.includes("queijo") && !magro) cf.push(["queijo", 50 * s]); else if (lac.includes("iogurte")) cf.push(["iogurte", 200]); else if (po) cf.push([po, 25]); else if (main.includes("frango")) cf.push(["frango", 60]); else if (!fora.has("tofu") && vege) cf.push(["tofu", 120]);
    if (fr) cf.push([fr, FR[fr] * s]); R.cafe = cf;
    if (slots.includes("lan")) {
      if (lac.includes("iogurte") && !(po && i % 2)) { ot.push(["iogurte", 220]); if (po && A.whey == "Já uso") ot.push([po, 20]) } else if (po) { ot.push([po, 30]); if (lac.includes("leite")) ot.push(["leite", 200]) } else if (lac.length) ot.push([lac[0], lac[0] == "queijo" ? 50 : 220]); else if (ovos && !chol) ot.push(["ovo", 100]); else if (main[0] != "ovo") ot.push([main[0], main[0] == "tofu" ? 120 : main[0] == "pts" ? 20 : main[0] == "lentilha" ? 120 : 60]);
      const farto = fases[2].k > 2400; if (fr2 && (farto || !simples)) ot.push([fr2, FR[fr2] * s]); if (manha.includes("aveia")) ot.push(["aveia", 35 * s]); else if (ok(["pao"]).length && C("Pão") && s > .6) ot.push(["pao", 50]); else if (!fr2) ot.push([base[0], base[0] == "macarrao" ? 35 : 100 * s]);
      if (gb.length && !magro && (farto || Npos == 3)) ot.push([pega(gb, i), pega(gb, i) == "para" ? 10 : 15 * s]); R.lan = ot }
    if (slots.includes("mei")) { const x = []; if (fr2) x.push([pega(frutas, i + 2), FR[pega(frutas, i + 2)] * s]); if (lac.includes("iogurte")) x.push(["iogurte", 170]); else if (gb.length && !magro) x.push([pega(gb, i + 1), pega(gb, i + 1) == "para" ? 10 : 15]); R.mei = x }
    const f = pega(feij, i), vv = [0, 1, 2, 3].map(j => pega(vg, i * 2 + j)), v = (a, b) => [a].map(k => [k, k == "alface" ? 40 : 90]);
    R.alm = [...(f ? [[f, 120 * s]] : []), ...v(vv[0], vv[1])]; R.jan = [...(f && (Npos == 1 || i % 2 == 0) ? [[f, 120 * s]] : []), ...v(vv[2], vv[3])];
    for (const k in R) { const j = {}; R[k].forEach(([a, b]) => j[a] = (j[a] || 0) + b); R[k] = Object.entries(j).map(([a, b]) => [a, rd(a, b)]) } return R }
  const caBase = { "De manhã ou no almoço": .58, "À noite": .42 }[A.fome] || .5, ca = nova && sg.jan.c.every(k => ["pao", "tapioca"].includes(k)) ? .68 : caBase; // parte do carboidrato que vai para o almoço
  function fixosN(i, s, magro) { // versão por refeição
    const R = {}, FR = { banana: 100, mamao: 180, maca: 130, laranja: 180, manga: 130, abacaxi: 150 }, MA = { pao: 100, paoi: 75, cuscuz: 180, tapioca: 90, aveia: 50, bdoce: 200, mandioca: 130, arroz: 150, binglesa: 250, macarrao: 60 }, farto = fases[2].k > 2400;
    const PG = { ovo: (chol || magro ? 100 : 150) * lim(s, .7, 1.35), queijo: 50 * lim(s, .6, 1.4), iogurte: 200, leite: 200, whey: 30, veg: 30 }, escolhe = (l, n) => { const x = chol && n % 2 ? l.filter(k => k != "ovo") : l, y = magro ? x.filter(k => k != "queijo") : x; return pega(y.length ? y : l, n) };
    const a = [], cc = pega(sg.cafe.c, i), cp = escolhe(sg.cafe.p, i), cfr = pega(sg.cafe.f, i); if (cc) a.push([cc, MA[cc] * s]); if (cp) a.push([cp, PG[cp]]); if (cc == "aveia" && cp != "leite" && sg.cafe.p.includes("leite")) a.push(["leite", 200]); if (cfr) a.push([cfr, FR[cfr] * s * (cc ? 1 : 1.6)]); R.cafe = a;
    if (slots.includes("lan")) { const b = [], lp = escolhe(sg.lan.p, i), lc = pega(sg.lan.c, i), lf = pega(sg.lan.f, i + (sg.lan.f.length > 1 && pega(sg.lan.f, i) == cfr ? 1 : 0)); if (lp) b.push([lp, lp == "ovo" ? 100 : PG[lp]]); if (lc && (farto || !lf || i % 2)) b.push([lc, MA[lc] * .6 * s]); if (lf && (farto || !lc || !(i % 2))) b.push([lf, FR[lf] * s]); const nz = gb.length && sg.lan.g ? pega(gb, i) : null; if (nz && !magro && (farto || Npos == 3 || b.length < 2)) b.push([nz, nz == "para" ? 10 : 15 * s]); if (!b.length) b.push([sg.alm.p[0], sg.alm.p[0] == "pts" ? 20 : 60], [sg.alm.c[0], MA[sg.alm.c[0]] * .6 * s]); R.lan = b }
    if (slots.includes("mei")) { const x = [], mf = pega(sg.mei.f, i + 1), mp = pega(sg.mei.p, i), mc = pega(sg.mei.c, i); if (mf) x.push([mf, FR[mf] * s]); if (mp) x.push([mp, mp == "queijo" ? 30 : 170]); if (!x.length || !mf && mc) x.push([mc || sg.alm.c[0], MA[mc || sg.alm.c[0]] * .5 * s]); R.mei = x }
    const vd = j => { const k = pega(vg, i * 2 + j); return [k, k == "alface" ? 40 : 90] }, fj = (t, n) => t && feij.length ? [[pega(feij, n), 120 * s]] : vege && feij.length ? [[feij[0], 120 * s]] : [];
    R.alm = [...fj(sg.alm.fj, i), vd(0)]; R.jan = [...fj(sg.jan.fj, i), vd(1)];
    for (const k in R) { const j = {}; R[k].forEach(([a, b]) => j[a] = (j[a] || 0) + b); R[k] = Object.entries(j).map(([a, b]) => [a, rd(a, b)]) } return R }
  const MX = { atum: 240, ovo: 200, pts: 75, tofu: 350, lentilha: 300 };
  function dia(i) {
    const dif = (l, k) => { const x = l.filter(a => a != k); return x.length ? x : l }, sec = l => { const x = l.filter(k => !["pao", "tapioca"].includes(k)); return x.length ? x : l };
    const mA = pega(nova ? sg.alm.p : main, i), mJ = nova ? pega(dif(sg.jan.p, mA), i) : pega(main, i + 1), cA = nova ? pega(sg.alm.c, simples ? 0 : i) : base.includes("arroz") && C("Feijão") ? "arroz" : pega(base, i), cJ = nova ? (simples && sg.jan.c.includes(cA) ? cA : pega(dif(sec(sg.jan.c), cA), i)) : Npos == 1 ? cA : pega(base, i + (base.length > 1 && cA == pega(base, i) ? 1 : 0)), alvo = fases[2], T = [prot, Math.max(40, (alvo.k - 4 * prot - 9 * gord) / 4), gord], s0 = lim(alvo.k / 2500, .5, 1.45);
    let best = null;
    for (const magro of [false, true]) for (let s = .4; s <= 1.61; s += .1) {
      const R = (nova ? fixosN : fixos)(i, s, magro), t = tot(Object.values(R).flat()), b = [T[0] - t.p, T[1] - t.c, T[2] - t.f];
      const col = l => ["p", "c", "f"].map(m => l.reduce((a, [k, q]) => a + F[k][m] * q / 100, 0));
      const X = col([[mA, 100 / F[mA].p * 10], [mJ, 100 / F[mJ].p * 10]]), Y = col([[cA, 2000 * ca / F[cA].c], [cJ, 2000 * (1 - ca) / F[cJ].c]]), Z = [0, 0, 2];
      // resolve 3x3 (x: dezenas de g de proteína por prato, y: dezenas de g de carbo por prato, z: g de azeite por prato)
      const d2 = X[0] * Y[1] - X[1] * Y[0]; if (Math.abs(d2) < 1e-6) continue; let x = (b[0] * Y[1] - b[1] * Y[0]) / d2, y = (X[0] * b[1] - X[1] * b[0]) / d2, z = (b[2] - x * X[2] - y * Y[2]) / 2;
      const cap = k => (MX[k] || 230) * F[k].p / 1000, xm = (cap(mA) + cap(mJ)) / 2, pn = Math.max(0, 1 - x) * 3 + Math.max(0, x - xm) * 3 + Math.max(0, 2 - y) * 2 + Math.max(0, y - 11) * 1 + Math.max(0, 3 - z) * .5 + Math.max(0, z - 16) * .25 + Math.abs(s - s0) * .8 + (magro ? .3 : 0);
      if (!best || pn < best.pn) best = { pn, R, x: lim(x, .8, xm), y, z: oleo ? lim(Math.round(z), 3, 20) : 0 } }
    const { R, x, z } = best, lA = (MX[mA] || 230) * F[mA].p / 1000, lJ = (MX[mJ] || 230) * F[mJ].p / 1000, xJ = Math.min(lJ, 2 * x - Math.min(x, lA)), xA = Math.min(lA, 2 * x - xJ), pr = [[mA, xA], [mJ, xJ]].map(([k, q]) => [k, rd(k, q * 1000 / F[k].p)]), fx = tot([...Object.values(R).flat(), ...pr, ...(oleo ? [[oleo, 2 * z]] : [])]).k, un = [[cA, 2 * ca], [cJ, 2 - 2 * ca]].reduce((a, [k, w]) => a + w * 10 / F[k].c * (4 * F[k].p + 4 * F[k].c + 9 * F[k].f), 0);
    const fz = fases.map(f => { const y = lim((f.k - fx) / un, 1, 14), q = (k, w) => rd(k, w * y * 1000 / F[k].c), m = {}, cb = (k, w) => { const g = q(k, w), o = g > ({ pao: 150, tapioca: 160, binglesa: 420 }[k] || 480) ? base.filter(b => b != k && !["pao", "tapioca", "binglesa"].includes(b)).sort((a, b) => F[b].c - F[a].c)[0] || (fora.has("arroz") || k == "arroz" ? null : "arroz") : null; const h = Math.min(g / 2, k == "binglesa" ? 350 : 999); return o ? [[k, rd(k, h)], [o, Math.min(600, rd(o, (g - h) * F[k].c / F[o].c))]] : [[k, Math.min(600, g)]] }; for (const s of slots) m[s] = s == "alm" ? [...cb(cA, 2 * ca), ...soma(R.alm, pr[0]), ...(oleo ? [[oleo, z]] : [])] : s == "jan" ? [...cb(cJ, 2 - 2 * ca), ...soma(R.jan, pr[1]), ...(oleo ? [[oleo, z]] : [])] : R[s]; return m });
    return { ref: fz, var: { alm: cA, jan: cJ }, tot: fz.map(m => tot(Object.values(m).flat())) } }
  const soma = (l, [k, q]) => l.some(a => a[0] == k) ? l.map(a => a[0] == k ? [k, a[1] + q] : a) : [l[0], [k, q], ...l.slice(1)].filter(Boolean);
  const cardapio = Array.from({ length: Npos }, (_, i) => dia(i));
  if (nova && !ondeQ(TUDO, "Arroz") && cardapio.some(c => c.ref.some(m => [...m.alm, ...m.jan].some(x => x[0] == "arroz")))) al(1, "Arroz entrou na sugestão sem ter sido marcado, porque só com o que a pessoa marcou a quantidade ficaria exagerada.");
  if (!trava && cardapio.some(d => Math.abs(d.tot[2].k / fases[2].k - 1) > .07 || d.tot[2].p < 1.45 * ref)) al(1, "Com os alimentos marcados, a sugestão não fecha exatamente a meta. Veja os totais na página de números e complete com uma troca.");
  const nz = k => zero && ["leite", "iogurte", "queijo"].includes(k) ? F[k].n + " sem lactose" : F[k].n;
  const compras = {}; for (let d = 0; d < 7; d++) for (const m of Object.values(cardapio[d % Npos].ref[2])) for (const [k, q] of m) compras[k] = (compras[k] || 0) + q;
  const GP = [["Proteínas", ["frango", "patinho", "moida", "lombo", "merluza", "sardinha", "atum", "ovo", "tofu", "pts", "whey", "veg", "iogurte", "leite", "queijo"]], ["Carboidratos", ["arroz", "arrozi", "feijao", "feijaop", "lentilha", "macarrao", "bdoce", "binglesa", "mandioca", "cuscuz", "tapioca", "pao", "paoi", "aveia"]], ["Frutas e gorduras boas", ["banana", "mamao", "maca", "laranja", "morango", "manga", "abacaxi", "abacate", "azeite", "caju", "para", "amendoim"]], ["Verduras e legumes", VERDURAS]];
  const feira = GP.map(([n, l]) => [n, l.filter(k => compras[k]).map(k => [nz(k), compras[k], k])]).filter(x => x[1].length);
  const trocas = [["Proteína", ok([...main, ...(ovos ? ["ovo"] : []), ...(vege ? ["tofu", "pts", "lentilha"] : [])])], ["Arroz, massas e raízes", ok([...base, ...(tem("restr", "Glúten") || !C("Arroz") ? [] : ["arrozi"])])], ["Café e lanche", nova ? [...new Set([...sg.cafe.c, ...sg.lan.c, ...sg.cafe.p, ...sg.lan.p])] : ok([...manha, ...(C("Pão") ? ["paoi"] : []), ...lac])], ["Frutas", nova && comeFruta ? [...new Set([...sg.cafe.f, ...sg.lan.f])] : comeFruta ? frutas : ok(["banana", "maca", "mamao"])], ["Gorduras boas", ok(["azeite", "abacate", ...gb])], ["Verduras e legumes", verd]].map(([n, l]) => [n, [...new Set(l)].map(nz)]).filter(x => x[1].length > 0);
  const refN = { cafeA: "no café da manhã", almA: "no almoço", lanA: "no lanche", janA: "no jantar" }, extra = [...Object.keys(refN).filter(outro).map(i => "Você também marcou " + outro(i) + " " + refN[i] + ": pode usar no lugar de um alimento parecido."), outro("prot") && "Você também come " + outro("prot") + ": use no lugar da proteína do prato.", outro("carb") && "Você também gosta de " + outro("carb") + ": use no lugar do arroz ou da massa."].filter(Boolean), dica = A.casa == "Restaurante ou lanchonete" ? "No restaurante: pegue uma proteína grelhada do tamanho da sua mão, um carboidrato só (arroz, batata ou massa) e uma salada. Evite fritura e molho branco." : A.casa == "Levo marmita" ? "Na marmita: cozinhe para 3 dias, separe por refeição e congele o que passar disso." : ""; if (extra.length) al(1, "Alimento escrito à mão: " + [outro("prot"), outro("carb"), ...Object.keys(refN).map(outro)].filter(Boolean).join(", ") + ". Entrou como troca, sem conta de gramas.");

  // ---------- trocas com a mesma conta: proteína por proteína, carboidrato por carboidrato
  const CLARA = 3.6, TP = { frango: "p", patinho: "p", lombo: "p", merluza: "p", sardinha: "p", moida: "p", atum: "p", tapioca: "c", ovo: "p", tofu: "p", pts: "p", whey: "p", veg: "p", queijo: "p", arroz: "c", arrozi: "c", bdoce: "c", binglesa: "c", mandioca: "c", macarrao: "c", cuscuz: "c", pao: "c", paoi: "c", aveia: "c", banana: "c", mamao: "c", maca: "c", laranja: "c", morango: "c", manga: "c", abacaxi: "c", azeite: "f", abacate: "f", caju: "f", para: "f", amendoim: "f", leite: "p", iogurte: "p", feijao: "c", feijaop: "c", lentilha: "c" };
  const FRU = ["banana", "maca", "mamao", "laranja", "manga", "morango", "abacaxi"], ovoPode = P("Ovos") && !fora.has("ovo"), maxOvo = chol ? 2 : 4;
  const NC = { frango: "frango", patinho: "carne magra", moida: "carne moída", atum: "atum", lombo: "lombo de porco", merluza: "peixe", sardinha: "sardinha", pts: "proteína de soja", tofu: "tofu" };
  // ovos inteiros até o limite; o que falta vira clara ou um pouco de outra carne
  const ovosPor = (pt, resto) => { const n = Math.min(maxOvo, Math.max(1, Math.round(pt / 6.65))), falta = pt - n * 6.65, on = n + (n > 1 ? " ovos" : " ovo"), cl = Math.round(falta / CLARA); return falta < 3 ? on : cl <= (resto ? 5 : 10) ? on + " e " + cl + (cl > 1 ? " claras" : " clara") : resto ? on + " e " + r5(falta / F[resto].p * 100) + " g de " + NC[resto] : null };
  const eq = (k, g, a) => rd(a, g * F[k][TP[k]] / F[a][TP[k]]);
  function trocar(k, g, slot) { // devolve [[alimento, quantidade]] ou [["texto"]]
    if (k == "azeite") return []; const manhaS = slot != "alm" && slot != "jan", m = TP[k]; let l = [];
    if (nova) { // só o que a pessoa marcou para aquela refeição; sem outra opção marcada, algo comum
      const S = sg[slot], oc = l => l.filter(a => a != k && a != "leite"), pt = g * F[k].p / 100;
      if (FRU.includes(k)) l = (oc(S.f || []).length ? oc(S.f) : ok(FRU).filter(a => a != k)).slice(0, 2);
      else if (["leite", "iogurte"].includes(k)) l = ok([k == "leite" ? "iogurte" : "leite"]);
      else if (["feijao", "feijaop", "lentilha"].includes(k) && !main.includes(k)) return ok([k == "lentilha" ? "feijao" : "lentilha"]).map(a => [a, rd(a, g)]);
      else if (m == "f") l = ok(["caju", "amendoim"]).filter(a => a != k);
      else if (m == "c") { const own = oc(S.c), com = ok(manhaS ? ["pao", "aveia", "cuscuz"] : ["arroz", "bdoce", "mandioca", "macarrao"]).filter(a => a != k); l = (own.length ? own : com).slice(0, 2) }
      else { const own = oc(S.p).filter(a => a != "ovo"), com = own.length ? own : manhaS ? ok(["queijo", "iogurte"]).filter(a => a != k && !fora.has("queijo")) : main.filter(a => a != k && a != "ovo"); const r = com.map(a => [a, eq(k, g, a)]).filter(([a, q]) => q <= ({ queijo: 120, iogurte: 300, tofu: 400 }[a] || 330)).slice(0, k == "ovo" || !ovoPode ? 2 : 1); if (k != "ovo" && ovoPode && pt > 5) { const t = ovosPor(pt, manhaS ? null : S.p.find(x => x != k && NC[x] && !fora.has(x))); if (t) r.push([t]) } return r.filter(x => !fora.has(x[0])) }
      return l.map(a => [a, eq(k, g, a)]).filter(x => !fora.has(x[0]) && x[1] <= 700) }
    if (["leite", "iogurte"].includes(k)) l = ok([k == "leite" ? "iogurte" : "leite"]).map(a => [a, eq(k, g, a)]);
    else if (FRU.includes(k)) l = FRU.filter(a => a != k && !fora.has(a)).slice(0, 2).map(a => [a, eq(k, g, a)]);
    else if (["feijao", "feijaop", "lentilha"].includes(k)) l = ok(["feijao", "lentilha", "feijaop"]).filter(a => a != k).slice(0, 2).map(a => [a, rd(a, g)]);
    else if (m == "f") l = (k == "azeite" ? [] : ok(["caju", "amendoim", "azeite"]).filter(a => a != k).slice(0, 2)).map(a => [a, eq(k, g, a)]);
    else if (m == "c") l = [...new Set(manhaS ? [...manha, ...(C("Pão") ? ["pao"] : []), ...ok(["aveia", "pao", "cuscuz", "bdoce"])] : [...base, ...ok(["bdoce", "mandioca", "macarrao", "arroz"])])].filter(a => a != k).slice(0, 2).map(a => [a, eq(k, g, a)]);
    else { const pt = g * F[k].p / 100, carnes2 = [...new Set([...main, ...(manhaS ? lac.includes("queijo") ? ["queijo"] : [] : [])])].filter(a => a != k && a != "ovo" && TP[a] == "p" && !(manhaS && ["patinho", "lombo", "merluza", "sardinha"].includes(a)));
      if (manhaS && po && k != po) carnes2.unshift(po); if (manhaS && k == po && lac.includes("queijo") && pt < 15) carnes2.unshift("queijo");
      l = carnes2.slice(0, k == "ovo" || !ovoPode ? 2 : 1).map(a => [a, eq(k, g, a)]).filter(([a, q]) => q <= (a == "queijo" ? 120 : a == "tofu" ? 400 : 330));
      if (k != "ovo" && ovoPode) { const t = ovosPor(pt, main.find(x => x != k && NC[x] && !(manhaS && x != "frango"))); if (t) l.push([t]) } }
    return l.filter(x => x.length == 1 || !fora.has(x[0])) } // trava final: nada que foi retirado volta como troca
  const porcoes = [["Proteína", 30, "p", ok([...new Set([...main, ...(vege ? ["tofu", "pts"] : ["frango", "patinho"].filter(x => P({ frango: "Frango", patinho: "Carne vermelha" }[x])))])]).filter(a => TP[a] == "p" && a != "ovo")], ["Carboidrato no almoço e no jantar", 40, "c", ok([...new Set(nova && base.length > 2 ? base : [...base, "arroz", "bdoce", "binglesa", "mandioca", "macarrao"])])], ["Carboidrato no café e no lanche", 30, "c", ok([...new Set(nova && new Set([...sg.cafe.c, ...sg.lan.c]).size > 1 ? [...sg.cafe.c, ...sg.lan.c] : [...manha, "pao", "aveia", "cuscuz"])]).filter(a => ["pao", "paoi", "tapioca", "aveia", "cuscuz", "bdoce", "mandioca", "arroz"].includes(a))], ["Fruta", 20, "c", nova && new Set([...sg.cafe.f, ...sg.lan.f]).size > 1 ? [...new Set([...sg.cafe.f, ...sg.lan.f])] : ok(FRU)], ["Gordura boa", 10, "f", ok(["azeite", "abacate", "caju", "amendoim"])]].map(([n, q, m, l]) => [n, [...l.map(a => [a, UN[a] ? rd(a, q / F[a][m] * 100) : r5(q / F[a][m] * 100)]), ...(n == "Proteína" && ovoPode ? [[ovosPor(30)], ["8 claras"]] : [])]]).map(([n, l]) => [n, l.filter(x => x.length == 1 || !fora.has(x[0]))]).filter(x => x[1].length > 1);

  // ---------- intensidade conforme a frequência
  const novo = n2 <= 1, intens = trava ? ["Leve", "Comece leve, conseguindo conversar durante o exercício. A intensidade só sobe depois da liberação do médico."] :
    novo ? ["Moderada, subindo aos poucos", "Nas primeiras 4 semanas, pare cada série sentindo que ainda faria mais 3 repetições. Depois, chegue mais perto do limite, sempre com boa técnica." + (dias <= 3 ? " Com " + dias + (dias == 1 ? " treino" : " treinos") + " na semana, cada um conta muito." : "")] :
    dias <= 2 ? [dias == 1 ? "Alta no treino da semana" : "Alta nos 2 treinos", "Com poucos treinos na semana, cada um precisa render. Termine as séries com no máximo 1 ou 2 repetições sobrando, descanse bem entre elas e não falte."] :
    dias == 3 ? ["Alta nos 3 treinos", (seguidos ? "Como há treinos em dias seguidos, treine músculos diferentes em cada um. Assim dá para ir forte em todos." : "Com descanso entre os treinos, dá para ir forte em todos.") + " Termine as séries com 1 ou 2 repetições sobrando e tente subir a carga toda semana."] :
    dias == 4 ? ["Alta nos 4 treinos", "Treine forte nos 4 dias, com 1 ou 2 repetições sobrando nos exercícios grandes. O descanso é parte do treino: use os dias livres."] :
    ["Alternada: dias fortes e dias moderados", "Com " + dias + " treinos, não dá para ir ao limite sempre. Faça 3 dias bem fortes e os outros parando 3 repetições antes do limite, para recuperar."];

  // ---------- hábitos, do mais urgente para o menos
  const agua = r5(lim(peso * 3.5, 180, 400)) / 100, hab = [];
  if (A.sono == "Menos de 5 horas" || A.sono == "De 5 a 6 horas") hab.push(["Sono", "Durma 30 minutos mais cedo nesta semana. A meta é de 7 a 9 horas: é no sono que o músculo se recupera."]);
  if (A.agua != "Mais de 2 litros") hab.push(["Água", "Ande com uma garrafa e suba aos poucos" + (trava ? "." : ", até cerca de " + agua.toFixed(1).replace(".", ",") + " litros por dia.")]);
  if (A.alc == "Todo fim de semana" || A.alc == "Mais de 2 vezes por semana") hab.push(["Álcool", "Escolha menos dias e menos doses. O álcool tem muita caloria e atrapalha o sono e a recuperação."]);
  if (A.doce == "Quase todo dia") hab.push(["Doces", "Deixe doce e refrigerante para 2 dias na semana. No resto, troque por fruta e bebida sem açúcar."]);
  if (A.verd != "Todo dia") hab.push(["Verduras", A.verd == "Quase nunca" ? "Comece com uma verdura que você aceita bem, só no almoço. Na outra semana, coloque também na janta." : "Coloque uma verdura no almoço e outra na janta, todos os dias."]);
  if (A.trab == "Quase todo sentado(a)") hab.push(["Movimento", "Levante a cada hora e ande um pouco. Parece pouco, mas soma no fim do dia."]);
  if (!comeFruta) hab.push(["Frutas", "Tente uma fruta por dia. Banana e maçã são fáceis de levar."]);
  if (hab.length < 3) hab.push(["Constância", "Você já tem bons hábitos. Mantenha a rotina também no fim de semana."]);
  const prato = trava || rumo == "manter" ? [50, 25, 25] : rumo == "perder" ? [50, 27, 23] : [34, 28, 38];
  if (A.verd == "Quase nunca" && !trava && rumo != "ganhar") prato.splice(0, 3, 40, 30, 30);

  // ---------- diário de decisões: cada pergunta e o que ela mudou
  const sinal = a => (a > 0 ? "+" : "") + a + "%", met = trava ? "Metas não aplicadas por causa dos alertas" : null;
  D("Sexo", A.sexo, "Entra na conta do gasto de calorias"); D("Idade", idade + " anos", idade < 18 ? "Metas travadas" : idade >= 60 ? "Corte máximo de 5% e proteína de pelo menos 1,8 g/kg" : idade >= 50 ? "Gasto um pouco menor e proteína de pelo menos 1,8 g/kg" : "Entra na conta do gasto de calorias");
  D("Peso e altura", A.peso + " kg, " + alt + " cm", "Gasto em repouso (TMB) de " + r10(tmb) + " kcal. IMC " + imc.toFixed(1).replace(".", ",") + (imc > 30 ? ". Proteína sobre peso de referência de " + Math.round(ref) + " kg" : ""));
  D("Cintura", cint ? cint + " cm" : "não informou", A.gordM ? "Usei o percentual que a pessoa informou" : rfm == null ? "Conta feita sem a medida" : "Gordura estimada em " + Math.round(rfm) + "%. Entra no gasto em repouso"); if (A.gordM) D("Percentual de gordura", A.gordM + "%" + (A.gordQ ? ", " + A.gordQ.toLowerCase() : ""), "Entra no gasto em repouso"); if (!ant) D("Peso nos últimos meses", A.tend, tend == 1 ? "Sem correção" : "Manutenção corrigida em " + (tend > 1 ? "+3%" : "-3%")); D("Outra atividade", A.outra, extraAt ? "Gasto diário maior" : "Sem acréscimo"); D("Hora de mais fome", A.fome, "Carboidrato: " + Math.round(ca * 100) + "% no almoço e " + Math.round((1 - ca) * 100) + "% no jantar"); D("Doce e refrigerante", A.doce, A.doce == "Quase todo dia" ? "Virou hábito prioritário" : "Sem mudança"); D("Onde almoça", A.casa, A.casa == "Em casa" ? "Sem mudança" : "Dica específica no PDF");
  D("Objetivo", obj, met || "Calorias em " + sinal(aj[0]) + " e depois " + sinal(aj[1])); D("Músculo e gordura", A.musculo + ", " + String(A.gordura).toLowerCase() + (A.onde?.length ? " (" + A.onde.join(", ").toLowerCase() + ")" : ""), "Perfil: " + perfil + ". Define o tamanho do ajuste");
  D("Nível e tempo", (A.nivel || "-") + (A.tempo && A.nivel != "Nunca treinei" ? ", " + A.tempo.toLowerCase() : ""), faixaTxt(series) + " séries por músculo na semana"); D("Dias de treino", novoD ? A.treina == "Sim" ? lista("diasT") : "Não treina" : dias, "Usa: " + diasTxt + ". " + formato + ". Intensidade: " + intens[0].toLowerCase()); if (camNova) D("Caminhada", lista("camin") || "Não marcou", livres.length ? "Dias mantidos na semana" : "Só um convite no PDF"); D("Horário", A.hora, "Horários das refeições em volta do treino"); D("Tempo por treino", A.dura, "Cerca de " + cab + " séries por sessão"); D("Local", A.local, local);
  D("Refeições", A.refs, refs + " refeições" + (pedida ? "" : ", escolhidas pelo sistema")); D("Variedade", A.prat, Npos + (Npos > 1 ? " sugestões alternadas" : " sugestão única")); if (nova) { const nm = l => [...new Set(l)].map(k => F[k].n.toLowerCase()).join(", ") || "nada marcado que sirva"; D("Café da manhã", lista("cafeA"), "Usa: " + nm(cardapio.flatMap(c => c.ref[0].cafe.map(x => x[0])))); D("Almoço", lista("almA"), "Usa: " + nm(cardapio.flatMap(c => c.ref[0].alm.map(x => x[0])))); if (slots.includes("lan")) D("Lanche", lista("lanA"), "Usa: " + nm(cardapio.flatMap(c => c.ref[0].lan.map(x => x[0])))); D("Jantar", lista("janA"), "Usa: " + nm(cardapio.flatMap(c => c.ref[0].jan.map(x => x[0])))) } else { D("Proteínas", lista("prot"), "Pratos com " + [...new Set([...main])].slice(0, 4).map(k => F[k].n.toLowerCase()).join(", ")); D("Carboidratos", lista("carb"), "Base: " + base.slice(0, 4).map(k => F[k].n.toLowerCase()).join(", ")); }
  D("Verduras", A.verd, A.verd == "Quase nunca" ? "Só as mais fáceis de aceitar" : "Duas por prato"); D("Whey", A.whey, po ? "Pode entrar no lanche" : A.whey == "Não quero usar" ? "Não entra" : "Não serve para as restrições"); D("Restrição", lista("restr"), fora.size ? "Retirados: " + [...fora].map(k => F[k]?.n.toLowerCase()).filter(Boolean).join(", ") : zero ? "Versões sem lactose" : "Nada retirado"); D("Não come", A.nao, A.nao ? (achou.length ? "Retirado: " + achou.join(", ") : "Não reconhecido: confira") : "Nada retirado");
  if (A.camMin) D("Tempo de caminhada", A.camMin, "Entra no gasto do dia"); D("Trabalho", A.trab4 || A.trab, "Fator de atividade " + ativ.toFixed(2).replace(".", ",") + " e caminhadas: " + livres.length); D("Sono, água, álcool", [A.sono, A.agua, A.alc].join(", "), "Hábitos prioritários: " + hab.slice(0, 3).map(h => h[0].toLowerCase()).join(", ")); D("Dor ou lesão", lista("dor"), dores.length || outro("dor") ? "Cuidados no PDF" : "Sem restrição"); D("Saúde", [lista("doen"), A.parq == "Sim" ? "dor no peito ou tontura" : "", A.rem == "Sim" ? "remédio: " + (A.quais || "?") : "", A.grav && A.grav != "Não" ? A.grav.toLowerCase() : ""].filter(Boolean).join(", "), trava ? "Metas em números travadas" : A.rem == "Sim" || lista("doen") != "Não tenho" ? "Veja os alertas" : "Sem alerta"); if ((A.obs || "").trim()) { D("Observação", A.obs.trim(), "Leia antes de mandar"); al(1, "Deixou uma observação: “" + A.obs.trim() + "”") }
  if (livre && A.nao && !achou.length) al(1, "Escreveu que não come “" + A.nao + "” e não reconheci. Confira o cardápio.");
  if (ant) { D("Rotina", lista("vRot"), "Só o que mudou foi perguntado de novo"); D("Seguiu a sugestão", lista("vSeg") == "-" ? "-" : A.vSeg, corrigiu ? "Manutenção corrigida em " + (corrigiu > 0 ? "+" : "") + corrigiu + " kcal" : "Sem correção pelo peso"); D("O que atrapalhou", lista("vDif"), "Dicas na página de evolução"); D("Alimentos agora", A.vMuda, varia ? "Trocou a ordem dos alimentos marcados" : "Usa os marcados") }
  alertas.sort((a, b) => b.n - a.n);
  const sai = { nome, primeiro: nome.split(" ")[0], fone: String(A.fone || ""), email: String(A.email || ""), quer: String(A.quer || ""), fo, idade, peso, alt, imc, obj, objetivo: obj == "Os dois: reduzir gordura e ganhar massa" ? "Reduzir gordura e ganhar massa muscular" : obj, perfil, direcao, localizada: G == 1 ? A.onde || [] : [], trava, alertas, dec, cuidados, rumo, aj, manut, kV: r10(kV), kM: r10(kM), kkg, gp, ref, prot, gord, fases, dias, min, semana, formato, freq, series: faixaTxt(series), cab, local, etapas, refs, slots, NM, H, pre, cardapio, Npos, feira, trocas, extra, hab, prato, agua, nz, fora: [...fora], obs: (A.obs || "").trim(), recado: O.recado || "", caminhadas: livres.length, camNova, cam: livres, qd, diasTxt, diasCam: livres.length ? junta([...livres].sort().map(i => DS[i])) : "Não caminha hoje", notaDias, n2, trocar, porcoes, intens, dica, tmb: r10(tmb), rfm, gramas: !trava && O.gramas !== false, gMed, corrigiu, segue, varia };
  if (ant) { sai.ev = evolui(Hs, p0, sai); sai.antes = p0; const e = sai.ev;
    if (e.rapido) al(1, "Perdeu peso rápido: " + String(Math.abs(e.dp)).replace(".", ",") + " kg em " + e.tempo + ". Confira se está comendo o suficiente e se está bem de saúde.");
    if (dRet != null && dRet < 14) al(1, "Só " + dRet + (dRet == 1 ? " dia" : " dias") + " entre as avaliações. É pouco para comparar: água e comida mudam o peso mais do que isso.");
    if (alt != num(ant.altura) && num(ant.altura)) al(1, "A altura mudou de " + ant.altura + " para " + A.altura + " cm. Confira qual é a certa.");
    if (dRet == null) al(1, "A avaliação anterior não tem data. O comparativo saiu sem o tempo entre as duas.") ; alertas.sort((a, b) => b.n - a.n) }
  return sai;
}
// respostas <-> endereço do link de revisão (ficam depois do #, que não é enviado a nenhum servidor)
export const empacota = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const abre = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
