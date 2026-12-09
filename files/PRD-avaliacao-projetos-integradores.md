# PRD — Avaliação de Projetos Integradores
**Versão:** 1.0 — proposta para implementação e validação pelo avaliador  
**Contexto:** III Mostra de Projetos Integradores — IFSP, Campus São José do Rio Preto  
**Idioma:** português brasileiro

## 1. Objetivo e escopo
Criar um aplicativo web responsivo, mobile-first, para o professor avaliar vários projetos durante uma mostra, mediante rubricas analíticas rápidas, substituindo o preenchimento manual da ficha. Os registros devem permanecer exclusivamente no navegador, sem conta, servidor de dados, API, telemetria ou sincronização. Entregar aplicativo funcional, não apenas protótipo. O professor é o responsável pelo julgamento; nenhum mecanismo de IA deve atribuir notas automaticamente.

## 2. Regras da ficha original
- Título do projeto e avaliador (preencher inicialmente “Prof. Edmar Santos”, editável).
- Questões 1–6: cada uma vale 0 a 10; somatório máximo 60.
- Observações individuais por questão.
- Questão 7: parecer sobre relevância, aplicabilidade e viabilidade de continuidade, sem pontuação.
- Classificação individual: 0,1–5,0 insatisfatório (descrição incompleta e sem clareza); 5,1–8,0 satisfatório (descrição completa, mas sem clareza suficiente); 8,1–10,0 muito bom (descrição completa e clara).
- Inconsistência da ficha: cabeçalho pede justificativa abaixo de 5, enquanto a escala inclui 5,0. Adotar provisoriamente justificativa obrigatória para nota <= 5,0, incluindo zero (omitido na tabela original). Não atribuir classificação oficial ao somatório de 60.
- Os pesos e níveis abaixo são proposta operacional do avaliador, não transcrição de pesos oficiais.

## 3. Rubricas
Cada subcritério é avaliado por quatro botões mutuamente exclusivos: Não atende (0%), Parcial (50%), Satisfatório (75%), Pleno (100%). Não atende: ausência/inadequação; Parcial: evidência incompleta; Satisfatório: evidência suficiente, mas com limitações; Pleno: evidência completa, clara e pertinente. Exibir os pontos reais em cada botão. Estado inicial: não avaliado (null), distinto de zero. Permitir desfazer seleção. Os pesos inteiros somam 10 em cada questão.

### Q1 — Título e resumo
| ID | Subcritério observável | Peso |
|---|---|---:|
| 1.1 | Título identifica claramente o problema principal | 2 |
| 1.2 | Título é breve, direto e objetivo | 2 |
| 1.3 | Resumo contextualiza o projeto | 2 |
| 1.4 | Resumo sintetiza os objetivos | 2 |
| 1.5 | Resumo sintetiza a metodologia | 2 |
| | Total | 10 |

### Q2 — Introdução/justificativa
| ID | Subcritério observável | Peso |
|---|---|---:|
| 2.1 | Descrição clara e concisa do problema | 2 |
| 2.2 | Importância e atualidade do problema | 2 |
| 2.3 | Pertinência dos objetivos em relação ao problema | 2 |
| 2.4 | Possíveis impactos dos resultados esperados | 2 |
| 2.5 | Relevância social, técnica e científica, considerando o desenvolvimento socioeconômico local, regional e nacional | 2 |
| | Total | 10 |

### Q3 — Objetivos
| ID | Subcritério observável | Peso |
|---|---|---:|
| 3.1 | Objetivo geral explícito e abrangente | 4 |
| 3.2 | Objetivos específicos apresentados como metas | 4 |
| 3.3 | Coerência entre objetivos específicos, objetivo geral e escopo | 2 |
| | Total | 10 |

### Q4 — Metodologia de desenvolvimento
| ID | Subcritério observável | Peso |
|---|---|---:|
| 4.1 | Abordagem metodológica de elaboração definida | 4 |
| 4.2 | Procedimentos e etapas de desenvolvimento definidos | 4 |
| 4.3 | Coerência da metodologia com os objetivos | 2 |
| | Total | 10 |

### Q5 — Resultados esperados
| ID | Subcritério observável | Peso |
|---|---|---:|
| 5.1 | Identificação dos possíveis resultados esperados | 4 |
| 5.2 | Clareza e concisão na apresentação dos resultados | 2 |
| 5.3 | Identificação dos impactos esperados | 4 |
| | Total | 10 |

### Q6 — Referências bibliográficas
| ID | Subcritério observável | Peso |
|---|---|---:|
| 6.1 | Pertinência das referências ao projeto | 2 |
| 6.2 | Articulação entre referências clássicas pertinentes e abordagens atuais | 2 |
| 6.3 | Atualidade das referências | 2 |
| 6.4 | Preferência por artigos científicos, dissertações, teses e livros | 2 |
| 6.5 | Predominância de fontes adequadas, evitando dependência de resumos de eventos, jornais e documentos técnicos | 2 |
| | Total | 10 |

Não transformar a preferência bibliográfica em proibição absoluta nem exigir resultados já obtidos quando a ficha solicita resultados esperados. Disponibilizar a descrição institucional de cada questão em painel de ajuda recolhível. Não permitir alteração casual dos pesos durante uma avaliação; versionar a rubrica.

### Q7 — Parecer qualitativo
Campo de texto livre obrigatório para finalizar (decisão proposta), com três sugestões de reflexão: relevância, aplicabilidade prática, viabilidade de continuidade. Opcionalmente oferecer três campos auxiliares que componham um único parecer editável. Não pontuar, não acrescentar ao total. Não inventar observações ou pareceres.

## 4. Motor de notas
- Pontos de cada subcritério = peso × fator selecionado.
- Calcular com inteiros em quartos de ponto (fatores 0, 2, 3, 4 sobre 4); arredondar a nota de cada questão para uma casa decimal, metade para cima. Todos os pesos propostos são pares, portanto os resultados são exatos em múltiplos de 0,5.
- Nota da questão = soma dos pontos dos subcritérios, entre 0 e 10.
- Total = soma das seis notas exibidas, entre 0 e 60; não incluir Q7.
- Enquanto houver subcritério não avaliado, indicar nota parcial e progresso, sem classificação definitiva.
- Classificar nota concluída: 0,0–5,0 Insatisfatório; 5,1–8,0 Satisfatório; 8,1–10,0 Muito bom.
- Nota <= 5 exige observação não vazia após trim. Permitir rascunho incompleto, mas bloquear finalização.
- Não permitir edição direta da nota calculada, para manter rastreabilidade.
- Exemplo Q1: níveis pleno, satisfatório, parcial, pleno, não atende = 2 + 1,5 + 1 + 2 + 0 = 6,5/10.

## 5. Fluxo e interface
### Tela inicial — Meus projetos
Lista de avaliações com título, data, status (rascunho/finalizada), progresso e nota final quando disponível. Busca por título, filtro de status, criação e abertura de avaliações. Não confundir projetos de nome igual: usar identificadores únicos. Exclusão individual com confirmação. Exibir quantidade de avaliações e estado de armazenamento.

### Tela de avaliação
Cabeçalho com título, avaliador, salvamento e progresso (questões concluídas de 6). Uma questão por tela, navegação anterior/próxima e acesso direto às sete seções; preservar dados na navegação.
- Enunciado resumido e descrição institucional expansível.
- Cartões/linhas de subcritérios com peso, quatro alternativas grandes e pontos explícitos.
- Seleção destacada com cor, texto e indicador visual; não depender apenas da cor.
- Nota parcial/concluída em destaque, categoria e barra de progresso.
- Observações abaixo de cada rubrica; indicar obrigatoriedade e validação em linha.
- Não preencher automaticamente nenhuma seleção; opção de limpar a questão mediante confirmação.
- Layout funcional a partir de 320 px, botões com área de toque confortável, contraste adequado, navegação por teclado, rótulos acessíveis e foco visível.
- Estética institucional discreta, fundo neutro, verde como destaque, vermelho para pendências críticas.

### Revisão e finalização
Exibir dados do projeto, seis notas, classificação de cada uma, observações e Q7, total de 60, pendências com acesso direto à questão. Exibir resumo de rubricas detalhadas em opção expansível.
Finalizar somente se título e avaliador preenchidos, todos os 24 subcritérios avaliados, justificativas exigidas preenchidas e parecer Q7 preenchido. Avaliação finalizada fica inicialmente em leitura; permitir reabrir explicitamente, retornar ao estado rascunho e registrar data de alteração. Nunca apagar notas ao reabrir.

## 6. Persistência exclusivamente local
Implementar localStorage em origem estável como armazenamento principal (ou IndexedDB se necessário, mantendo o mesmo contrato). “Memória local” significa persistência ao fechar e reabrir o navegador, não apenas estado RAM/sessionStorage. Chave sugerida: ifsp.pi.avaliacoes.v1. Salvar a cada alteração e informar sucesso somente após escrita efetiva. Capturar indisponibilidade, quota e corrupção; manter dados em memória enquanto possível e avisar que não foram persistidos. Nunca sobrescrever silenciosamente conteúdo inválido. Evitar perda por abas concorrentes: detectar mudanças e bloquear sobrescrita de versões mais recentes.
Estrutura mínima:
```json
{
  "schemaVersion": 1,
  "avaliacoes": [{
    "id": "identificador-unico",
    "rubricVersion": "1.0",
    "titulo": "",
    "avaliador": "Prof. Edmar Santos",
    "status": "rascunho",
    "createdAt": "ISO-8601",
    "updatedAt": "ISO-8601",
    "finalizedAt": null,
    "respostas": {
      "q1": {"niveis": {"1.1": null, "1.2": null, "1.3": null, "1.4": null, "1.5": null}, "observacoes": ""}
    },
    "parecer": ""
  }]
}
```
O exemplo mostra apenas Q1; inicializar Q1–Q6 integralmente segundo as rubricas. Níveis armazenados como null, 0, 50, 75 ou 100. Calcular notas a partir dos níveis, evitando totais persistidos inconsistentes.
Sem requisições de dados externas, bibliotecas CDN, fontes remotas, rastreadores ou credenciais. Hospedagem estática serve apenas os arquivos do aplicativo, sem transmitir avaliações. Informar que limpar dados do navegador, trocar de dispositivo/perfil/origem ou usar modo privado pode causar perda ou indisponibilidade dos registros. Não prometer criptografia ou backup em nuvem.

## 7. Exportação opcional local
Para recuperar a utilidade da ficha física, disponibilizar impressão/salvar PDF via diálogo do navegador, com título, avaliador, notas, observações, total e parecer, em layout A4, sem controles de interface. Exportação manual de backup JSON e importação local com validação de esquema, versão e conteúdo; mostrar prévia e pedir confirmação antes de substituir registros; preferir mesclar IDs distintos e resolver conflitos explicitamente. Nenhum envio externo automático. Exportações somente por ação do usuário; não constituem armazenamento automático fora do navegador.

## 8. Arquitetura e entrega
Preferência: HTML, CSS e JavaScript puro, sem backend, dependências externas ou necessidade de instalação; separar dados das rubricas, cálculo, persistência e interface em módulos testáveis. Entregar index.html e recursos locais, README com instruções de execução em servidor estático local/origem estável e testes. Opcional PWA com service worker para abertura offline após primeiro carregamento, com arquivos próprios; não usar cache remoto. Não depender de file:// para garantir persistência. Ter funcionamento integral durante avaliação sem internet.

## 9. Critérios de aceitação
1. Criar dois projetos e verificar independência dos registros.
2. Cada questão soma exatamente 10 de peso; revisar as 24 seleções no conjunto.
3. Todos os níveis plenos resultam em 60; todos não atende resultam em zero.
4. Um valor null não é zero e impede finalização.
5. Q1 de exemplo resulta em 6,5.
6. Testar classificação em 0, 5, 5,1, 8, 8,1 e 10, mesmo que nem todos sejam alcançáveis com os pesos atuais.
7. Nota 5 exige justificativa; texto apenas com espaços não serve; nota 5,5 não exige.
8. Q7 nunca altera o total; parecer vazio impede finalização.
9. Atualizar página e reiniciar navegador mantendo dados na mesma origem e perfil.
10. Simular falha de escrita e corrupção; não exibir confirmação falsa de salvamento.
11. Testar reabertura, impressão, backup e importação inválida.
12. Verificar layout em celular e desktop, teclado e ausência de tráfego de avaliações para a rede.

## 10. Instrução à IA implementadora
Implemente o produto conforme este PRD. Preserve os textos, pesos, regras e limites aqui definidos; não invente critérios oficiais nem acrescente requisitos de autenticação, banco remoto ou IA de correção. Primeiro valide a configuração e o motor de notas; depois implemente persistência, telas, responsividade e exportação; execute testes e entregue todos os arquivos funcionais com instruções. Se houver incompatibilidade relevante, explicite-a antes de alterar o comportamento. 

