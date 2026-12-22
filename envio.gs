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
    var val = [x(d.nome), x(d.email), x(d.fone), /^Sim/.test(d.quer) ? "Sim" : "Não", fim || ja ? "Terminou" : "Começou", x(obj), cod];
    if (linha) f.getRange(linha, 2, 1, 7).setValues([val]); else f.appendRow([new Date()].concat(val));
  } finally { trava.releaseLock(); }
}
// Rode esta função uma vez no editor para autorizar e criar a planilha.
function instalar() { guarda({ id: "teste", nome: "Teste (pode apagar)", email: "teste@exemplo.com", fone: "62 90000-0000", quer: "Sim" }, false); MailApp.getRemainingDailyQuota(); }
function doPost(e) {
  var saida = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    if (!e || !e.postData || e.postData.contents.length > 6000000) return saida({ ok: false });
    var d = JSON.parse(e.postData.contents), t = function (s) { return String(s == null ? "" : s).slice(0, 600).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
    if (d.tipo === "lead") { if (!d.nome || !d.fone) return saida({ ok: false }); guarda(d, false); return saida({ ok: true }); }
    if (!d.nome || !Array.isArray(d.linhas)) return saida({ ok: false });
    try { guarda(d, true); } catch (erro) { console.error(erro); }
    var link = /^https:\/\/luisgomespersonal\.github\.io\/revisar\.html#[\w-]+$/.test(d.link) ? d.link : "";
    var html = "<h2>Nova avaliação: " + t(d.nome) + "</h2>" + (link ? '<p><a href="' + link + '" style="background:#ff7a1a;color:#111;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Revisar sugestões</a></p>' : "");
    (d.alertas || []).slice(0, 20).forEach(function (a) { html += '<p style="background:#fff0e4;padding:8px 12px">' + t(a) + "</p>"; });
    html += '<table cellpadding="6">' + d.linhas.slice(0, 60).map(function (l) { return "<tr><td><b>" + t(l[0]) + "</b></td><td>" + t(l[1]) + "</td></tr>"; }).join("") + "</table>";
    var anexos = (d.arquivos || []).slice(0, 2).map(function (a) { return Utilities.newBlob(Utilities.base64Decode(a[1]), "application/pdf", String(a[0]).slice(0, 120)); });
    MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: "Nova avaliação: " + String(d.nome).slice(0, 80), htmlBody: html, attachments: anexos, name: "Quiz Luis Gomes Personal" });
    return saida({ ok: true });
  } catch (erro) { return saida({ ok: false }); }
}
