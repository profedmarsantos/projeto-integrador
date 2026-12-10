# Avaliação de Projetos Integradores

Aplicativo para avaliar projetos da III Mostra de Projetos Integradores do IFSP, Campus São José do Rio Preto. O professor avalia seis questões e registra um parecer. Cada questão vale 10 pontos e o total é de até 60 pontos.

## Abrir no celular

Abra o [aplicativo no GitHub Pages](https://profedmarsantos.github.io/projeto-integrador/) no navegador do celular. Após a primeira carga completa e a preparação do cache, o aplicativo pode ser reaberto nesse endereço mesmo sem internet.

### Executar pela rede local

1. Conecte o computador e o celular à mesma rede Wi-Fi privada.
2. No computador com Node.js, abra um terminal na pasta do projeto e execute `node servidor.cjs`.
3. No celular, abra no navegador o endereço da rede local exibido no terminal, por exemplo `http://192.168.1.20:8080/`. Use o endereço correspondente à conexão Wi-Fi do computador. No próprio computador, use `http://localhost:8080/`.
4. Mantenha o terminal aberto durante a sessão. Para encerrar o servidor, pressione Ctrl+C.

O servidor entrega somente os arquivos estáticos do aplicativo. A rede local funciona mesmo sem acesso à internet. Para recarregar a página, o celular precisa conseguir acessar o computador. Se o endereço falhar, confira a rede, o endereço IP e se o firewall permite acesso ao Node.js na rede privada. Redes de convidados podem bloquear comunicação entre dispositivos.

Se a porta 8080 estiver ocupada, execute `node servidor.cjs 8081`. Escolha a porta antes de iniciar as avaliações e depois use sempre o mesmo endereço e porta.

## Avaliar um projeto

As avaliações novas usam 18 controles extraídos dos enunciados. A primeira questão considera somente o título. Cada ficha conserva os critérios e os pesos usados na sua criação, inclusive ao retomar um rascunho ou importar um backup.

Crie uma avaliação e informe o título e o avaliador. Deslize cada marcador para atribuir uma nota de 0,0 a 10,0 em passos de 0,1. A nota da questão é a média ponderada dos critérios, arredondada a uma casa decimal. Um zero atribuído é válido. Um critério sem seleção continua pendente. A mesma precisão está disponível ao editar uma ficha antiga, com seus critérios e pesos originais.

Registre uma justificativa para cada questão com nota de até 5,0. Preencha o parecer e revise a avaliação antes de finalizar. Uma avaliação finalizada pode ser reaberta para ajustes.

## Guardar e transferir avaliações

As alterações são salvas no navegador do aparelho usado para avaliar. Confira o indicador de salvamento. Utilize o mesmo navegador, perfil, endereço e porta para retomar. A navegação privada, a limpeza dos dados do site e a mudança de aparelho podem impedir o acesso aos registros.

Exporte o backup JSON para guardar uma cópia das avaliações ou transferi-las a outro aparelho. Use a importação para recuperar a cópia. Na tela final, baixe ou imprima a ficha. O aplicativo preenche as quatro imagens do original com os dados da avaliação. Um campo cujo texto ultrapasse o espaço disponível remete a um anexo com seu conteúdo integral.

## Conferir as regras

Execute `node --test core.test.cjs` na pasta do projeto. O [documento de requisitos inicial](files/PRD-avaliacao-projetos-integradores.md) descreve a rubrica 1.0. O arquivo [core.js](core.js) contém os critérios e pesos de cada versão. Consulte as quatro páginas da [ficha institucional](files/formulario/).
