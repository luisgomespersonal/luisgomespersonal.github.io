// Perguntas do quiz e o código curto que vai no link do WhatsApp.
// Para não quebrar links antigos: acrescente perguntas e opções sempre no FIM das listas, ou troque o "1" da versão.
const SEC=["Você","Seu corpo","Seu treino","Sua comida","Sua rotina","Sua saúde"];
// t: txt | tel | num | um (escolhe 1) | var (várias) | area ; se: só aparece quando a condição vale
const Q=[
{s:0,id:"nome",r:"Nome completo",p:"Qual é o seu nome completo?",t:"txt",ac:"name"},
{s:0,id:"fone",r:"WhatsApp",p:"Qual é o seu WhatsApp?",d:"Com DDD, para eu te devolver as orientações. Ao continuar, seu nome, e-mail e WhatsApp ficam com o Luis Gomes.",t:"tel"},
{s:0,id:"sexo",r:"Sexo",p:"Qual é o seu sexo?",t:"um",o:["Mulher","Homem"]},
{s:0,id:"idade",r:"Idade",p:"Quantos anos você tem?",t:"num",u:"anos",min:12,max:95},
{s:0,id:"resp",r:"Responsável",p:"Qual é o nome do seu responsável?",d:"Como você é menor de 18 anos, responda junto com ele.",t:"txt",se:a=>+a.idade<18},
{s:0,id:"peso",r:"Peso",p:"Quanto você pesa?",d:"Pode ser aproximado.",t:"num",u:"kg",min:30,max:300,dec:1},
{s:0,id:"altura",r:"Altura",p:"Qual é a sua altura?",d:"Em centímetros. Exemplo: 1,70 m é 170.",t:"num",u:"cm",min:120,max:220},
{s:0,id:"cintura",r:"Cintura",p:"Quanto mede a sua cintura?",d:"Passe a fita na altura do umbigo, sem apertar. Ajuda a estimar a sua gordura. Se não tiver fita, é só continuar.",t:"num",u:"cm",min:50,max:200,opt:1},
{s:0,id:"tend",r:"Peso nos últimos meses",p:"Nos últimos 3 meses, o seu peso...",t:"um",o:["Ficou igual","Subiu","Desceu"]},
{s:1,id:"objetivo",r:"Objetivo",p:"O que você mais quer agora?",t:"um",o:["Reduzir gordura",["Ganhar massa muscular","Também para quem quer ganhar peso"],"Os dois: reduzir gordura e ganhar massa","Saúde e disposição"]},
{s:1,id:"musculo",r:"Músculo",p:"Quanto músculo você sente que tem?",d:"Pense só no músculo. A gordura vem na próxima.",t:"um",o:[["Pouco músculo","Braços e pernas finos ou sem firmeza"],["Músculo mediano","Já tem alguma forma"],["Muito músculo","Todo mundo percebe que você treina"]]},
{s:1,id:"gordura",r:"Gordura",p:"E de gordura, como você se vê?",t:"um",o:[["Pouca gordura","Corpo mais seco"],["Gordura localizada","Só em algumas regiões"],["Muita gordura","No corpo todo"]]},
{s:1,id:"onde",r:"Onde tem gordura",p:"Em quais regiões?",t:"var",o:["Barriga","Lateral da cintura","Costas","Braços","Quadril e glúteos","Coxas","Peito"],se:a=>a.gordura=="Gordura localizada"},
{s:2,id:"nivel",r:"Nível de treino",p:"Qual opção combina mais com você?",t:"um",of:a=>a.treina=="Não"?["Nunca treinei","Estou parado(a)"]:a.treina=="Sim"?["Iniciante","Intermediário","Avançado"]:null,o:[["Nunca treinei",""],["Estou parado(a)","Já treinei, mas parei"],["Iniciante","Treino há pouco tempo"],["Intermediário","Treino direto e conheço os exercícios"],["Avançado","Anos de treino sem parar"]]},
{s:2,id:"tempo",r:"Tempo de treino",p:"Somando tudo, quanto tempo você já treinou?",t:"um",o:["Menos de 6 meses","De 6 meses a 2 anos","De 2 a 5 anos","De 5 a 10 anos","Mais de 10 anos"],se:a=>a.nivel!="Nunca treinei"},
{s:2,velha:1,se:a=>false,id:"dias",r:"Dias por semana",p:"Quantos dias por semana você consegue treinar?",d:"Conte só o que dá para cumprir até em semana corrida.",t:"um",n:1,o:["2","3","4","5","6"]},
{s:2,id:"hora",r:"Horário do treino",p:"Em que horário você treina ou quer treinar?",t:"um",o:["Cedo, das 5h às 8h","Manhã, das 8h às 12h","Tarde, das 12h às 18h","Noite, depois das 18h","Muda todo dia"]},
{s:2,id:"dura",r:"Tempo por treino",p:"Quanto tempo você tem para cada treino?",t:"um",o:["Até 45 minutos","Cerca de 1 hora","Mais de 1 hora"]},
{s:2,id:"outra",r:"Outra atividade",p:"Você faz outra atividade física?",d:"Sem contar musculação e caminhada. Exemplos: corrida, futebol, bicicleta, luta, dança...",t:"um",o:["Não faço","1 ou 2 vezes por semana","3 vezes ou mais por semana"]},
{s:2,id:"local",r:"Local",p:"Onde você vai treinar?",t:"um",o:["Academia","Academia do condomínio","Em casa","Ao ar livre"]},
{s:3,id:"refs",r:"Refeições por dia",p:"Quantas refeições por dia você quer fazer?",t:"um",o:[["3 refeições","Café, almoço e janta"],["4 refeições","Com um lanche à tarde"],["5 refeições","Porções menores, mais vezes"],["Você me indica",""]]},
{s:3,id:"prat",r:"Variedade de comida",p:"Quanta variedade você quer na alimentação?",d:"Quanto menos variedade, menos trabalho para comprar e cozinhar.",t:"um",o:[["Pouca variedade","Uma proteína e um carboidrato por refeição, quase igual todo dia"],["Variedade média","Duas sugestões para alternar na semana"],["Muita variedade","Três sugestões, com proteínas e carboidratos diferentes"]]},
{s:3,velha:1,se:a=>false,id:"prot",r:"Proteínas que come",p:"Quais destes você come numa boa?",t:"var",o:["Frango","Carne vermelha","Ovos","Peixe","Carne de porco","Leite, iogurte e queijo"],x:1},
{s:3,velha:1,se:a=>false,id:"carb",r:"Carboidratos que come",p:"E destes, quais você quer no dia a dia?",t:"var",o:["Arroz","Feijão","Pão","Cuscuz ou tapioca","Batata ou mandioca","Macarrão","Aveia","Frutas"],x:1},
{s:3,id:"fome",r:"Mais fome",p:"Em que hora do dia você sente mais fome?",t:"um",o:["De manhã ou no almoço","À tarde","À noite","Igual o dia todo"]},
{s:3,id:"doce",r:"Doce e refrigerante",p:"Com que frequência você come doce ou toma refrigerante?",t:"um",o:["Quase nunca","1 a 3 vezes por semana","Quase todo dia"]},
{s:3,id:"casa",r:"Onde almoça",p:"Onde você almoça na maioria dos dias?",t:"um",o:["Em casa","Levo marmita","Restaurante ou lanchonete"]},
{s:3,id:"verd",r:"Verduras e legumes",p:"Você come verduras e legumes?",t:"um",o:["Todo dia","Às vezes","Quase nunca"]},
{s:3,id:"whey",r:"Whey",p:"Você usa whey protein?",t:"um",o:["Já uso","Não uso, mas topo usar","Não quero usar"]},
{s:3,id:"restr",r:"Alergia ou restrição",p:"Tem alergia ou restrição com comida?",t:"var",o:["Não tenho","Lactose","Glúten","Ovo","Amendoim ou castanhas","Frutos do mar","Sou vegetariano(a)","Sou vegano(a)"],x:1},
{s:3,id:"nao",r:"Não come",p:"Tem alguma comida que você não come de jeito nenhum?",t:"area",opt:1,ph:"Exemplo: fígado, jiló"},
{s:4,velha:1,se:a=>false,id:"trab",r:"Trabalho",p:"Como é o seu dia de trabalho ou estudo?",t:"um",o:["Quase todo sentado(a)","Boa parte em pé ou andando","Trabalho pesado"]},
{s:4,id:"sono",r:"Sono",p:"Quantas horas você dorme por noite?",t:"um",o:["Menos de 5 horas","De 5 a 6 horas","De 7 a 8 horas","Mais de 8 horas"]},
{s:4,id:"agua",r:"Água",p:"Quanta água você bebe por dia?",t:"um",o:["Menos de 1 litro","De 1 a 2 litros","Mais de 2 litros"]},
{s:4,id:"alc",r:"Bebida alcoólica",p:"Você bebe álcool?",t:"um",o:["Não bebo","De vez em quando","Todo fim de semana","Mais de 2 vezes por semana"]},
{s:5,id:"dor",r:"Dor ou lesão",p:"Sente dor ou tem lesão em algum lugar?",t:"var",o:["Não tenho","Ombro","Coluna ou lombar","Joelho","Quadril","Punho ou cotovelo","Tornozelo ou pé"],x:1},
{s:5,id:"doen",r:"Problema de saúde",p:"Tem algum problema de saúde?",t:"var",o:["Não tenho","Pressão alta","Diabetes","Colesterol alto","Coração","Rins","Tireoide","Asma"],x:1},
{s:5,id:"parq",r:"Dor no peito ou tontura",p:"Já sentiu dor no peito, tontura ou desmaio fazendo esforço?",t:"um",o:["Não","Sim"]},
{s:5,id:"rem",r:"Usa remédio",p:"Toma algum remédio todo dia?",t:"um",o:["Não","Sim"]},
{s:5,id:"quais",r:"Quais remédios",p:"Quais remédios?",t:"area",ph:"Escreva os nomes",se:a=>a.rem=="Sim"},
{s:5,id:"grav",r:"Gravidez",p:"Você está grávida ou amamentando?",t:"um",o:["Não","Estou grávida","Estou amamentando"],se:a=>a.sexo=="Mulher"},
{s:5,id:"obs",r:"Observação",p:"Quer me contar mais alguma coisa?",d:"Rotina, dificuldade, algo que já tentou. Se não quiser, é só continuar.",t:"area",opt:1},
// uma pergunta por refeição: só entra no plano o que a pessoa já tem fácil. "dep" diz depois de qual pergunta ela aparece
{s:3,dep:"prat",g2:1,id:"cafeA",r:"Café da manhã",p:"No café da manhã, o que é mais fácil você ter?",d:"Marque o que você já costuma comprar ou ter em casa.",t:"var",o:["Ovos", "Pão francês", "Pão integral", "Cuscuz", "Tapioca", "Aveia", "Leite", "Iogurte", "Queijo", "Banana", "Mamão", "Maçã", "Outras frutas"],x:1},
{s:3,dep:"prat",g2:1,id:"almA",r:"Almoço",p:"E no almoço, o que é mais fácil você ter?",d:"Marque pelo menos uma carne, ovo ou soja, e um acompanhamento.",t:"var",o:["Frango", "Carne vermelha (bife)", "Carne moída", "Ovos", "Peixe", "Carne de porco", "Atum ou sardinha em lata", "Proteína de soja ou tofu", "Arroz", "Feijão", "Batata inglesa", "Batata-doce", "Mandioca", "Macarrão", "Cuscuz"],x:1},
{s:3,dep:"prat",g2:1,id:"lanA",r:"Lanche",p:"E no lanche, o que é mais fácil você ter?",d:"Pense no que dá para levar ou preparar rápido.",t:"var",o:["Banana", "Maçã", "Mamão", "Outras frutas", "Iogurte", "Leite", "Queijo", "Ovos", "Pão francês", "Pão integral", "Cuscuz", "Tapioca", "Aveia", "Castanhas ou amendoim"],x:1,se:a=>a.refs!="3 refeições"},
{s:3,dep:"prat",g2:1,id:"janA",r:"Jantar",p:"E no jantar?",d:"Se você janta o mesmo que almoça, marque só a primeira.",t:"var",o:["Igual ao almoço", "Frango", "Carne vermelha (bife)", "Carne moída", "Ovos", "Peixe", "Carne de porco", "Atum ou sardinha em lata", "Proteína de soja ou tofu", "Arroz", "Feijão", "Batata inglesa", "Batata-doce", "Mandioca", "Macarrão", "Cuscuz", "Pão", "Tapioca"],x:1},
// dias reais de treino e de caminhada (a antiga "dias" só dizia quantos)
{s:2,dep:"onde",id:"treina",r:"Treina musculação",p:"Você treina musculação hoje?",t:"um",o:["Sim","Não"]},
{s:2,dep:"dias",g2:1,id:"diasT",r:"Dias de treino",p:"Em quais dias você treina musculação?",d:"Marque os dias em que você já costuma treinar.",t:"var",o:["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"],se:a=>a.treina=="Sim"},
{s:2,dep:"dura",g2:1,opt:1,id:"camin",r:"Dias de caminhada",p:"Em quais dias você caminha?",d:"Se você não tem o hábito de caminhar, não marque nada e toque em Continuar.",t:"var",o:["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"]},
// contato (lead): aparece logo no começo
{s:0,dep:"nome",lead:1,id:"email",r:"E-mail",p:"Qual é o seu melhor e-mail?",t:"mail",ac:"email"},
{s:0,velha:1,se:a=>false,id:"quer",r:"Aceita contato",p:"Posso te chamar para falar sobre consultoria de treino?",d:"Você recebe suas sugestões do mesmo jeito se marcar não.",t:"um",o:["Sim, pode chamar","Não, só quero as sugestões"]},
// mais precisão no gasto do dia, sem conta nem medida difícil
{s:4,dep:"trab",lead:1,id:"trab4",r:"Trabalho",p:"Como é o seu dia de trabalho ou estudo?",t:"um",o:["Quase todo sentado(a)","Em pé, quase parado(a)","Andando boa parte do dia","Trabalho pesado"]},
{s:2,dep:"dura",lead:1,id:"camMin",r:"Tempo de caminhada",p:"Quanto tempo dura cada caminhada?",t:"um",o:["Até 20 minutos","De 20 a 40 minutos","De 40 minutos a 1 hora","Mais de 1 hora"],se:a=>(a.camin||[]).length>0},
{s:0,dep:"cintura",lead:1,opt:1,id:"gordM",r:"Percentual de gordura",p:"Você sabe o seu percentual de gordura atual?",d:"Se sabe, escreva aqui. Se não, é só tocar em Continuar sem escrever nada.",t:"num",u:"%",min:3,max:65,dec:1},
{s:0,dep:"cintura",lead:1,id:"gordQ",r:"Como mediu a gordura",p:"Como esse percentual foi medido?",t:"um",o:["Dobras, com adipômetro","Balança ou bioimpedância","DEXA","Não sei"],se:a=>!!a.gordM},
// controle interno: data (aaaammdd) e marca de segunda avaliação
{s:0,velha:1,se:a=>false,id:"quando",r:"Data",p:"",t:"txt"},
{s:0,velha:1,se:a=>false,id:"volta",r:"Segunda avaliação",p:"",t:"txt"},
// só para quem já fez a avaliação antes (a ordem está em VOLTA)
{s:1,vo:1,id:"vTreino",r:"Treino desde a última vez",p:"Que bom te ver de novo! Como foi o seu treino desde a última avaliação?",t:"um",o:["Treinei melhor","Treinei igual","Treinei menos","Quase parei"]},
{s:1,vo:1,id:"vForca",r:"Força",p:"E a sua força nos exercícios?",t:"um",o:["Aumentou","Ficou igual","Diminuiu","Não sei dizer"]},
{s:1,vo:1,id:"vMusc",r:"Massa muscular",p:"Você sente que ganhou massa muscular?",t:"um",o:["Sim, ganhei","Não mudou","Acho que perdi"]},
{s:1,vo:1,id:"vGord",r:"Gordura",p:"E a gordura do corpo, o que você sente?",t:"um",o:["Diminuiu","Ficou igual","Aumentou"]},
{s:1,vo:1,id:"vRoupa",r:"Roupas na cintura",p:"Como as suas roupas estão na cintura?",t:"um",o:["Mais folgadas","Do mesmo jeito","Mais apertadas"]},
{s:1,vo:1,id:"vDisp",r:"Disposição",p:"E a sua disposição no dia a dia?",t:"um",o:["Melhorou","Ficou igual","Piorou"]},
{s:2,vo:1,id:"vRot",nx:"Nada mudou",r:"O que mudou na rotina",p:"O que mudou na sua rotina?",d:"Só vou perguntar de novo o que mudou.",t:"var",o:["Nada mudou","Dias ou horário de treino","Caminhada","Trabalho ou estudo"]},
{s:3,vo:1,id:"vSeg",r:"Sugestão alimentar",p:"Nesse tempo, você seguiu a sugestão alimentar?",d:"Pode ser sincero(a). É isso que me ajuda a acertar agora.",t:"um",o:["Segui quase sempre","Segui mais ou menos","Segui pouco","Não segui"]},
{s:3,vo:1,id:"vDif",nx:"Nada atrapalhou",r:"O que atrapalhou",p:"O que mais atrapalhou?",t:"var",o:["Nada atrapalhou","Senti fome","Falta de tempo","Enjoei da comida","Fim de semana","Doce ou bebida","Dinheiro"],x:1},
{s:3,vo:1,id:"vQtd",r:"Quantidade de comida",p:"A quantidade de comida foi...",t:"um",o:["Pouca, passei fome","Na medida","Demais, sobrou"],se:a=>a.vSeg!="Não segui"},
{s:3,vo:1,id:"vMuda",r:"Alimentos agora",p:"E agora, o que você prefere?",t:"um",o:[["Manter os mesmos alimentos",""],["Variar um pouco","Uso outros que você já marcou"],["Escolher tudo de novo","Você marca os alimentos de cada refeição"]]},
{s:5,vo:1,id:"vSau",nx:"Nada mudou",r:"O que mudou na saúde",p:"Alguma coisa mudou na sua saúde?",t:"var",o:["Nada mudou","Dor ou lesão","Problema de saúde","Remédio","Gravidez ou amamentação"]}
];
const SECV=["Você","Desde a última vez","Seu treino","Sua comida","Seu corpo","Sua saúde"];
// quem volta responde só o que pode ter mudado; o resto vem da avaliação anterior
const VOLTA = a => { const tem = (k, x) => (a[k] || []).includes(x), r = x => tem("vRot", x), z = x => tem("vSau", x), nv = a.vMuda == "Escolher tudo de novo", Z = [];
  const p = (s, id, ok = true, o = {}) => { if (ok) Z.push({ ...Q.find(q => q.id == id), ...o, s }) };
  if (!a._ant) for (const i of ["nome", "email", "fone"]) p(0, i);
  for (const i of ["vTreino", "vForca", "vMusc", "vGord", "vRoupa", "vDisp"]) p(1, i);
  p(2, "vRot"); const t = r("Dias ou horário de treino"); p(2, "treina", t); p(2, "diasT", t && a.treina == "Sim"); p(2, "hora", t); p(2, "dura", t); p(2, "camin", r("Caminhada")); p(2, "camMin", r("Caminhada") && (a.camin || []).length > 0); p(2, "trab4", r("Trabalho ou estudo"));
  p(3, "vSeg"); p(3, "vDif"); p(3, "vQtd", a.vSeg != "Não segui"); p(3, "vMuda"); p(3, "cafeA", nv); p(3, "almA", nv); p(3, "lanA", nv, { opt: 1, d: "Se você não faz lanche, é só continuar." }); p(3, "janA", nv);
  p(4, "peso", true, { p: "Qual é o seu peso agora?" }); p(4, "cintura", true, { p: "E a sua cintura agora?" }); p(4, "gordM"); p(4, "gordQ", !!a.gordM); p(4, "objetivo", true, { p: "O que você mais quer daqui para frente?" });
  p(5, "vSau"); p(5, "dor", z("Dor ou lesão")); p(5, "doen", z("Problema de saúde")); p(5, "rem", z("Remédio")); p(5, "quais", z("Remédio") && a.rem == "Sim"); p(5, "grav", z("Gravidez ou amamentação")); p(5, "parq", true, { p: "Desde a última vez, sentiu dor no peito, tontura ou desmaio fazendo esforço?" }); p(5, "obs"); return Z };
const VISTAS = a => { if (a.volta) return VOLTA(a); const f = q => q.dep ? Q.findIndex(x => x.id == q.dep) + .5 : Q.indexOf(q); return Q.filter(q => !q.velha && !q.vo && (!q.se || q.se(a))).sort((x, y) => f(x) - f(y)) }; // ordem na tela
const BASICO = (id, v) => id != "almA" || !v || !v.length || (v.some(x => ["Frango", "Carne vermelha (bife)", "Carne moída", "Ovos", "Peixe", "Carne de porco", "Atum ou sardinha em lata", "Proteína de soja ou tofu"].includes(x)) && v.some(x => ["Arroz", "Feijão", "Batata inglesa", "Batata-doce", "Mandioca", "Macarrão", "Cuscuz"].includes(x)));
const CURTO = {
  A: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  op: q => q.o.map(o => [].concat(o)[0]),
  faz(a) { // respostas -> só letras e números (o WhatsApp não mexe)
    const lim = t => String(t || "").replace(/[|~]/g, "/").trim();
    const v = Q.map(q => { if (a.volta || q.velha || q.vo ? !a[q.id] && !a[q.id + "_x"] : q.se && !q.se(a)) return ""; const x = a[q.id]; if (q.t == "um") { const i = CURTO.op(q).indexOf(x); return i < 0 ? "" : i.toString(36) } if (q.t == "var") { const m = CURTO.op(q).reduce((s, o, i) => s + ((x || []).includes(o) ? 2 ** i : 0), 0), o = lim(a[q.id + "_x"]); return (m ? m.toString(36) : "") + (o ? "~" + o : "") } return lim(x) });
    let n = 1n; for (const b of new TextEncoder().encode("1" + v.join("|").replace(/\|+$/, ""))) n = n * 256n + BigInt(b); let s = ""; while (n) { s = CURTO.A[Number(n % 62n)] + s; n /= 62n } return "z" + s },
  le(s) { let n = 0n; for (const c of s.slice(1)) { const i = CURTO.A.indexOf(c); if (i < 0) throw Error("código"); n = n * 62n + BigInt(i) } const b = []; while (n > 1n) { b.unshift(Number(n % 256n)); n /= 256n } const t = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(b)); if (t[0] != "1") throw Error("versão"); const v = t.slice(1).split("|"), a = {};
    Q.forEach((q, i) => { const x = v[i] || ""; if (!x) return; if (q.t == "um") a[q.id] = CURTO.op(q)[parseInt(x, 36)]; else if (q.t == "var") { const [m, o] = x.split("~"), k = parseInt(m || "0", 36); a[q.id] = CURTO.op(q).filter((_, j) => Math.floor(k / 2 ** j) % 2); if (o) a[q.id + "_x"] = o } else a[q.id] = x }); return a },
  // junta a avaliação anterior com o que a pessoa respondeu agora
  une(v, n) { if (!n.volta) return n; if (!v) return null; const r = { ...v }, sai = i => { delete r[i]; delete r[i + "_x"] }, rot = n.vRot || [], sau = n.vSau || [];
    Q.filter(q => q.vo).forEach(q => sai(q.id)); ["cintura", "gordM", "gordQ", "obs", "tend", "volta"].forEach(sai);
    if (rot.includes("Dias ou horário de treino")) { sai("diasT"); sai("dias") } if (rot.includes("Caminhada")) { sai("camin"); sai("camMin") } if (n.vMuda == "Escolher tudo de novo") ["cafeA", "almA", "lanA", "janA", "prot", "carb"].forEach(sai);
    if (sau.includes("Dor ou lesão")) sai("dor"); if (sau.includes("Problema de saúde")) sai("doen"); if (sau.includes("Remédio")) sai("quais");
    Object.assign(r, n); const d = q => /^\d{8}$/.test(q || "") ? Date.UTC(+q.slice(0, 4), q.slice(4, 6) - 1, +q.slice(6)) : 0, t = d(n.quando) - d(v.quando);
    if (d(v.quando) && t > 0) r.idade = String(+v.idade + Math.floor(t / 31557600000));
    if (r.treina == "Sim" && /Nunca|parado/.test(r.nivel) && /melhor|igual/.test(n.vTreino)) r.nivel = "Iniciante"; return r },
  // respostas completas de hoje, sem as perguntas de retorno, para servir de "antes" na próxima
  limpa(a) { const r = { ...a }; Q.filter(q => q.vo).forEach(q => { delete r[q.id]; delete r[q.id + "_x"] }); delete r.volta; return r },
  // aceita o link, a mensagem inteira colada, o formato antigo e até um link cortado
  abre(txt) { const t = String(txt).replace(/[\u200b-\u200f\u2060\ufeff]/g, ""), m = (t.match(/#\s*([\w%-]+)/) || t.match(/^\s*([\w-]{20,})\s*$/) || [])[1]; if (!m) return null;
    if (m[0] == "z") { // vários códigos: a avaliação nova primeiro, depois as anteriores
      const l = []; for (const c of m.split("-")) try { l.push(CURTO.le(c)) } catch { break }
      if (!l.length) return null; const hist = []; let q = null; for (const n of l.reverse()) { q = CURTO.une(q, n); if (q) hist.push(q) }
      return q ? { a: q, hist, cortado: false } : { a: l[l.length - 1], semBase: true, cortado: false } }
    let c = m.replace(/%.*/, "").replace(/-/g, "+").replace(/_/g, "/"); c = c.slice(0, c.length - (c.length % 4 == 1 ? 1 : 0)); let b; try { b = new TextDecoder().decode(Uint8Array.from(atob(c), x => x.charCodeAt(0))) } catch { return null }
    try { return { a: JSON.parse(b), cortado: false } } catch { } for (let i = b.length; i > 20; i = b.lastIndexOf(',"', i - 1)) try { return { a: JSON.parse(b.slice(0, i) + "}"), cortado: true } } catch { } return null }
};
