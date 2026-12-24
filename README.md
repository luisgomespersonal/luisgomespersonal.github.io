# Orientação de treino e sugestão alimentar

Quiz de avaliação do personal trainer Luis Gomes. Página leve, sem instalação, publicada no GitHub Pages em https://luisgomespersonal.github.io

As respostas não ficam guardadas aqui: vão pelo WhatsApp ou para o e-mail do personal, pelo script `envio.gs`. O mesmo script guarda o contato (nome, e-mail, WhatsApp e se aceita contato) em uma planilha do Google do personal.

Para trocar o telefone ou o endereço de envio, edite `WHATS` e `API` no bloco CONFIGURAÇÃO do `index.html`.

Bibliotecas: three.js (MIT) e a fonte Saira Condensed (OFL).

## Como as sugestões são montadas

- `plano.js`: as regras. Cada resposta do quiz vira uma decisão (calorias, proteína, refeições, dias de treino, alimentos, alertas de saúde).
- `evolucao.js`: comparativo entre avaliações (peso, cintura, gordura e o que a pessoa contou).
- `alimentos.js`: base de alimentos (Tabela TACO).
- `pdf.js`: desenha o PDF do aluno e a ficha do personal.
- `revisar.html`: abre pelo link do e-mail, permite ajustar e gerar de novo. As respostas ficam depois do `#` no link e não são enviadas a nenhum servidor.

Tudo roda no navegador, sem servidor. PDF feito com jsPDF (MIT). Fontes DM Sans e Saira Condensed (OFL).
