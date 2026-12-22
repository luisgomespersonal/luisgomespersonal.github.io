// Google Apps Script: recebe o quiz e manda para o e-mail do dono da conta, com os 2 PDFs anexados.
// Instalação: script.google.com > Novo projeto > colar este código > Implantar > App da Web
// (Executar como: Eu. Quem pode acessar: Qualquer pessoa). O endereço gerado vai em API, no index.html.
function doPost(e) {
  var saida = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    if (!e || !e.postData || e.postData.contents.length > 6000000) return saida({ ok: false });
    var d = JSON.parse(e.postData.contents), t = function (s) { return String(s == null ? "" : s).slice(0, 600).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
    if (!d.nome || !Array.isArray(d.linhas)) return saida({ ok: false });
    var link = /^https:\/\/luisgomespersonal\.github\.io\/revisar\.html#[\w-]+$/.test(d.link) ? d.link : "";
    var html = "<h2>Nova avaliação: " + t(d.nome) + "</h2>" + (link ? '<p><a href="' + link + '" style="background:#ff7a1a;color:#111;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Revisar sugestões</a></p>' : "");
    (d.alertas || []).slice(0, 20).forEach(function (a) { html += '<p style="background:#fff0e4;padding:8px 12px">' + t(a) + "</p>"; });
    html += '<table cellpadding="6">' + d.linhas.slice(0, 60).map(function (l) { return "<tr><td><b>" + t(l[0]) + "</b></td><td>" + t(l[1]) + "</td></tr>"; }).join("") + "</table>";
    var anexos = (d.arquivos || []).slice(0, 2).map(function (a) { return Utilities.newBlob(Utilities.base64Decode(a[1]), "application/pdf", String(a[0]).slice(0, 120)); });
    MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: "Nova avaliação: " + String(d.nome).slice(0, 80), htmlBody: html, attachments: anexos, name: "Quiz Luis Gomes Personal" });
    return saida({ ok: true });
  } catch (erro) { return saida({ ok: false }); }
}
