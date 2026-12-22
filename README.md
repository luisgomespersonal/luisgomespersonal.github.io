# Avaliação de treino e alimentação

Quiz de avaliação do personal trainer Luis Gomes. Página leve, sem instalação, publicada no GitHub Pages em https://luisgomespersonal.github.io

As respostas não ficam guardadas aqui: vão para o e-mail configurado, pelo FormSubmit, ou pelo WhatsApp.

Para trocar o e-mail ou o telefone, edite `EMAIL` e `WHATS` no bloco CONFIGURAÇÃO do `index.html`. Ao trocar o e-mail, faça um envio de teste e confirme no e-mail de ativação do FormSubmit.

Bibliotecas: three.js (MIT) e a fonte Saira Condensed (OFL).

## Como o plano é montado

- `plano.js`: as regras. Cada resposta do quiz vira uma decisão (calorias, proteína, refeições, dias de treino, alimentos, alertas de saúde).
- `alimentos.js`: base de alimentos (Tabela TACO).
- `pdf.js`: desenha o PDF do aluno e a ficha do personal.
- `revisar.html`: abre pelo link do e-mail, permite ajustar e gerar de novo. As respostas ficam depois do `#` no link e não são enviadas a nenhum servidor.

Tudo roda no navegador, sem servidor. PDF feito com jsPDF (MIT). Fontes DM Sans e Saira Condensed (OFL).
