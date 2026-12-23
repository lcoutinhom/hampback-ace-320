# Hammpback · ACE-3

A tela principal mostra a bateria de cima. Cada uma das 17 zonas permite tocar, mudar a nota e marcar a identificação por ouvido. As notas começam como sugestões. Canal e intensidade ficam à vista. O monitor mostra entrada, saída e revisão do módulo. A consulta de identidade é opcional. Nenhum comando grava no equipamento.

Ruby serve o painel apenas em 127.0.0.1 e guarda 20 fichas JSON com nome, mapa, níveis e timbres desejados. A versão independente usa o navegador e permite transferir fichas por arquivo. Os dois modos têm armazenamento separado. O painel antigo fica preservado.

Validar os arquivos, a persistência e o envio MIDI com dispositivos simulados. Confirmar sons e zonas no equipamento é uma etapa separada.

## Revisão aprovada
A versão única em Rails, Hotwire e SQLite via Compose substitui os dois modos anteriores. A porta local é 3000. O navegador mantém a conexão USB.
