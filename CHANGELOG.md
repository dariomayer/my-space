<!-- CHANGELOG.md -->
# Changelog

## [Unreleased]
### Fixed
- Selezione della voce del menu anticipata quando l'inizio della sezione raggiunge il 55% dell'altezza della finestra, con soglia adattiva su desktop e mobile.
- Indicatore del menu sincronizzato con Studi anche a fondo pagina, quando la sezione non può raggiungere la soglia superiore; aggiornamento anche al ridimensionamento e negli spazi tra sezioni.
- Cookie iubenda salvato sul solo host corrente per evitare il dominio `.pages.dev` e rispettare le preferenze dopo il ricaricamento su Cloudflare Pages.

### Added
- Corretta la persistenza dell'icona fissa iubenda quando la libreria forza la visualizzazione nonostante l'opzione disattivata.
- Disattivata l'icona fissa iubenda; preferenze accessibili dal pulsante nel footer.
- Banner iubenda compatto in basso a destra e stile “Preferenze cookie” allineato ai due badge delle policy.
- Visualizzazione del banner iubenda alla prima visita anche con soli cookie necessari, rispettando le scelte salvate; stile di “Preferenze cookie” allineato al pulsante GitHub.
- Link localizzato nel footer per aprire il banner iubenda, con fallback alla cookie policy quando il servizio non è disponibile.
- Diagnosi e istruzioni di verifica dell'integrazione iubenda in `docs/iubenda.md`.
- Scaffold iniziale React + Vite + TS
- Tailwind v4 base
- i18n (it/en)
- Documentazione e licenza
