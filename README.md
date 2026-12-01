# EBANIS Furniture Designer (iPhone)

App SwiftUI per progettare mobili su misura.

**Funzioni:** elenco progetti salvati in locale · tipo (armadio, libreria, cassettiera, mobile TV, credenza) · materiale · dimensioni con slider · ripiani/ante/cassetti · anteprima frontale 2D in scala · preventivo indicativo · condivisione riepilogo.

## Avvio
1. Su un Mac con **Xcode 16+**, apri `EBANIS.xcodeproj`.
2. In *Signing & Capabilities* scegli il tuo Team (basta un Apple ID gratuito).
3. Seleziona il tuo iPhone (iOS 17+) o un simulatore e premi ▶︎.

---

# EBANIS Designer (Windows, cartella `desktop/`)

Programma per PC (Electron + Three.js): configuratore 3D di mobili, esploso con nomi italiani e distinta pezzi (CSV).

**Fase 1 (attuale):** parametri del mobile, moduli (divisori, ripiani, ante, cassetti), materiali per cassa/schiena/ante/top, esploso, distinta con bordi.
**Fase 2:** giunzioni e CNC (Biesse Rover 24 / NC1000). **Fase 3:** scena con più mobili.

## Sviluppo
```
cd desktop
npm install
npm start      # avvia il programma
npm test       # test del modello
```

## Creare l'.exe
La build per Windows parte da GitHub Actions (`.github/workflows/build-windows.yml`): a fine esecuzione l'.exe portatile è negli *artifact* del run. In locale, su Windows: `npm run dist`.
