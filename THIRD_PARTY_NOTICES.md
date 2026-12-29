# ZL Cut — componentes de terceiros / Third-party components

ZL Cut (1Byte Labs) is free software. Its source repository contains no third-party binaries or models. Inside the
installer there are only: the caption engines (whisper.cpp with Vulkan, built by 1Byte Labs from the official
source, and the official whisper.cpp processor build), the Silero voice detector and Microsoft's small WebView2
setup, run only when WebView2 is missing (see the LICENSES.txt files under `engine/`). For everything else, when you need it, ZL Cut downloads each one **directly from its official source**,
checks its SHA-256 hash and stores it on your computer in `%LOCALAPPDATA%\EditorVideo`.

| Component | License | Official source |
|---|---|---|
| ffmpeg (full build 9.1) | GPL v3 | https://www.gyan.dev/ffmpeg/builds/ (ffmpeg.org) |
| whisper.cpp (CPU engine, build b5907) | MIT | https://github.com/ggml-org/whisper.cpp |
| Whisper models (small / large-v3-turbo) | MIT (OpenAI Whisper) | https://huggingface.co/ggerganov/whisper.cpp |
| whisper.cpp 1.9.6 with Vulkan (graphics-card engine, inside the installer) | MIT | https://github.com/ggml-org/whisper.cpp |
| Silero VAD v5.1.2 (voice detector) | MIT | https://huggingface.co/ggml-org/whisper-vad |
| ONNX Runtime (DirectML) | MIT | https://www.nuget.org/packages/Microsoft.ML.OnnxRuntime.DirectML |
| DirectML 1.15.4 | Microsoft license (redistributable in Windows apps) | https://www.nuget.org/packages/Microsoft.AI.DirectML |
| U²-Net (u2netp model, via rembg) | Apache-2.0 | https://github.com/danielgatis/rembg |
| rnnoise-models "leavened-quisling" (lq.rnnn) | no copyright (see repository README) | https://github.com/GregorR/rnnoise-models |
| Microsoft Visual C++ Redistributable (downloaded by the installer only when missing) | Microsoft license | https://learn.microsoft.com/cpp/windows/latest-supported-vc-redist |
| Microsoft Edge WebView2 (runtime) | Microsoft license | https://developer.microsoft.com/microsoft-edge/webview2/ |
| SharpCompress (7z extraction, linked into ZLCut.exe) | MIT | https://github.com/adamhathcock/sharpcompress |
| Microsoft.ML.OnnxRuntime.Managed (linked into ZLCut.exe) | MIT | https://github.com/microsoft/onnxruntime |

ffmpeg is a separate program that ZL Cut runs as an independent process; it is downloaded by the user from the
official source and is not redistributed by ZL Cut. Its source code is available from ffmpeg.org.
