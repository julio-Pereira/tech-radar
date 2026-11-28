# Diagnóstico da câmera (Fase 1.9, item 1)

Fora do build e do CI. Mede, para os 35 diagramas com `animacao` (`animados.txt`) e os 4 viewports do
plano (§3.4), a figura inline e o "Ampliar": tamanho natural, corte, escala de "Ajustar à tela",
menor rótulo nela e a fração da altura do diálogo que sobra para o diagrama. O resultado está em
`medidas.json`; o resumo e a leitura, em `web/docs/AUDITORIA-player-camera.md`, §1.4.

```bash
cd aggregator && go run .          # o site compilado
cd ../web && npx playwright test -c ../spikes/player-camera/playwright.config.js
```

Depois do PR da câmera, o mesmo medidor serve de "antes e depois".
