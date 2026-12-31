<div align="center">

<picture><source media="(max-width: 600px)" srcset="assets/readme/banner-m.svg"><img src="assets/readme/banner.svg" width="100%" alt="ZL CUT — 1Byte Labs" /></picture>

Editor de vídeo leve e gratuito para Windows, com linha do tempo, gravação de tela e webcam e legendas automáticas.

Gratuito e de código aberto, licença MIT.

<a href="https://github.com/1bytelabs/zl-cut/releases/latest"><img src="assets/readme/baixar.svg" width="200" alt="Baixar o instalador" /></a>
<a href="https://livepix.gg/1bytelabs"><img src="assets/readme/apoiar.svg" width="200" alt="Apoiar o projeto" /></a>
<a href="https://www.youtube.com/@1bytelabs"><img src="assets/readme/youtube.svg" width="200" alt="YouTube da 1Byte Labs" /></a>

<picture><source media="(max-width: 600px)" srcset="assets/readme/t-recursos-m.svg"><img src="assets/readme/t-recursos.svg" width="100%" alt="O que faz" /></picture>

<p><img src="assets/readme/r1.svg" width="300" alt="Linha do tempo com várias faixas de vídeo, áudio, texto, formas e stickers" />
<img src="assets/readme/r2.svg" width="300" alt="Gravação de tela, webcam (com molduras) e narração na própria tela principal" /></p>

<p><img src="assets/readme/r3.svg" width="300" alt="Legendas automáticas, no próprio computador" />
<img src="assets/readme/r4.svg" width="300" alt="Remover fundo, estabilizar, reduzir ruído, efeitos, transições e cores" /></p>

<p><img src="assets/readme/r5.svg" width="300" alt="Exportação usando a placa de vídeo quando disponível" />
<img src="assets/readme/r6.svg" width="300" alt="Português, inglês e espanhol" /></p>

<picture><source media="(max-width: 600px)" srcset="assets/readme/t-telas-m.svg"><img src="assets/readme/t-telas.svg" width="100%" alt="Telas" /></picture>

<img src="assets/editor.png" width="100%" alt="Editor: linha do tempo, reprodutor e detalhes do projeto." />

<sub>Editor: linha do tempo, reprodutor e detalhes do projeto.</sub>

<img src="assets/gravar.png" width="100%" alt="Gravação: tela, webcam e narração sem sair do editor." />

<sub>Gravação: tela, webcam e narração sem sair do editor.</sub>

<picture><source media="(max-width: 600px)" srcset="assets/readme/t-mais-m.svg"><img src="assets/readme/t-mais.svg" width="100%" alt="Mais informações" /></picture>

</div>

## Requisitos
Windows 10 ou 11, 64 bits.

O instalador ainda não tem assinatura digital: o Windows pode mostrar o aviso "O Windows protegeu o computador". Baixe somente pela página de versões deste repositório.

## Extras baixados sob demanda
ffmpeg e os modelos de legenda e de recorte são baixados das fontes oficiais, com conferência SHA-256, quando você precisa deles. Veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Compilar
Precisa do SDK do .NET 8 e, para o instalador, do Inno Setup 6.

Os binários de terceiros não ficam no repositório. Antes de compilar, crie:
- `src/engine/whisper-vk/`: `whisper-cli.exe` do [whisper.cpp](https://github.com/ggml-org/whisper.cpp) 1.9.6 compilado com Vulkan
- `src/engine/whisper-cpu/`: build oficial do whisper.cpp para processador e o modelo Silero VAD v5.1.2
- `src/engine/webview2/MicrosoftEdgeWebview2Setup.exe`: instalador pequeno do [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)

```powershell
dotnet publish src -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o src/publish
```
```powershell
& "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe" src\EditorVideo.iss
```

## Licença
[MIT](LICENSE). Os componentes de terceiros mantêm as próprias licenças.

## Nome e logo
O nome "ZL Cut", a logo ZC e a marca 1Byte Labs pertencem à 1Byte Labs e **não fazem parte da licença MIT**. O código pode ser usado, modificado e distribuído conforme a licença, mas uma versão modificada precisa usar outro nome e outra logo, sem dar a entender que é oficial. Compartilhar o instalador oficial, sem alterações, é permitido.
