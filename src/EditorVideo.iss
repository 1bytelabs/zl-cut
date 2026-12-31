[Setup]
AppName=ZL Cut
AppVersion=2.45.0
AppPublisher=1Byte Labs
DefaultDirName={code:DefDirName}
UsePreviousAppDir=no
DefaultGroupName=ZL Cut
OutputDir=..\installer
OutputBaseFilename=ZLCut-Setup-2.45.0
SetupIconFile=icon.ico
UninstallDisplayIcon={app}\ZL-Cut-ZC.ico
Compression=lzma2/max
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
WizardStyle=modern dark
DisableWelcomePage=yes
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableReadyPage=yes
WizardSmallImageFile=installer-art\sm55.png,installer-art\sm83.png,installer-art\sm110.png
ChangesAssociations=yes
ShowLanguageDialog=yes
LanguageDetectionMethod=uilanguage

[Languages]
; Inglês primeiro: se o idioma do Windows não for pt/en/es, o instalador abre em inglês.
Name: "en"; MessagesFile: "compiler:Default.isl"
Name: "pt"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"
Name: "es"; MessagesFile: "compiler:Languages\Spanish.isl"

[CustomMessages]
en.DesktopIcon=Create a desktop shortcut
pt.DesktopIcon=Criar atalho na Área de Trabalho
es.DesktopIcon=Crear un acceso directo en el escritorio
en.RunApp=Open ZL Cut
pt.RunApp=Abrir o ZL Cut
es.RunApp=Abrir ZL Cut

en.StartTitle=Let's install
pt.StartTitle=Vamos instalar
es.StartTitle=Vamos a instalar
en.StartSub=Free. It takes less than a minute.
pt.StartSub=Gratuito. Leva menos de um minuto.
es.StartSub=Gratuito. Tarda menos de un minuto.
en.InstallIn=Install in
pt.InstallIn=Instalar em
es.InstallIn=Instalar en
en.Assoc=Open project files (.zlcut) with ZL Cut
pt.Assoc=Abrir arquivos de projeto (.zlcut) com o ZL Cut
es.Assoc=Abrir archivos de proyecto (.zlcut) con ZL Cut
en.Space=Takes about 150 MB
pt.Space=Ocupa cerca de 150 MB
es.Space=Ocupa unos 150 MB
en.Installing=Installing…
pt.Installing=Instalando…
es.Installing=Instalando…
en.DoneTitle=ZL Cut installed
pt.DoneTitle=ZL Cut instalado
es.DoneTitle=ZL Cut instalado
en.DoneBoth=It is in the Start Menu and on the Desktop.
pt.DoneBoth=Já está no Menu Iniciar e na Área de Trabalho.
es.DoneBoth=Ya está en el Menú Inicio y en el Escritorio.
en.DoneStart=It is in the Start Menu.
pt.DoneStart=Já está no Menu Iniciar.
es.DoneStart=Ya está en el Menú Inicio.
en.ProjFile=ZL Cut project
pt.ProjFile=Projeto do ZL Cut
es.ProjFile=Proyecto de ZL Cut

[Files]
Source: "publish\ZLCut.exe"; DestDir: "{app}"; Flags: ignoreversion; BeforeInstall: MostraArquivo
Source: "www\*"; DestDir: "{app}\www"; Flags: ignoreversion recursesubdirs; BeforeInstall: MostraArquivo
; ícone com nome próprio: o Windows não reaproveita o ícone antigo guardado em cache
Source: "icon.ico"; DestDir: "{app}"; DestName: "ZL-Cut-ZC.ico"; Flags: ignoreversion; BeforeInstall: MostraArquivo
Source: "..\THIRD_PARTY_NOTICES.md"; DestDir: "{app}"; Flags: ignoreversion; BeforeInstall: MostraArquivo
Source: "engine\whisper-vk\*"; DestDir: "{app}\engine\whisper-vk"; Flags: ignoreversion; BeforeInstall: MostraArquivo
Source: "engine\whisper-cpu\*"; DestDir: "{app}\engine\whisper-cpu"; Flags: ignoreversion; BeforeInstall: MostraArquivo
Source: "engine\webview2\MicrosoftEdgeWebview2Setup.exe"; DestDir: "{tmp}"; Flags: dontcopy
Source: "installer-art\side_*.bmp"; DestDir: "{tmp}"; Flags: dontcopy

[InstallDelete]
; componentes de terceiros não vão mais no instalador: são baixados das fontes oficiais (remove cópias de versões antigas)
Type: filesandordirs; Name: "{app}\ffmpeg"
Type: filesandordirs; Name: "{app}\gpuwhisper"
Type: filesandordirs; Name: "{app}\whisper"
; versões antigas chamavam o programa de "Editor de Video": remove a pasta e o executável antigos
Type: filesandordirs; Name: "{autopf}\Editor de Video"
Type: files; Name: "{app}\EditorVideo.exe"

[Icons]
Name: "{group}\ZL Cut"; Filename: "{app}\ZLCut.exe"; IconFilename: "{app}\ZL-Cut-ZC.ico"
Name: "{autodesktop}\ZL Cut"; Filename: "{app}\ZLCut.exe"; IconFilename: "{app}\ZL-Cut-ZC.ico"; Check: WantDesktop

; ícone da pasta do programa no Explorer
[Dirs]
Name: "{app}"; Attribs: readonly

[INI]
Filename: "{app}\desktop.ini"; Section: ".ShellClassInfo"; Key: "IconResource"; String: "ZL-Cut-ZC.ico,0"

[UninstallDelete]
Type: files; Name: "{app}\desktop.ini"

[Registry]
Root: HKA; Subkey: "Software\Classes\.zlcut"; ValueType: string; ValueData: "ZLCut.Project"; Flags: uninsdeletevalue; Check: WantAssoc
Root: HKA; Subkey: "Software\Classes\ZLCut.Project"; ValueType: string; ValueData: "{cm:ProjFile}"; Flags: uninsdeletekey; Check: WantAssoc
Root: HKA; Subkey: "Software\Classes\ZLCut.Project\DefaultIcon"; ValueType: string; ValueData: "{app}\ZL-Cut-ZC.ico,0"; Check: WantAssoc
Root: HKA; Subkey: "Software\Classes\ZLCut.Project\shell\open\command"; ValueType: string; ValueData: """{app}\ZLCut.exe"" ""%1"""; Check: WantAssoc

[Code]
// pasta padrão: ZL Cut. Quem já instalou em outro lugar (que não a pasta antiga "Editor de Video") mantém a escolha anterior.
function DefDirName(Param: String): String;
var
  v: String;
begin
  Result := ExpandConstant('{autopf}\ZL Cut');
  if RegQueryStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Uninstall\ZL Cut_is1', 'Inno Setup: App Path', v) or
     RegQueryStringValue(HKLM, 'Software\Microsoft\Windows\CurrentVersion\Uninstall\ZL Cut_is1', 'Inno Setup: App Path', v) then
    if (v <> '') and (Pos('\Editor de Video', v) = 0) then Result := v;
end;

// ---------- instalador em três telas: início, instalando (barra de progresso) e pronto ----------
var
  StartPage: TWizardPage;
  DirBox: TNewEdit;
  CkDesktop, CkAssoc: TNewCheckBox;
  Side: TBitmapImage;
  FileList: TNewMemo;
  PctLabel, DoneText: TNewStaticText;
  OpenBtn: TNewButton;

function WantDesktop: Boolean;
begin
  Result := CkDesktop.Checked;
end;

function WantAssoc: Boolean;
begin
  Result := CkAssoc.Checked;
end;

// lista dos arquivos que vão sendo copiados (só os 500 mais recentes ficam na tela)
procedure MostraArquivo;
var
  f, base: String;
begin
  f := ExpandConstant(CurrentFileName);
  base := AddBackslash(ExpandConstant('{app}'));
  if Pos(Lowercase(base), Lowercase(f)) = 1 then Delete(f, 1, Length(base));
  if FileList.Lines.Count > 500 then FileList.Lines.Delete(0);
  FileList.Lines.Add(f);
  FileList.SelStart := Length(FileList.Text);
  SendMessage(FileList.Handle, $00B7, 0, 0);
end;

function NewText(AParent: TWinControl; const Caption: String; X, Y, W, H, Size: Integer; Bold: Boolean): TNewStaticText;
begin
  Result := TNewStaticText.Create(WizardForm);
  Result.Parent := AParent;
  Result.AutoSize := False;
  Result.WordWrap := True;
  Result.Left := X;
  Result.Top := Y;
  Result.Width := W;
  Result.Height := H;
  if Size > 0 then Result.Font.Size := Size;
  if Bold then Result.Font.Style := [fsBold];
  Result.Caption := Caption;
end;

procedure BrowseClick(Sender: TObject);
var
  d: String;
begin
  d := DirBox.Text;
  if BrowseForFolder('', d, True) then
  begin
    if CompareText(ExtractFileName(d), 'ZL Cut') <> 0 then d := AddBackslash(d) + 'ZL Cut';
    DirBox.Text := d;
  end;
end;

procedure OpenClick(Sender: TObject);
var
  code: Integer;
begin
  ExecAsOriginalUser(ExpandConstant('{app}\ZLCut.exe'), '', '', SW_SHOWNORMAL, ewNoWait, code);
  WizardForm.NextButton.OnClick(WizardForm.NextButton);
end;

procedure InitializeWizard;
var
  art, w, h, x: Integer;
  P: TNewNotebookPage;
  Browse: TNewButton;
  lang: String;
begin
  art := ScaleX(220);
  WizardForm.ClientWidth := ScaleX(680);
  WizardForm.ClientHeight := ScaleY(430);
  WizardForm.MainPanel.Visible := False;
  WizardForm.Bevel1.Visible := False;
  WizardForm.Bevel.Visible := False;
  WizardForm.OuterNotebook.SetBounds(art, 0, WizardForm.ClientWidth - art, WizardForm.ClientHeight - ScaleY(48));
  x := ScaleX(26);
  w := WizardForm.OuterNotebook.Width - 2 * x;
  h := WizardForm.OuterNotebook.Height - ScaleY(30);
  WizardForm.InnerNotebook.SetBounds(x, ScaleY(24), w, h);

  lang := ActiveLanguage;
  ExtractTemporaryFile('side_' + lang + '.bmp');
  Side := TBitmapImage.Create(WizardForm);
  Side.Parent := WizardForm;
  Side.SetBounds(0, 0, art, WizardForm.ClientHeight);
  Side.Stretch := True;
  Side.Bitmap.LoadFromFile(ExpandConstant('{tmp}\side_' + lang + '.bmp'));
  Side.BringToFront;

  // 1 · início
  StartPage := CreateCustomPage(wpWelcome, CustomMessage('StartTitle'), '');
  NewText(StartPage.Surface, CustomMessage('StartTitle'), 0, 0, w, ScaleY(32), 16, True);
  NewText(StartPage.Surface, CustomMessage('StartSub'), 0, ScaleY(36), w, ScaleY(20), 0, False);
  NewText(StartPage.Surface, CustomMessage('InstallIn'), 0, ScaleY(78), w, ScaleY(18), 0, False);
  DirBox := TNewEdit.Create(WizardForm);
  DirBox.Parent := StartPage.Surface;
  DirBox.SetBounds(0, ScaleY(98), w - ScaleX(104), ScaleY(23));
  DirBox.Text := WizardForm.DirEdit.Text;
  Browse := TNewButton.Create(WizardForm);
  Browse.Parent := StartPage.Surface;
  Browse.SetBounds(w - ScaleX(96), ScaleY(96), ScaleX(96), ScaleY(27));
  Browse.Caption := SetupMessage(msgButtonWizardBrowse);
  Browse.OnClick := @BrowseClick;
  CkDesktop := TNewCheckBox.Create(WizardForm);
  CkDesktop.Parent := StartPage.Surface;
  CkDesktop.SetBounds(0, ScaleY(142), w, ScaleY(21));
  CkDesktop.Caption := CustomMessage('DesktopIcon');
  CkDesktop.Checked := True;
  CkAssoc := TNewCheckBox.Create(WizardForm);
  CkAssoc.Parent := StartPage.Surface;
  CkAssoc.SetBounds(0, ScaleY(170), w, ScaleY(21));
  CkAssoc.Caption := CustomMessage('Assoc');
  CkAssoc.Checked := True;
  NewText(StartPage.Surface, CustomMessage('Space'), 0, StartPage.SurfaceHeight - ScaleY(22), w, ScaleY(18), 0, False);

  // 2 · instalando
  P := WizardForm.InstallingPage;
  WizardForm.StatusLabel.Visible := False;
  WizardForm.FilenameLabel.Visible := False;
  NewText(P, CustomMessage('Installing'), 0, 0, w, ScaleY(32), 16, True);
  PctLabel := NewText(P, '0%', 0, ScaleY(36), w, ScaleY(18), 0, False);
  WizardForm.ProgressGauge.SetBounds(0, ScaleY(62), w, ScaleY(10));
  FileList := TNewMemo.Create(WizardForm);
  FileList.Parent := P;
  FileList.SetBounds(0, ScaleY(88), w, WizardForm.InnerNotebook.Height - ScaleY(88));
  FileList.ReadOnly := True;
  FileList.TabStop := False;
  FileList.WordWrap := False;
  FileList.ScrollBars := ssNone;
  FileList.Font.Name := 'Consolas';
  FileList.Font.Size := 8;

  // 3 · pronto
  WizardForm.WizardBitmapImage2.Visible := False;
  WizardForm.FinishedHeadingLabel.SetBounds(x, ScaleY(110), w, ScaleY(36));
  WizardForm.FinishedHeadingLabel.Caption := CustomMessage('DoneTitle');
  WizardForm.FinishedLabel.Visible := False;
  WizardForm.RunList.Visible := False;
  DoneText := NewText(WizardForm.FinishedPage, '', x, ScaleY(152), w, ScaleY(40), 0, False);
  OpenBtn := TNewButton.Create(WizardForm);
  OpenBtn.Parent := WizardForm.FinishedPage;
  OpenBtn.SetBounds(x, ScaleY(212), w, ScaleY(40));
  OpenBtn.Caption := CustomMessage('RunApp');
  OpenBtn.Font.Style := [fsBold];
  OpenBtn.OnClick := @OpenClick;
end;

procedure CurPageChanged(CurPageID: Integer);
begin
  Side.BringToFront;
  if CurPageID = StartPage.ID then
  begin
    WizardForm.NextButton.Caption := SetupMessage(msgButtonInstall);
    WizardForm.BackButton.Visible := False;
  end;
  if CurPageID = wpFinished then
  begin
    if WantDesktop then DoneText.Caption := CustomMessage('DoneBoth') else DoneText.Caption := CustomMessage('DoneStart');
  end;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = StartPage.ID then WizardForm.DirEdit.Text := DirBox.Text;
end;

procedure CurInstallProgressChanged(CurProgress, MaxProgress: Integer);
begin
  if MaxProgress > 0 then PctLabel.Caption := IntToStr((CurProgress div 100) * 100 div ((MaxProgress div 100) + 1)) + '%';
end;

// WebView2 desenha a tela do programa; o Windows 11 já traz, alguns Windows 10 não
function TemWebView2(): Boolean;
var
  v: String;
  k: String;
begin
  k := 'Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
  v := '';
  if not RegQueryStringValue(HKLM32, 'SOFTWARE\' + k, 'pv', v) then
    RegQueryStringValue(HKCU, 'Software\' + k, 'pv', v);
  Result := (v <> '') and (v <> '0.0.0.0');
end;

procedure InstalaWebView2();
var
  code: Integer;
begin
  if TemWebView2() then exit;
  ExtractTemporaryFile('MicrosoftEdgeWebview2Setup.exe');
  // precisa de internet; se falhar, a instalação segue e o Windows pode instalar depois
  Exec(ExpandConstant('{tmp}\MicrosoftEdgeWebview2Setup.exe'), '/silent /install', '', SW_HIDE, ewWaitUntilTerminated, code);
end;

// Visual C++: usado pelo motor de legendas no processador e pelo remover fundo
function TemVisualC(): Boolean;
begin
  Result := FileExists(ExpandConstant('{sys}\vcruntime140.dll')) and FileExists(ExpandConstant('{sys}\vcruntime140_1.dll'))
    and FileExists(ExpandConstant('{sys}\msvcp140.dll')) and FileExists(ExpandConstant('{sys}\vcomp140.dll'));
end;

procedure InstalaVisualC();
var
  code: Integer;
begin
  if TemVisualC() then exit;
  try
    // endereço de versão fixa (14.44.35211) com a impressão digital: o que não bater é recusado
    DownloadTemporaryFile('https://download.visualstudio.microsoft.com/download/pr/ced55bd0-7b56-4221-832d-ba87f2f40e8c/CC0FF0EB1DC3F5188AE6300FAEF32BF5BEEBA4BDD6E8E445A9184072096B713B/VC_redist.x64.exe',
      'VC_redist.x64.exe', 'cc0ff0eb1dc3f5188ae6300faef32bf5beeba4bdd6e8e445a9184072096b713b', nil);
    // o Windows pede permissão de administrador; se a pessoa recusar, o ZL Cut é instalado do mesmo jeito
    ShellExec('', ExpandConstant('{tmp}\VC_redist.x64.exe'), '/install /passive /norestart', '', SW_SHOWNORMAL, ewWaitUntilTerminated, code);
  except
    Log('Visual C++ não instalado: ' + GetExceptionMessage);
  end;
end;

// guarda o idioma escolhido no instalador para o programa abrir nele na primeira vez
procedure CurStepChanged(CurStep: TSetupStep);
var
  d: String;
  code: Integer;
begin
  if CurStep = ssPostInstall then
  begin
    InstalaWebView2();
    InstalaVisualC();
    d := ExpandConstant('{localappdata}\EditorVideo');
    ForceDirectories(d);
    SaveStringToFile(d + '\lang.txt', ActiveLanguage, False);
    // o Windows guarda os ícones em cache: pede para recarregar, senão o antigo continua aparecendo nos atalhos
    Exec(ExpandConstant('{sys}\ie4uinit.exe'), '-show', '', SW_HIDE, ewNoWait, code);
  end;
end;
