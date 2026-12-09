# Caderno de avaliação de projetos integradores

O projeto digitaliza a ficha da III Mostra de Projetos Integradores do IFSP, Campus São José do Rio Preto. As fontes originais estão em `files/`. Os pesos e níveis são a proposta da versão 1.0 do PRD. A avaliação exige justificativa para notas até 5,0, inclusive zero, e parecer para finalizar.

## Implementação

Aplicativo estático em português com uma questão por página, controle deslizante de quatro níveis e alternativa por toque ou teclado. A revisão oferece download de PDF e impressão com organização em quatro páginas, permitindo páginas adicionais para textos extensos. O armazenamento é local ao navegador. Backup manual em JSON. No HTTPS, o service worker guarda os arquivos do aplicativo para reabertura offline.

O repositório público autorizado é `profedmarsantos/projeto-integrador`. O GitHub Pages serve a raiz de `main`. A alternativa na rede local usa `node servidor.cjs`.

## Verificações

Os nove testes em `core.test.cjs` passaram. Em Chrome, o fluxo de criação, o arraste por toque, a seleção por teclado, a distinção entre zero e pendente e a retomada após reinício foram verificados. Foram usadas larguras de 320 e 1280 pixels. A experiência tátil em aparelho físico e a validação pedagógica das rubricas pelo avaliador permanecem pendentes.
