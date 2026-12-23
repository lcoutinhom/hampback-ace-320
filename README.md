# Hammpback · ACE-3

Painel local para experimentar notas MIDI no módulo EDRUM e guardar 20 mapas de 17 zonas. O painel envia notas e, somente ao clicar em Identificar, a consulta de identidade universal. Não grava timbres nem firmware na bateria.

## Iniciar

Com o Docker Engine ativo e o Compose instalado, execute nesta pasta:

```sh
docker compose up --build
```

A primeira execução baixa a imagem e instala as gems. Abra http://localhost:3000 no Chrome ou Edge e autorize o acesso MIDI. A porta fica limitada ao computador local. O navegador acessa a bateria, sem passar USB ao container. O fone deve estar no módulo.

1. Comece com volume baixo. Conecte a EDRUM e use o canal 10.
2. Clique em Pele na caixa para testar a nota 38. Ajuste a nota e use Ouvir nota para comparar.
3. Marque os sons reconhecidos, dê um nome ao kit e clique em Salvar kit. Trocar a nota remove a confirmação.
4. Identificar pede permissão SysEx. A resposta observada no ACE-3 indica revisão 1.14.

As notas iniciais são hipóteses. Algumas podem soar como outra peça ou como chimbal aberto. Ouvir uma nota confirma um som, mas não qual sensor físico gera essa nota. Nível ajusta a intensidade MIDI enviada. Timbre desejado é uma anotação. As fichas do HTML antigo ficam no armazenamento do navegador de origem.

O SQLite fica no volume kits. Use docker compose down para parar. Remover o volume apaga as fichas. As alterações em app são montadas diretamente no container. A página verifica mudanças a cada 4 segundos quando visível. Se houver uma conexão MIDI, captura ou edição em curso, ela mostra um aviso para evitar perder dados. Para mudanças em dependências ou Dockerfile, use docker compose up -d --build. A instalação é local, sem autenticação. Não exponha o serviço à internet.

## Testes

Na máquina com Ruby, Minitest e Node 20 ou superior:

```sh
ruby test/profile_test.rb
node test/midi.mjs
node test/panel.mjs
docker compose config -q
```

Com Docker e a imagem construída:

```sh
docker compose run --rm -e RAILS_ENV=test web sh -c 'bundle exec rails db:prepare && bundle exec rails test test/kits_integration_test.rb'
```

O teste de painel simula DOM, Stimulus, rede e MIDI. O teste Rails usa um banco separado. A captura visual e a audição dos timbres dependem de um navegador e do equipamento.

## Kits locais

O volume Docker kits mantém o banco principal em /app/storage/kits.sqlite3. Na inicialização e após cada gravação, o servidor de desenvolvimento gera cópias JSON em kits/kit-01.json até kits/kit-20.json para as posições gravadas. Editar essas cópias não altera o banco. A ordem de zones segue app/javascript/drums.js. O nome da posição e a confirmação de gravação aparecem na barra superior.

## Mapeamento por zona

No mapa, selecione uma zona para editar sem disparar a nota. Os valores do visor são anotações por zona em zones[].settings. Campos vazios indicam valores desconhecidos. Apenas a nota e a força participam do teste sonoro. O monitor identifica controles MIDI por canal, sem atribuí-los automaticamente à peça selecionada. Capturar próxima nota aguarda por até 15 segundos uma mensagem Note On de entrada com intensidade positiva. O módulo pode não transmitir notas quando operado apenas pelo painel.
