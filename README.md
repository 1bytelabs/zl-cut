<p align="center"><img src="./assets/zl-cut-cover.png" alt="ZL Cut — 1Byte Labs" width="100%" /></p>

# ZL Cut

Editor de vídeo leve e gratuito para Windows, da 1Byte Labs.

**[Baixar o instalador](https://github.com/1bytelabs/zl-cut/releases/latest)** · [Apoiar o projeto](https://livepix.gg/1bytelabs) · [1bytelabs.com.br](https://1bytelabs.com.br)

## O que faz
- Linha do tempo com várias faixas de vídeo, áudio, texto, formas e stickers
- Gravação de tela, webcam (com molduras) e narração na própria tela principal
- Legendas automáticas, no próprio computador
- Remover fundo, estabilizar, reduzir ruído, efeitos, transições e cores
- Exportação usando a placa de vídeo quando disponível
- Português, inglês e espanhol

## Capturas

![Editor: linha do tempo, reprodutor e detalhes do projeto.](./assets/editor.png)
*Editor: linha do tempo, reprodutor e detalhes do projeto.*

![Tela inicial: continue de onde parou ou comece um projeto.](./assets/inicio.png)
*Tela inicial: continue de onde parou ou comece um projeto.*

![Gravação: tela, webcam e narração sem sair do editor.](./assets/gravar.png)
*Gravação: tela, webcam e narração sem sair do editor.*

![Detalhes do clipe: imagem, áudio, velocidade, animação e cor.](./assets/detalhes.png)
*Detalhes do clipe: imagem, áudio, velocidade, animação e cor.*

![IA: descreva a edição e a IA do seu computador monta.](./assets/ia-pedir.png)
*IA: descreva a edição e a IA do seu computador monta.*

![Configurações da IA: funciona só no seu computador.](./assets/ia.png)
*Configurações da IA: funciona só no seu computador.*

![Configurações gerais.](./assets/configuracoes.png)
*Configurações gerais.*

## Requisitos
Windows 10 ou 11, 64 bits.

O instalador ainda não tem assinatura digital: o Windows pode mostrar o aviso "O Windows protegeu o computador". Baixe somente pela página de versões deste repositório.

## Extras baixados sob demanda
ffmpeg e os modelos de legenda e de recorte são baixados das fontes oficiais, com conferência SHA-256, quando você precisa deles. Veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Compilar
Precisa do SDK do .NET 8 e, para o instalador, do Inno Setup 6.

Os binários de terceiros não ficam no repositório. Antes de compilar, crie:
- `engine/whisper-vk/`: `whisper-cli.exe` do [whisper.cpp](https://github.com/ggml-org/whisper.cpp) 1.9.6 compilado com Vulkan
- `engine/whisper-cpu/`: build oficial do whisper.cpp para processador e o modelo Silero VAD v5.1.2
- `engine/webview2/MicrosoftEdgeWebview2Setup.exe`: instalador pequeno do [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)

```powershell
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o publish
```
```powershell
& "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe" EditorVideo.iss
```

## Licença
[MIT](LICENSE). Os componentes de terceiros mantêm as próprias licenças.
