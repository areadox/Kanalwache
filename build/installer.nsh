; Wird von electron-builder automatisch in den Windows-Installer eingebunden.
; Nach dem Installieren/Aktualisieren Windows anweisen, die Symbole neu zu laden –
; sonst zeigen Taskleiste und Verknüpfungen manchmal weiter ein altes oder leeres Symbol.
!macro customInstall
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend

; Beim Deinstallieren (nicht bei Updates) den Registry-Eintrag zur App-Kennung entfernen,
; den Kanalwache für Name und Symbol in Taskleiste und Benachrichtigungen anlegt.
!macro customUnInstall
  ${ifNot} ${isUpdated}
    DeleteRegKey HKCU "Software\Classes\AppUserModelId\de.areadox.kanalwache"
  ${endIf}
!macroend
