<!-- docs/iubenda.md -->
# Integrazione iubenda e visualizzazione del banner

## Diagnosi del 1 dicembre 2026

Il sito pubblico `https://dariopratola.pages.dev` contiene lo stesso widget presente in `index.html`:
`https://embeds.iubenda.com/widgets/0c80d40d-56ce-4ba1-aa1b-d0cd691873f2.js`.

La risposta pubblica del widget contiene:

- Cookie Solution attiva: `csEnabled: true`.
- Sito: `4381176`; cookie policy: `94157635`.
- Lingua disponibile: italiano.
- Consenso per categoria attivo: `perPurposeConsent: true`.
- Categorie dichiarate: `csPurposes: [1]`, cioè solo “Necessari”.

Il widget carica già configurazione remota, blocco preventivo e libreria Cookie Solution. Il file `cdn.iubenda.com/iubenda.js`, caricato separatamente a fine pagina, gestisce i link alle policy. Non occorre aggiungere un altro script `iubenda_cs.js`.

Nella libreria richiamata dal widget al momento dell'analisi (`core-it.js`, versione 1.110.1), la categoria 1 è sempre attiva e non modificabile. Il metodo `hasExpressed` considera soddisfatte le categorie non modificabili anche senza una preferenza salvata. Con il consenso per categoria attivo e la sola categoria 1, `isPreferenceExpressed()` risulta quindi vero e `shouldShowBanner()` sopprime il banner iniziale. Questa logica è stata verificata eseguendo i metodi estratti dalla risposta pubblica della libreria con un insieme vuoto di preferenze espresse.

La [cookie policy pubblica](https://www.iubenda.com/privacy-policy/94157635/cookie-policy) dichiara strumenti tecnici e Cloudflare. Nel codice applicativo esaminato non risultano integrazioni di analytics o pubblicità; questo controllo del repository non sostituisce una scansione dei servizi eventualmente aggiunti sull'hosting.

## Comportamento adottato

La configurazione locale imposta `localConsentDomainExact: true` prima del widget remoto, per salvare il cookie solo sull'host corrente. Senza questa opzione, la libreria servita calcola `.pages.dev` come dominio del cookie per `dariopratola.pages.dev`: il browser lo rifiuta perché è un suffisso pubblico. Il timestamp rimane disponibile in memoria dopo la scelta, ma al successivo caricamento la preferenza non è più presente. La [documentazione del dominio di consenso](https://www.iubenda.com/en/help/1205-how-to-configure-your-cookie-solution-advanced-guide-2/#local-consent-domain-and-path) descrive le opzioni per evitare la ricomparsa del banner quando il dominio predefinito non è appropriato. La preferenza resta gestita da iubenda, con la scadenza configurata dal widget; non viene aggiunto un salvataggio parallelo in `localStorage`.

Il banner viene mostrato anche alla prima visita con soli cookie necessari, come richiesto dal proprietario. In `index.html`, prima del widget remoto, il callback `onReady` verifica le preferenze tramite l'[API iubenda](https://www.iubenda.com/en/help/1205-how-to-configure-your-cookie-solution-advanced-guide-2/): se manca il `timestamp` di una scelta salvata, richiama `showBanner()`. Non usa `isPreferenceExpressed()`, che con la sola categoria necessaria risulta già vero. Se il banner è già presente, non lo apre una seconda volta. Dopo aver accettato, rifiutato o salvato le preferenze con i controlli iubenda, le visite successive rispettano la scelta memorizzata. Se la scelta viene cancellata o invalidata, il banner torna a comparire.

Il footer contiene “Preferenze cookie” in italiano e “Cookie preferences” in inglese, con lo stesso aspetto dei due badge iubenda: fondo bianco, bordo grigio, angoli leggermente arrotondati e simbolo verde. Gli stili sono ripresi dal foglio ufficiale `https://cdn.iubenda.com/iubenda_badge.css`, con una classe dedicata per evitare che il loader delle policy intercetti il clic sulle preferenze. Il comando usa `showBanner()` per aprire il banner su richiesta, anche dopo una precedente scelta.

Il banner usa le opzioni ufficiali `banner.position: "float-bottom-right"`, `banner.fontSize: "16px"` e `banner.showPurposesToggles: false`, impostate in `index.html` prima del widget. Appare come riquadro in basso a destra, con testo leggibile e senza la riga dei selettori nel primo livello; i controlli di accettazione, rifiuto e personalizzazione restano disponibili. Le categorie sono consultabili nel pannello di personalizzazione.

Il gestore React interroga l'API al momento del clic, quindi funziona anche se il footer viene montato dopo l'inizializzazione dello script esterno. Se iubenda non è ancora pronta, è bloccata o genera un errore, il link apre la cookie policy. I clic con modificatori mantengono la normale navigazione del browser.

L'icona fissa delle preferenze in basso a destra è disattivata tramite `floatingPreferencesButtonDisplay: false` e una regola CSS mirata a `.iubenda-tp-btn.iubenda-cs-preferences-link`. La sola opzione non basta nella configurazione attuale: il getter della libreria forza il valore a `true` quando `isFullCustomizationDisabled()` è vero e il valore richiesto è falso. Il problema è stato riprodotto in Chrome anche sulla versione locale aggiornata. La regola CSS esclude soltanto il pulsante flottante; l'accesso dal footer, il banner e le policy restano disponibili.

Non vengono aggiunte categorie inesistenti, cancellate preferenze o espressi consensi per conto del visitatore. Per il caso di soli cookie tecnici, vedere anche le [indicazioni iubenda sui requisiti italiani](https://www.iubenda.com/en/help/31246-italy-new-cookie-rules/).

## Verifica dopo la pubblicazione su Cloudflare Pages

1. Pubblicare con il flusso esistente: `pnpm build`, output `dist`.
2. Aprire `/`, raggiungere il footer e selezionare “Preferenze cookie” / “Cookie preferences”. Deve aprirsi il banner iubenda; con la configurazione attuale il contenuto resta in italiano anche nell'interfaccia inglese.
3. Chiudere il banner con uno dei controlli previsti da iubenda, quindi riaprirlo dal footer.
4. Verificare anche la navigazione da tastiera e la disposizione del footer su schermi piccoli.
5. Selezionare il link con il widget bloccato dagli strumenti di sviluppo: deve restare accessibile la cookie policy.
6. In una nuova sessione privata, verificare che il banner appaia automaticamente anche con la sola categoria “Necessari”. Dopo aver accettato, rifiutato o salvato le preferenze, ricaricare: il banner non deve riaprirsi automaticamente. Senza una scelta salvata, deve riapparire al successivo caricamento.
   Negli strumenti di sviluppo, verificare che il cookie `_iub_cs-s4381176` sia salvato sull'host corrente, senza tentativi di scrittura su `.pages.dev`.
7. Se in futuro vengono aggiunti servizi che richiedono consenso, aggiornarli realmente nella policy e nel configuratore iubenda e verificare sia la richiesta iniziale sia il blocco preventivo.

## Verifiche svolte e limiti

- HTML pubblico, risposta del widget e cookie policy scaricati e controllati.
- Verifica della logica di soppressione sui metodi della libreria iubenda effettivamente servita.
- Verifica del nuovo helper: API pronta, API non pronta, servizio assente, errore del servizio e ambiente senza `window`.
- Verifica del callback iniziale: prima visita, preferenze accettate/rifiutate/granulari, cancellazione delle preferenze e prevenzione delle aperture duplicate.
- `pnpm build`: superato.
- Rimozione del pulsante flottante verificata in Chrome: la regola `!important` è nel layer `base` per prevalere sugli stili `!important` non stratificati di iubenda. Il pulsante scompare anche dall'albero di accessibilità; apertura dal footer e successiva chiusura del banner verificate.
- `pnpm typecheck`: quattro errori preesistenti nei loader dei contenuti `education.ts` e `experiences.ts`, estranei all'integrazione iubenda.
- Verifica reale in Chrome sul sito locale: banner mostrato all'accesso iniziale, rifiuto salvato e rispettato dopo il ricaricamento, riapertura dal footer e stile del pulsante controllati. Il collegamento browser integrato non era disponibile; la verifica è stata eseguita tramite il controllo nativo di Chrome. La disposizione su schermi piccoli e il sito pubblicato restano da verificare.
- Modifiche preparate nel checkout locale; nessun deploy o aggiornamento dell'account iubenda eseguito.

### Correzione della persistenza su Cloudflare Pages

- Problema riprodotto in Chrome sul sito pubblico: dopo “Accetta”, `getPreferences()` contiene il timestamp ma il cookie `_iub_cs-s4381176` è assente.
- Confermata nella libreria `core-it.js` 1.110.1 la selezione errata del dominio `.pages.dev` e l'omissione dell'attributo `Domain` con `localConsentDomainExact: true`.
- Verifica temporanea nella sola scheda del sito pubblico: applicando l'opzione all'istanza caricata e accettando dal banner, il cookie viene salvato; dopo il ricaricamento il banner resta chiuso. Nessuna modifica al sito remoto o all'account iubenda.
- Versione locale aggiornata verificata tramite controllo nativo di Chrome: reset delle sole preferenze iubenda sul server locale, prima visita con banner, accettazione e ricaricamento senza banner, riapertura dal footer, rifiuto e ricaricamento senza banner.
- La correzione nel repository richiede una nuova pubblicazione per essere applicata a tutti i visitatori.
