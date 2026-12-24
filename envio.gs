// Google Apps Script: guarda os contatos (leads) em uma planilha, recebe o quiz e manda para o e-mail do dono da conta, com os 2 PDFs anexados.
// Instalação: script.google.com > Novo projeto > colar este código > Implantar > App da Web
// (Executar como: Eu. Quem pode acessar: Qualquer pessoa). O endereço gerado vai em API, no index.html.
// Uma linha por pessoa. Entra quando ela preenche o contato e muda para "Terminou" quando finaliza.
function guarda(d, fim) {
  var trava = LockService.getScriptLock(); trava.waitLock(20000);
  try {
    var pr = PropertiesService.getScriptProperties(), id = pr.getProperty("planilha"), pl;
    if (id) pl = SpreadsheetApp.openById(id);
    else { pl = SpreadsheetApp.create("Leads do quiz - Luis Gomes Personal"); pr.setProperty("planilha", pl.getId()); var c = pl.getSheets()[0]; c.appendRow(["Data", "Nome", "E-mail", "WhatsApp", "Aceita contato", "Quiz", "Objetivo", "Código"]); c.setFrozenRows(1); c.getRange("A1:H1").setFontWeight("bold").setBackground("#ff7a1a"); }
    var f = pl.getSheets()[0], x = function (s) { s = String(s == null ? "" : s).slice(0, 150); return /^[=+@-]/.test(s) ? "'" + s : s; };
    var n = f.getLastRow(), cod = String(d.id || "").replace(/[^a-z0-9]/g, "").slice(0, 30), linha = 0;
    if (cod && n > 1) f.getRange(2, 8, n - 1, 1).getValues().forEach(function (v, i) { if (String(v[0]) === cod) linha = i + 2; });
    var ja = linha && f.getRange(linha, 6).getValue() === "Terminou", obj = d.objetivo || (linha ? f.getRange(linha, 7).getValue() : "");
    var val = [x(d.nome), x(d.email), x(d.fone), /^Sim/.test(d.quer) ? "Sim" : /^N/.test(d.quer) ? "Não" : "", fim || ja ? "Terminou" : "Começou", x(obj), cod];
    if (linha) f.getRange(linha, 2, 1, 7).setValues([val]); else f.appendRow([new Date()].concat(val));
  } finally { trava.releaseLock(); }
}
// ---- avaliações guardadas (aba "Avaliações" da mesma planilha, que só o dono da conta abre) ----
function aba() { var pl = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("planilha")), f = pl.getSheetByName("Avaliações"); if (!f) { f = pl.insertSheet("Avaliações"); f.appendRow(["Data", "Nome", "E-mail", "WhatsApp", "Altura", "Tipo", "Respostas (não mexer)"]); f.setFrozenRows(1); } return f; }
function so(s) { return String(s == null ? "" : s).replace(/^'/, "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " "); }
function tel(s) { var n = String(s == null ? "" : s).replace(/\D/g, ""); if (n.length > 11 && n.slice(0, 2) === "55") n = n.slice(2); return n.length < 10 ? "" : n.slice(0, 2) + n.slice(-8); } // ignora +55 e o nono dígito
// É a mesma pessoa: telefone ou e-mail igual e o mesmo primeiro nome. Família que divide e-mail não se mistura.
function acha(d) {
  var f = aba(), n = f.getLastRow(), r = { mesma: [], parece: [] }; if (n < 2) return r;
  var no = so(d.nome), pri = no.split(" ")[0], em = so(d.email), te = tel(d.fone), alt = String(d.altura || "").replace(/\D/g, "");
  f.getRange(2, 1, n - 1, 7).getValues().forEach(function (v) {
    var x = { data: new Date(v[0]), nome: so(v[1]), cod: String(v[6]) }, igual = (em && em === so(v[2])) || (te && te === tel(v[3]));
    if (igual && x.nome.split(" ")[0] === pri) r.mesma.push(x);
    else if (x.nome === no && no.indexOf(" ") > 0 && alt && alt === String(v[4]).replace(/\D/g, "")) r.parece.push(x);
  });
  var ord = function (a, b) { return b.data - a.data; }; r.mesma.sort(ord); r.parece.sort(ord); return r;
}
var SEMANA = 7 * 864e5; // refazer em menos de 7 dias conta como correção, não como nova avaliação
function anteriores(l) { var ult = Date.now(), sai = [], fim = false; // código com traço já traz as anteriores
  l.forEach(function (x) { if (ult - x.data.getTime() >= SEMANA && sai.length < 6) { if (fim) return; sai.push(x.cod); fim = x.cod.indexOf("-") > 0; ult = x.data.getTime(); } }); return sai; }
// Rode esta função uma vez no editor para autorizar e criar a planilha.
function instalar() { guarda({ id: "teste", nome: "Teste (pode apagar)", email: "teste@exemplo.com", fone: "62 90000-0000", quer: "Sim" }, false); aba(); MailApp.getRemainingDailyQuota(); }
function doPost(e) {
  var saida = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    if (!e || !e.postData || e.postData.contents.length > 6000000) return saida({ ok: false });
    var d = JSON.parse(e.postData.contents), t = function (s) { return String(s == null ? "" : s).slice(0, 600).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
    if (d.tipo === "lead") { if (!d.nome || !d.fone) return saida({ ok: false }); guarda(d, false); return saida({ ok: true, volta: anteriores(acha(d).mesma).length > 0 }); }
    if (!d.nome || !Array.isArray(d.linhas)) return saida({ ok: false });
    var SITE = "https://luisgomespersonal.github.io/revisar.html#", cod = /^z[\w-]+$/.test(d.cod) ? d.cod : "", ant = [], parece = [];
    try { guarda(d, true); var q = acha(d); ant = anteriores(q.mesma); parece = ant.length ? [] : anteriores(q.parece); } catch (erro) { console.error(erro); }
    // se o quiz já trouxe a avaliação anterior dentro do link, usa essa
    var link = !cod ? "" : SITE + (cod.indexOf("-") > 0 || !ant.length ? cod : [cod].concat(ant).join("-"));
    if (cod) try { var tr = LockService.getScriptLock(); tr.waitLock(20000); try { aba().appendRow([new Date(), "'" + String(d.nome).slice(0, 120), "'" + String(d.email || "").slice(0, 120), "'" + String(d.fone || "").slice(0, 30), "'" + String(d.altura || "").slice(0, 5), d.volta ? "Retorno" : "Completa", cod]); } finally { tr.releaseLock(); } } catch (erro) { console.error(erro); }
    var volta = d.volta || ant.length > 0;
    var html = "<h2>" + (volta ? "Segunda avaliação ou mais: " : "Nova avaliação: ") + t(d.nome) + "</h2>" + (link ? '<p><a href="' + link + '" style="background:#ff7a1a;color:#111;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Revisar sugestões</a></p>' : "");
    if (volta) html += "<p>Esta pessoa já fez a avaliação antes. O PDF com o comparativo fica pronto ao abrir o botão acima.</p>";
    if (parece.length) html += '<p style="background:#fff0e4;padding:8px 12px">Parece ser alguém que já fez a avaliação: mesmo nome e mesma altura, com outro contato. <a href="' + SITE + [cod].concat(parece).join("-") + '">Abrir com o comparativo</a>, se for a mesma pessoa.</p>';
    (d.alertas || []).slice(0, 20).forEach(function (a) { html += '<p style="background:#fff0e4;padding:8px 12px">' + t(a) + "</p>"; });
    html += '<table cellpadding="6">' + d.linhas.slice(0, 60).map(function (l) { return "<tr><td><b>" + t(l[0]) + "</b></td><td>" + t(l[1]) + "</td></tr>"; }).join("") + "</table>";
    var anexos = (volta && cod.indexOf("-") < 0 ? [] : d.arquivos || []).slice(0, 2).map(function (a) { return Utilities.newBlob(Utilities.base64Decode(a[1]), "application/pdf", String(a[0]).slice(0, 120)); });
    MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: (volta ? "Reavaliação: " : "Nova avaliação: ") + String(d.nome).slice(0, 80), htmlBody: html, attachments: anexos, name: "Quiz Luis Gomes Personal" });
    return saida({ ok: true });
  } catch (erro) { console.error(erro); return saida({ ok: false }); }
}
