# ACE-320 · Investigação por USB

## O que foi observado nesta unidade

- Linux identifica DREAM S.A.S. EDRUM, VID/PID 2485:4329. Há uma configuração USB. As interfaces são Audio Control (01/01) e MIDI Streaming (01/03), com endpoints bulk 03 e 83, de 64 bytes. O identificador USB de revisão do dispositivo é 0100.
- O modo observado não oferece interface de disco, áudio PCM por USB ou atualização DFU. Isso não exclui um modo separado do fabricante. Os descritores não identificam o modelo do chip nem o tipo de memória.
- A resposta de identidade enviada pelo usuário foi `F0 7E 7F 06 02 00 20 00 00 07 1D 29 31 2E 31 34 F7`. Fabricante DREAM, família 00 07, modelo 1D 29, revisão declarada 1.14. A revisão MIDI não é o identificador USB.
- O usuário ouviu os sons internos acionados por notas pelo USB. O visor mostra uma lista de instrumentos. Não foi relatada opção de importação. Os kits locais são anotações e mapas de notas.
- Os contadores em /proc/asound/EDRUM/midi0 são totais de bytes, sem conteúdo. Não identificam os comandos nem provam capacidade de escrita.

## Teste sem escrita no módulo

Em MIDI, clique em Testar USB e permita SysEx. A interface interrompe a sequência se não reconhecer a resposta DREAM. Depois consulta MIDI-CI Discovery e pede o nome da amostra 0. Há até quatro segundos para cada resposta. O app não envia notas durante o teste por conta própria. Não mexa no painel durante as consultas. O arquivo kits/diagnostico-usb.json contém o último resultado local, separado dos kits.

- Property Exchange anunciado indica um caminho para consultar propriedades. Não garante acesso a bancos, samples ou gravação.
- Uma resposta com nome indica leitura de metadados de uma amostra. O índice 0 do protocolo não equivale necessariamente ao índice do instrumento no visor.
- Silêncio significa que a consulta específica não teve resposta reconhecida no prazo. Índice ausente, implementação parcial e protocolo próprio continuam possíveis.
- Para observar o painel, limpe a leitura após salvar uma captura de interesse, troque de kit e volte. Compare com o histórico de entrada. Uma mudança de programa não transfere o conteúdo do kit.

## Fontes

- [Hampback ACE-320 e contato oficial](https://en.ihampback.com/product/41.html) informa 918 timbres e 50+20 kits. Não encontrei importador de samples para o modelo.
- [DREAM, ferramentas de desenvolvimento](https://docs.dream.fr/tools-software.html) descreve o hardware 5000-SDK e o programador USB-Prog com 5000DBG-IF. A ligação é pela interface de depuração do chip. Não há identificação do chip desta unidade como SAM5000.
- [MIDI-CI 1.2, seções 5.5 e 5.6](https://amei.or.jp/midistandardcommittee/MIDI2.0/MIDI2.0-DOCS/M2-101-UM_v1-2_MIDI-CI_Specification.pdf)
- [Sample Dump Extensions CA-019, consulta e resposta de nome](https://www.scribd.com/document/245285368/ca19)

## Pergunta para a assistência técnica

Rascunho para aftersales@hampbackmusic.com. Nenhuma mensagem foi enviada.

Subject: ACE-320 / ACE Drum Sound Module – USB sound bank support

Hello, I have a Hampback ACE-320 with an ACE Drum Sound Module. It reports USB MIDI EDRUM (2485:4329), DREAM family bytes 00 07, member bytes 1D 29, revision 1.14. I want to load my own audio samples and play them after disconnecting the computer. Does this revision support persistent sample import or sound bank replacement via its external USB port? Is there an official editor, sound bank package, backup and recovery procedure, or a MIDI implementation chart covering SysEx and sample transfer? If only kit editing is available, can I read and save kit parameters via USB MIDI? Thank you.

## Ensaio físico de 23/12/2026 às 17h39 (Brasília)

O relatório local confirmou DREAM 1.14. MIDI-CI Discovery e a consulta do nome da amostra 0 ficaram sem resposta em quatro segundos cada. Os contadores do Linux passaram de 2044 para 2090 bytes enviados e de 51 para 68 recebidos, sem overruns. O acréscimo corresponde às três consultas (6 + 32 + 8 bytes) e a uma resposta de identidade de 17 bytes. Não há evidência de importação permanente via USB. O teste não avaliou escrita nem exclui um protocolo específico da Hampback.
