# ZL Cut

<picture>
  <source media="(prefers-color-scheme: light)" srcset="assets/capa-clara.png">
  <img src="assets/capa.png" alt="ZL Cut — 1Byte Labs">
</picture>

Editor de vídeo leve e gratuito para Windows, com linha do tempo, gravação de tela e webcam e legendas automáticas.

Gratuito e de código aberto, licença MIT.

**[Baixar o instalador](https://github.com/1bytelabs/zl-cut/releases/latest)** · [Apoiar o projeto](https://livepix.gg/1bytelabs) · [1bytelabs.com.br](https://1bytelabs.com.br)

## O que faz
- Linha do tempo com várias faixas de vídeo, áudio, texto, formas e stickers
- Gravação de tela, webcam (com molduras) e narração na própria tela principal
- Legendas automáticas, no próprio computador
- Remover fundo, estabilizar, reduzir ruído, efeitos, transições e cores
- Exportação usando a placa de vídeo quando disponível
- Português, inglês e espanhol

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

## Nome e logo
O nome "ZL Cut", a logo ZC e a marca 1Byte Labs pertencem à 1Byte Labs e **não fazem parte da licença MIT**. O código pode ser usado, modificado e distribuído conforme a licença, mas uma versão modificada precisa usar outro nome e outra logo, sem dar a entender que é oficial. Compartilhar o instalador oficial, sem alterações, é permitido.
