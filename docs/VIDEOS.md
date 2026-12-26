# Preparação, publicação e diagnóstico de vídeos

Este guia é uma referência operacional para videoaulas, flashcards, introduções
e demais vídeos próprios do Sinalize servidos pelo Cloudflare R2. Ele registra
uma solução testada no projeto, além de um procedimento preventivo para novas
publicações. O objetivo é compatibilidade entre navegadores, sem sacrificar a
clareza dos sinais em Libras nem recodificar mídia desnecessariamente.

## 1. Procedimento recomendado antes da publicação

### Exportação e normalização

1. Preserve o arquivo original exportado do editor como cópia de segurança.
2. Exporte na resolução adequada ao conteúdo. O projeto tem utilizado 480p
   nas aulas; mantenha a proporção original e confira a visibilidade das mãos,
   expressões faciais e movimentos. Não reduza a qualidade apenas para reduzir
   o tamanho do arquivo.
3. Para MP4 destinado à reprodução progressiva na web, normalize o contêiner
   usando FFmpeg, especialmente após conversões de resolução ou quando houver
   dúvida sobre a forma de empacotamento produzida pelo editor:

   ```bash
   ffmpeg -n -i "entrada.mp4" -map 0 -c copy -movflags +faststart "saida-web.mp4"
   ```

   - `-n`: impede a sobrescrita de um arquivo existente.
   - `-map 0`: tenta preservar todos os fluxos presentes na entrada. Se houver
     uma faixa incompatível com MP4, investigue antes de removê-la.
   - `-c copy`: copia os fluxos sem decodificar/recodificar; não reduz a
     resolução nem introduz perda adicional de qualidade por compressão.
   - `-movflags +faststart`: posiciona o índice `moov` no começo do contêiner,
     facilitando o carregamento progressivo. No muxer MP4 do FFmpeg, essa opção
     não é habilitada por padrão.

O procedimento é um remux (reescrita do contêiner), não uma nova compressão.
Ele não corrige necessariamente codecs incompatíveis, arquivos truncados ou
problemas de rede. As propriedades do contêiner podem mudar; o conteúdo
audiovisual não é recodificado. Se já for necessário converter a resolução ou
o codec de uma mídia no FFmpeg, use `-movflags +faststart` no comando da
própria conversão, evitando uma etapa posterior de remux. Os parâmetros de
qualidade e resolução da conversão devem ser escolhidos conforme o conteúdo.

Referência: [FFmpeg — formatos MOV/MP4 e faststart](https://ffmpeg.org/ffmpeg-formats.html)
e [FFmpeg — streamcopy](https://ffmpeg.org/ffmpeg.html#Streamcopy).

### Conferência local

Para inspecionar tanto o MP4 de entrada como o normalizado, use:

```bash
ffprobe -v error -show_entries \
  format=format_name,duration,size:stream=index,codec_type,codec_name,profile,width,height,sample_aspect_ratio,display_aspect_ratio,pix_fmt,avg_frame_rate \
  -of json "saida-web.mp4"
```

Confira duração, resolução, proporção, codecs e faixas; reproduza o novo arquivo
para verificar começo, meio, fim e a visibilidade dos sinais. A resolução e
os codecs devem ser preservados no remux, embora o tamanho do contêiner possa
variar um pouco. Se for necessário investigar a organização interna do MP4,
uma inspeção adicional do FFprobe em modo trace pode mostrar a ordem das caixas
`moov`, `mdat` e, em arquivos fragmentados, `moof`.

### Upload e cadastro

1. Para testar uma correção, suba o arquivo normalizado com uma chave temporária
   distinta no bucket. Isso evita alterar o vídeo em produção antes da validação
   e reduz o risco de confundir o arquivo novo com uma versão armazenada em cache.
2. Confira se o objeto retorna `Content-Type: video/mp4` e suporta requisições
   de faixa de bytes. A extensão `.mp4` sozinha não garante o cabeçalho correto.
3. Teste o vídeo **incorporado à página de aula**, não somente aberto de forma
   direta. Use as chaves e os IDs do catálogo de conteúdo do projeto.
4. Após aprovação, preserve as URLs públicas e os IDs estáveis. Guarde uma
   cópia do objeto anterior. Prefira manter a mídia nova em uma chave própria,
   sem sobrescrever a URL de mídia anterior, e aponte para ela no catálogo:
   `videoFilename` na videoaula ou `flashcardUrl` no flashcard. Não transforme
   o nome da mídia em um novo ID de aula. Confirme a reprodução incorporada
   ao endereço público definitivo, inclusive após recarregar sem cache.
5. Execute `npm run build`, `npm run check:ssg` e `npm run lint` depois de
   consolidar os cadastros. Os testes SSG detectam regressões estruturais e de
   rotas, mas não testam a reprodução real dos arquivos remotos.

No caso de uma videoaula, o cadastro está em `src/assets/modules.json` e a
chave é `classes_videos/<videoFilename>` quando informado; senão o padrão
é `classes_videos/<videoId>.mp4`. O ID da aula continua estável para rotas,
sitemap, metadados e associação de conteúdo. No caso de um flashcard,
`src/assets/flashcards.json` contém o campo `flashcardUrl`, relativo à pasta
`flashcard-page/` do bucket; o `flashcardId` pode permanecer o mesmo.

Exemplo real:

```json
{
  "videoId": 108,
  "videoFilename": "401.mp4"
}
```

Esse vínculo mantém `/aulas?modulo=2&video=108` e carrega o arquivo
`classes_videos/401.mp4` já validado. A troca de um objeto de mídia não
deve alterar títulos, referências às aulas, caminhos da pré-renderização ou
URLs canônicas.

### Checklist antes de publicar

- [ ] Versão original preservada e MP4 para web preparado/verificado.
- [ ] Chave correta no R2 e `Content-Type: video/mp4`.
- [ ] A página de aula reproduz a mídia no Firefox e no Chrome.
- [ ] A reprodução passa do início e permite buscar um ponto no meio/final.
- [ ] Cada flashcard reproduz sem aviso e é possível avançar/voltar.
- [ ] O vídeo está integralmente visível em tela de celular, sem cortar sinais.
- [ ] Console e painel Rede sem falhas de mídia; teste após recarregamento.
- [ ] Nenhum ID de aula temporário foi publicado; as chaves referenciadas estão validadas e o build/SSG passou.

## 2. Caso real: aula 108 — Combinados e Preparativos (25/12/2026)

**Estado: reprodução validada pelo usuário com novas chaves de mídia.** A aula 108 e o
flashcard 1019 foram normalizados e, após a substituição para teste, passaram
a funcionar sem o aviso. A validação foi relatada pelo usuário; os arquivos
originais não foram comparados diretamente neste atendimento.

### Evidências observadas

- No Firefox 162, em `http://localhost:5173`, o vídeo iniciava a reprodução
  mas exibia “Execução do vídeo interrompida por um erro de rede”.
- O MP4 108 aberto diretamente no Firefox funcionava. Incorporado à página,
  o problema aparecia no Firefox, mas não no Chrome. A versão pública foi
  reproduzida independentemente no navegador disponível ao assistente, sem
  reproduzir a falha.
- O console do Firefox informou `OpaqueResponseBlocking`,
  `NS_ERROR_DOM_MEDIA_RANGE_ERR` e
  `mozilla::SampleIterator::GetNext(): Sample data read failed`.
  O diagnóstico local do Sinalize registrou `MediaError.code=2`
  (erro de rede), aos 0,73 s, com `readyState=4`. O aviso sobre
  `privacy.resistFingerprinting` explicava a mensagem detalhada vazia.
- A videoaula 108 foi exportada do editor em 720p e reduzida para 480p
  com FFmpeg, ao contrário das anteriores, exportadas diretamente em 480p.
  O primeiro flashcard (`1019`, “Precisamos passear, onde?”) também apresentou
  o erro, mas não há confirmação de que ele tenha passado pelo mesmo processo;
  os outros dois flashcards (`1020` e `1021`) não apresentaram aviso.

A comparação com a aula 107, no mesmo Firefox e servidor local:

| Evidência | Aula 107 (controle) | Aula 108 (antes da correção) |
| --- | --- | --- |
| Requisições MP4 | 3 respostas 206 sem bloqueio (além de uma requisição HTML) | 2; primeira bloqueada, segunda 206 sem dados recebidos |
| Content-Type | video/mp4 | video/mp4 |
| Accept-Ranges | bytes | bytes |
| Range selecionado | bytes=32768- | bytes=8015489- |
| Content-Range | bytes 32768-55226884/55226885 | bytes 8015489-33313266/33313267 |
| Content-Length da faixa | 55194117 | 25297778 |
| Sec-Fetch-Mode/Site | no-cors / cross-site | no-cors / cross-site |
| Resultado | 15,97 MB transferidos no momento da captura | tamanho recebido 0 B, NS_ERROR_DOM_NETWORK_ERR |

Os cabeçalhos HTTP 206 e as faixas declaradas eram consistentes, mesmo na
requisição que falhou. O deslocamento da faixa por si só não demonstra a
localização do `moov`. Tampouco a falta de `Access-Control-Allow-Origin`
em uma requisição `no-cors` sem `Origin` demonstra ausência de política CORS.

### Solução verificada e efeito do endereço

1. Reduzir a concorrência de carregamentos (preload) e acrescentar diagnóstico
   ao console foi útil para eficiência e investigação, mas **não resolveu**
   o erro.
2. O usuário gerou uma versão da aula 108 com
   `ffmpeg -n -i 108.mp4 -map 0 -c copy -movflags +faststart 108-web.mp4`,
   enviou-a ao R2 e testou-a em uma aula temporária. O aviso não apareceu.
3. Aplicou a mesma reorganização, sem recodificação, somente ao flashcard 1019,
   que ainda falhava. Os outros dois cartões não precisaram ser modificados.
4. O usuário confirmou que tudo estava funcionando após o teste.
5. Mais tarde, informou que o aviso reapareceu ao tentar usar a chave
   `108.mp4` novamente. A versão funcional permaneceu como `401.mp4`.
   Logo, no teste bem-sucedido mudaram duas variáveis: o contêiner MP4 **e**
   a URL da mídia. Cache (do navegador, ranges previamente armazenados ou
   outra camada) ou diferença na versão efetivamente servida são hipóteses
   adicionais, não conclusões.

Nenhuma mudança de CORS ou desativação de proteção do Firefox foi necessária
para a versão funcional. Normalizar MP4 com faststart é uma boa medida
preventiva, mas **não foi comprovado que o remux sozinho causou a resolução**,
nem que o cache seja a origem exata. Para isolar as hipóteses, seria
necessário comparar os binários/ETag servidos pelas duas chaves e testar
com URLs e cache controlados.

**Cadastro consolidado no código:** `videoId: 108` e
`videoFilename: "401.mp4"` na aula “Combinados e Preparativos”, preservando
a URL canônica `/aulas?modulo=2&video=108`. O flashcard 1019 mantém a chave
funcional `flashcard-page_flashcard-page_passear-precisa-onde-TESTE.mp4`
relatada/cadastrada pelo usuário; os outros cartões mantêm as chaves
anteriores. Não é preciso renomear esses objetos para preservar os IDs
públicos. O arquivo funcional foi validado pelo usuário na aula de teste;
revalidar o player na rota definitiva antes da publicação.

## 3. Se o erro voltar

1. Verifique se ocorre no arquivo direto, no player incorporado ou em ambos.
   Compare Firefox e Chrome, e uma aula conhecida que funciona.
2. No Firefox, abra F12 → Console e procure `[Sinalize] Erro de vídeo`.
   O diagnóstico de `src/shared/media/reportVideoError.ts` imprime URL,
   código/mensagem, tempo e estados de rede/mídia apenas localmente. Não
   desative proteções como ORB ou resistFingerprinting para corrigir o site.
3. Em Rede, abra a requisição MP4 que falhou e compare status, `Content-Type`,
   `Range` e `Content-Range` com um arquivo que funciona. Para uma faixa válida,
   espere 206 e verifique se os bytes declarados e recebidos são consistentes.
4. Confira se o objeto servido corresponde ao arquivo enviado (ETag, tamanho
   total e, quando possível, hash). Se a mesma chave já foi usada antes, teste
   recarregar sem cache e uma chave de mídia nova, mantendo o ID público da
   aula; evite atribuir automaticamente o problema ao remux ou ao cache.
5. Se os cabeçalhos se mostrarem corretos e a suspeita recair sobre o arquivo,
   faça o remux sem recodificar e teste novamente incorporado. Se necessário,
   compare os originais com FFprobe e investigue codecs, estrutura do contêiner
   ou integridade antes de recorrer a uma nova compressão.
6. Caso a falha persista, verifique a entrega de mídia com uma política CORS
   explícita. Por exemplo, solicite uma faixa pequena com `Origin`:

   ```bash
   curl -sS -D - -o /dev/null \
     -H "Origin: http://localhost:5173" \
     -H "Range: bytes=0-1023" \
     "https://pub-53c058da4b9543a8b580f5adffb6a867.r2.dev/classes_videos/108.mp4"
   ```

   Repita com `Origin: https://sinalize.org`. Avalie
   `Access-Control-Allow-Origin` e a resposta parcial antes de considerar
   `crossOrigin="anonymous"` no player. Autorize apenas as origens e métodos
   necessários, preservando as regras existentes. Não introduza o atributo
   globalmente sem validar a política; ele pode impedir a reprodução de vídeos
   anteriormente funcionais. Referência: [Cloudflare R2 — configurar CORS](https://developers.cloudflare.com/r2/buckets/cors/).

O relato [Mozilla Bugzilla 1880289](https://bugzilla.mozilla.org/show_bug.cgi?id=1880289)
documenta um caso semelhante de bloqueio com mídia incorporada que funcionava
quando aberta em uma nova aba. Trata-se de uma referência de investigação,
não de uma comprovação da causa deste incidente.

Como melhoria futura de infraestrutura, considerar servir o bucket público
por um domínio próprio (por exemplo, `media.sinalize.org`), pois a URL
`r2.dev` é voltada ao desenvolvimento e sujeita a limites. Essa é uma melhoria
independente da correção confirmada aqui. Consulte [Cloudflare R2 — limites](https://developers.cloudflare.com/r2/platform/limits/).
