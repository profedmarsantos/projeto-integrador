# Aplicativo de Avaliação de Projetos Integradores — IFSP

## Descrição do projeto
Digitalizar o formulário de avaliação da III Mostra de Projetos Integradores do IFSP, Campus São José do Rio Preto, para uso pelo professor Edmar Santos durante as avaliações presenciais, especialmente pelo celular.

O aplicativo deverá transformar as seis questões pontuadas em rubricas analíticas de preenchimento rápido, com 24 subcritérios distribuídos por questão. Cada subcritério terá quatro níveis de atendimento (0%, 50%, 75%, 100% do seu peso). Cada questão valerá até 10 pontos, totalizando 60. A sétima questão será um parecer qualitativo sem pontuação.

O avaliador deverá cadastrar os projetos, selecionar os níveis, registrar observações, acompanhar as notas calculadas automaticamente e revisar ou finalizar cada avaliação. Notas de até 5,0 exigirão justificativa, conforme interpretação conservadora da ficha. Os pesos e níveis são propostas metodológicas a validar.

Os registros serão salvos automaticamente apenas no armazenamento local do navegador (localStorage), sem servidor de dados, conta ou conexão externa. O aplicativo deverá permitir retomada de rascunhos, impressão/PDF e backup manual opcional em JSON.

## Arquivos
- formulario/pagina-01.webp a pagina-04.webp: quatro imagens da ficha, em sequência, sem edição.
- PRD-avaliacao-projetos-integradores.md: especificação completa, rubricas, pesos, arquitetura, regras de negócio e testes.

## Instrução para a IA desenvolvedora
Leia o PRD e consulte as quatro imagens como referência institucional. Desenvolva o aplicativo funcional conforme os requisitos, priorizando rapidez de avaliação pelo celular, persistência exclusivamente local e fidelidade aos critérios originais. Execute os testes de aceitação antes de concluir. Não utilize backend nem serviços externos para registrar avaliações.
