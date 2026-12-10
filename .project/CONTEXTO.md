# Caderno de avaliação de projetos integradores

O projeto digitaliza a ficha da III Mostra de Projetos Integradores do IFSP, Campus São José do Rio Preto. As fontes originais estão em `files/`. A avaliação exige justificativa para notas até 5,0, inclusive zero, e parecer para finalizar.

## Implementação

Aplicativo estático em português com uma questão por página, controle deslizante de quatro níveis e alternativa por toque ou teclado. A revisão oferece download de PDF e impressão com organização em quatro páginas, permitindo páginas adicionais para textos extensos. O armazenamento é local ao navegador. Backup manual em JSON. No HTTPS, o service worker guarda os arquivos do aplicativo para reabertura offline.

O repositório público autorizado é `profedmarsantos/projeto-integrador`. O GitHub Pages serve a raiz de `main`. A alternativa na rede local usa `node servidor.cjs`.

Em 10 de dezembro de 2026, a revisão solicitada passou a usar a rubrica 2.0 para novos registros. Seus 18 controles seguem os aspectos explicitados nos enunciados. Na Q1, somente o título recebe nota. Na Q3, usam-se os objetivos geral e específicos. Na Q4, avaliam-se as abordagens para elaboração e desenvolvimento. Os pesos por questão são 5+5, 2+2+2+2+2, 5+5, 10, 4+2+4 e 2+2+2+2+2. São pesos operacionais. As fichas existentes usam a rubrica 1.0 original durante todo o seu ciclo, inclusive ao importar e reabrir. A chave do armazenamento e o esquema do backup continuam na versão 1. Nenhuma migração é executada ao abrir a aplicação.

O editor apresenta uma questão por tela, com paginação interna de critérios quando necessário. O relatório usa as quatro fotografias da ficha nas proporções originais. O título, o avaliador, as notas, o total e os textos são posicionados nas células correspondentes. A Q1 da rubrica nova recebe uma observação identificando o escopo da nota. Textos extensos têm continuação em anexo. As imagens são incluídas no cache offline.

A rubrica 3.0 substituiu os quatro níveis por uma nota de 0,0 a 10,0 por critério, em passos de 0,1. Ela mantém os 18 critérios e pesos da versão 2.0. Cada valor é armazenado como um inteiro de 0 a 100 representando décimos. A nota da questão é a média ponderada, arredondada a uma casa decimal quando os critérios são somados. O valor nulo significa pendente. Fichas anteriores conservam os quatro níveis e sua versão ao retomar, editar e exportar.

## Verificações

O cadastro começa com o avaliador em branco. Ao iniciar uma avaliação, a opção “Lembrar meu nome neste navegador” permite guardar o nome para os próximos cadastros. Desmarcar a opção ao iniciar outra avaliação remove a preferência. O nome gravado em cada ficha é independente.

Os nove testes em `core.test.cjs` passaram. Em Chrome, o fluxo de criação, o arraste por toque, a seleção por teclado, a distinção entre zero e pendente e a retomada após reinício foram verificados. Foram usadas larguras de 320 e 1280 pixels. A experiência tátil em aparelho físico e a validação pedagógica das rubricas pelo avaliador permanecem pendentes.

Em 9 de dezembro de 2026, foi verificado o fluxo completo com 24 seleções, parecer, nota 60/60 e reabertura com preservação das escolhas. O download direto e a impressão produziram fichas de quatro páginas. O endereço público retornou HTTP 200. Após o primeiro acesso online, o teste no Chrome conseguiu recarregar, pontuar e retomar a avaliação em nova aba com a rede simulada desligada.

Na revisão de 10 de dezembro, os dez testes passaram, incluindo a leitura de rascunho e ficha finalizada no formato histórico e sua preservação integral após salvar uma avaliação nova. No Chrome, o PDF de teste da ficha histórica teve quatro páginas e total de 31,5. O teste com 300 frases gerou nove páginas e preservou o final do texto no anexo.

No Chrome em 320 × 568 e 390 × 740 pixels, todas as etapas couberam sem rolagem da página. A navegação interna das questões com cinco controles e as ações no rodapé foram testadas por coordenadas de toque. A avaliação de teste nova chegou a 60/60 e o botão de download gerou quatro páginas. A comparação dos registros de teste confirmou que a ficha 1.0 permaneceu idêntica após finalizar a ficha 2.0.

Os onze testes da versão 3.0 passaram. Foram verificadas as 101 posições e a conservação de rascunhos e fichas finalizadas das versões 1.0 e 2.0 ao salvar e retomar um backup misto.

No Chrome com tela de 320 × 568, as seis questões couberam sem rolar ou dividir os controles em grupos. Foram conferidos o arraste por toque, a seleção por teclado, a preservação das notas antigas e o download do PDF de quatro páginas com total de 60/60.

Após o relato de controles discretos em fichas antigas, o editor passou a usar um único controle de 0 a 10 com passo 0,1 em todas as versões. A primeira edição de pontuação numa ficha antiga registra a precisão decimal no backup, preservando sua rubrica e as demais respostas. A ajuda omite o texto da escala. A versão de cache v5 carrega os scripts e estilos por URLs versionadas; o endereço com `?v=5` usa a mesma origem e armazenamento das avaliações.

O cabeçalho de todas as etapas inclui o botão Início, ao lado do menu. A ação conclui qualquer gravação de nota pendente antes de voltar à lista de projetos. Os recursos do editor usam a versão de cache v6.
