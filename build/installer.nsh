; Wird von electron-builder automatisch in den Windows-Installer eingebunden.
; Nach dem Installieren/Aktualisieren Windows anweisen, die Symbole neu zu laden –
; sonst zeigen Taskleiste und Verknüpfungen manchmal weiter ein altes oder leeres Symbol.
!macro customInstall
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend
