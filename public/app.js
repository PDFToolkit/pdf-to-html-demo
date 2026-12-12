const COPY = {
  en: {
    eyebrow: 'PDFToolkit · live demonstration', title: 'From a PDF to a page you can use.',
    intro: 'Choose an example to compare its PDF with a web page. Or try your own tagged PDF: a PDF that includes a reading order and information about headings, lists and other content.',
    localHelp: 'Your own PDF is converted on the fly in this browser, without sending it to a server. Gallery examples were converted in advance.',
    seeResult: 'See the result', backExamples: 'Back to examples', sourcePdf: 'Download source PDF',
    private: 'Your PDF stays in this browser', upload: 'Try your own tagged PDF',
    uploadHelp: 'Drop a PDF here, or choose a file. Up to 8 MiB. No upload, no account.',
    choose: 'Choose a PDF', cancel: 'Cancel', clear: 'Clear my file',
    idle: 'The conversion engine loads only when you choose a file.',
    samples: 'Explore the examples', samplesHint: 'Real PDFs · real converter output',
    loading: 'Loading the example…', 'loading-runtime': 'Loading PHP for your browser…',
    'loading-library': 'Preparing the converter…', converting: 'Converting your PDF locally…',
    complete: 'Conversion complete. Your file has not left this browser.', cancelled: 'Conversion cancelled.',
    tooLarge: 'Choose a PDF smaller than 8 MiB.', notPdf: 'This file does not appear to be a PDF.',
    invalidPdf: 'This PDF is damaged, or its structure cannot be read safely: it cannot be converted.',
    timeout: 'This document exceeded the 30-second limit. Try a smaller or simpler tagged PDF.',
    loadError: 'The example could not be loaded. Reload the page to try again.',
    engineError: 'The local conversion engine could not load or run. Reload the page and check whether your browser blocks WebAssembly or Worker scripts.',
    runtime_download: 'A file needed by the local converter could not be downloaded. Reload the page and check your connection or content-blocking settings.',
    runtime_integrity: 'A downloaded converter file did not match the expected version. Reload the page to download it again; the file was not executed.',
    runtime_initialization: 'The browser could not initialize the local PHP engine. Check whether WebAssembly or Worker scripts are blocked, then reload the page.',
    'checking-runtime': 'Checking browser capabilities…',
    'initializing-runtime': 'Starting PHP in your browser…',
    'initializing-library': 'Starting the local converter…',
    wasm_unavailable: 'WebAssembly could not run in the conversion Worker. The examples remain available. The diagnostic below can help investigate your browser or site permissions.',
    runtime_capability: 'A browser capability needed by the local converter is unavailable in the conversion Worker. The examples remain available. The diagnostic below can help investigate your browser or site permissions.',
    capability_secureContext: 'The local converter needs a secure context, which this page does not have. Open the demo over HTTPS or from localhost.',
    capability_worker: 'Web Workers are turned off or blocked for this page, so the local converter cannot run. Check the browser settings and extensions that restrict Worker scripts, allow them for this site, then reload the page. The examples remain available.',
    capability_webAssembly: 'WebAssembly is turned off or blocked for this page, so the local converter cannot run. Check the browser settings and extensions that restrict WebAssembly, allow it for this site, then reload the page. The examples remain available.',
    capability_crypto: 'This browser does not provide the Web Crypto functions the local converter uses to verify its files. Use a current version of your browser.',
    capability_decompressionStream: 'This browser does not provide DecompressionStream, which the local converter uses to unpack its engine. Use a current version of your browser. The examples remain available.',
    startup_timeout: 'The local converter did not finish starting within 30 seconds. This includes downloading and preparing the engine; your PDF has not reached conversion. Reload the page to try again.',
    startupDetails: 'Conversion engine diagnostic', startupHelp: 'You can share this report when asking for help. It contains only the application version, failure code, stage, engine variant and browser capability flags. No PDF data or filename is included. Nothing is sent automatically.',
    startupReport: 'Diagnostic report', copyReport: 'Copy diagnostic', selectReport: 'Select and copy the report below.',
    library_initialization: 'The local PDF converter could not be prepared. Reload the page to try again.',
    conversionError: 'This PDF could not be converted with the demonstration profile.',
    compare: 'Compare', html: 'HTML result', pdf: 'Source PDF', code: 'HTML code', diagnostics: 'Diagnostics', structure: 'PDF structure',
    inspecting: 'Inspecting the original PDF structure locally…',
    structureHelp: 'Explore the structure read from the original PDF, independently of HTML conversion. Values are displayed as inert text; associated files and streams are not opened or executed. This is an inspection, not a PDF conformance check.',
    structureTree: 'Tag tree', structureDetails: 'Original properties', structureDocument: 'Document', structurePages: 'Pages', structureRoles: 'Role mappings', structureFiles: 'Associated files',
    structureEmpty: 'No structure tree was found. Document properties and page references remain available.',
    structureMissing: 'Structure inspection is unavailable for this document. HTML conversion has its own result and limits.',
    structurePending: 'The PDF structure is being read…', structurePartial: 'This inspection is incomplete. Some information was omitted by a processing limit or an unreadable reference; see the diagnostics below.',
    structureDisplayLimit: 'The display limit was reached. Download the inspection JSON to read the captured information.',
    structureMore: 'Show more', structureSelect: 'Show properties', structureReference: 'Object reference', structurePage: 'Page', structureChildren: 'Children',
    structureDownload: 'Download inspection JSON', structureSource: 'Original PDF SHA-256', structureNoEntries: 'No entries',
    htmlPending: 'HTML conversion is still running. The PDF structure and original file are already available.',
    htmlUnavailable: 'HTML conversion could not finish. The original PDF and any completed structure inspection remain available.',
    partialComplete: 'The PDF was inspected, but HTML conversion could not finish. Its original structure is still available.',
    source: 'Source PDF', result: 'Derived HTML', semantic: 'Semantic, reflowable content',
    downloadPdf: 'Download PDF', downloadHtml: 'Download HTML + assets', copy: 'Copy HTML', copied: 'Copied',
    observe: 'What to try', inputLabel: 'Your document', inputDescription: 'Read locally in your browser. Structure inspection and HTML conversion have separate results.',
    noDiagnostics: 'No diagnostics were reported for this conversion.',
    diagnosticHelp: 'These messages describe omissions, adaptations or unsupported features in this particular conversion.',
    provenance: 'Reproduce this example', generator: 'View the generating source code', downloadCode: 'Download source code', latexProvenance: 'Download LaTeX build provenance',
    generated: 'Pre-generated with PDFToolkit', live: 'Processed in your browser',
    version: 'HTML converter', elapsed: 'Conversion time', bytes: 'Source size',
    boundary: 'This converts tagged PDF structure into HTML. It is not OCR or a page-layout replica. PDF scripts and remote resources are disabled for your files; missing graphics capabilities are reported in the diagnostics.',
    profileBasic: 'Default safe profile', profileReset: 'Library-owned form reset enabled',
    profileSignature: 'Chosen test certificate · integrity check', profileRendering: 'Explicit Poppler rendering',
    advanced: 'This example includes an explicitly configured capability. Importing its PDF with the default browser profile may produce a different result; see the diagnostics.',
    empty: 'Choose an example or a tagged PDF to begin.', resetNote: 'Change a field, then use the reset control inside the result.',
    untagged: 'This PDF has no usable tagged structure. Try a tagged PDF; this demo does not infer reading order or run OCR.',
    encrypted: 'This PDF is encrypted. This browser demo does not ask for credentials; use the documented authentication API in your application.',
    unavailable: 'The conversion was rejected by the configured resource limits or the supported input profile.',
    codeHelp: 'The readable view adds colour and visual indentation only. It preserves every character, including spaces in MathML. Copy HTML and downloads always use the original converter output.',
    readableCode: 'Readable view', originalCode: 'Original source', codeLimit: 'This large source is shown without visual formatting to keep the page responsive.',
    sourceHelp: 'Use Download PDF to open your original file in a PDF reader. The converted content is available in the HTML result tab.', sourceLink: 'Source and reproduction instructions',
    previewLimit: 'This result is too large for the isolated preview. You can still inspect its HTML code and download the original HTML with its assets.',
  },
  fr: {
    eyebrow: 'PDFToolkit · démonstration interactive', title: 'Du PDF à une page que l’on peut utiliser.',
    intro: 'Choisissez un exemple pour comparer son PDF à une page web. Ou essayez votre propre PDF balisé : un PDF contenant un ordre de lecture et des informations sur les titres, listes et autres contenus.',
    localHelp: 'Votre propre PDF est converti à la demande dans ce navigateur, sans envoi à un serveur. Les exemples de la galerie ont été convertis à l’avance.',
    seeResult: 'Voir le résultat', backExamples: 'Revenir aux exemples', sourcePdf: 'Télécharger le PDF source',
    private: 'Votre PDF reste dans ce navigateur', upload: 'Essayez votre propre PDF balisé',
    uploadHelp: 'Déposez un PDF ici ou choisissez un fichier. Jusqu’à 8 Mio. Aucun envoi, aucun compte.',
    choose: 'Choisir un PDF', cancel: 'Annuler', clear: 'Effacer mon fichier',
    idle: 'Le moteur de conversion se charge uniquement lorsque vous choisissez un fichier.',
    samples: 'Explorer les exemples', samplesHint: 'De vrais PDF · du HTML réellement dérivé',
    loading: 'Chargement de l’exemple…', 'loading-runtime': 'Chargement de PHP pour votre navigateur…',
    'loading-library': 'Préparation du convertisseur…', converting: 'Conversion locale de votre PDF…',
    complete: 'Conversion terminée. Votre fichier n’a pas quitté ce navigateur.', cancelled: 'Conversion annulée.',
    tooLarge: 'Choisissez un PDF de moins de 8 Mio.', notPdf: 'Ce fichier ne semble pas être un PDF.',
    invalidPdf: 'Ce PDF est endommagé, ou sa structure ne peut pas être lue de façon sûre : il ne peut pas être converti.',
    timeout: 'Ce document a dépassé la limite de 30 secondes. Essayez un PDF balisé plus petit ou plus simple.',
    loadError: 'Impossible de charger cet exemple. Rechargez la page pour réessayer.',
    engineError: 'Le moteur de conversion local n’a pas pu se charger ou s’exécuter. Rechargez la page et vérifiez si le navigateur bloque WebAssembly ou les scripts Worker.',
    runtime_download: 'Un fichier nécessaire au convertisseur local n’a pas pu être téléchargé. Rechargez la page et vérifiez votre connexion ou les paramètres de blocage de contenu.',
    runtime_integrity: 'Un fichier téléchargé du convertisseur ne correspond pas à la version attendue. Rechargez la page pour le télécharger à nouveau ; ce fichier n’a pas été exécuté.',
    runtime_initialization: 'Le navigateur n’a pas pu initialiser le moteur PHP local. Vérifiez si WebAssembly ou les scripts Worker sont bloqués, puis rechargez la page.',
    'checking-runtime': 'Vérification des capacités du navigateur…',
    'initializing-runtime': 'Démarrage de PHP dans le navigateur…',
    'initializing-library': 'Démarrage du convertisseur local…',
    wasm_unavailable: 'WebAssembly n’a pas pu s’exécuter dans le Worker de conversion. Les exemples restent disponibles. Le diagnostic ci-dessous peut aider à examiner le navigateur ou les autorisations du site.',
    runtime_capability: 'Une capacité du navigateur nécessaire au convertisseur local est indisponible dans le Worker de conversion. Les exemples restent disponibles. Le diagnostic ci-dessous peut aider à examiner le navigateur ou les autorisations du site.',
    capability_secureContext: 'Le convertisseur local exige un contexte sécurisé, que cette page n’a pas. Ouvrez la démo en HTTPS ou depuis localhost.',
    capability_worker: 'Les Workers sont désactivés ou bloqués pour cette page : le convertisseur local ne peut pas s’exécuter. Vérifiez les réglages du navigateur et les extensions qui restreignent les scripts Worker, autorisez-les pour ce site, puis rechargez la page. Les exemples restent disponibles.',
    capability_webAssembly: 'WebAssembly est désactivé ou bloqué pour cette page : le convertisseur local ne peut pas s’exécuter. Vérifiez les réglages du navigateur et les extensions qui restreignent WebAssembly, autorisez-le pour ce site, puis rechargez la page. Les exemples restent disponibles.',
    capability_crypto: 'Ce navigateur ne fournit pas les fonctions Web Crypto que le convertisseur local utilise pour vérifier ses fichiers. Utilisez une version récente de votre navigateur.',
    capability_decompressionStream: 'Ce navigateur ne fournit pas DecompressionStream, que le convertisseur local utilise pour décompresser son moteur. Utilisez une version récente de votre navigateur. Les exemples restent disponibles.',
    startup_timeout: 'Le convertisseur local n’a pas terminé son démarrage en 30 secondes. Ce délai inclut le téléchargement et la préparation du moteur ; votre PDF n’a pas atteint la conversion. Rechargez la page pour réessayer.',
    startupDetails: 'Diagnostic du moteur de conversion', startupHelp: 'Vous pouvez partager ce rapport pour demander de l’aide. Il contient uniquement la version de l’application, le code d’erreur, l’étape, la variante du moteur et les indicateurs de capacités du navigateur. Il ne contient ni données ni nom du PDF. Rien n’est envoyé automatiquement.',
    startupReport: 'Rapport de diagnostic', copyReport: 'Copier le diagnostic', selectReport: 'Sélectionnez et copiez le rapport ci-dessous.',
    library_initialization: 'Le convertisseur PDF local n’a pas pu être préparé. Rechargez la page pour réessayer.',
    conversionError: 'Ce PDF n’a pas pu être converti avec le profil de démonstration.',
    compare: 'Comparer', html: 'Résultat HTML', pdf: 'PDF source', code: 'Code HTML', diagnostics: 'Diagnostics', structure: 'Structure PDF',
    inspecting: 'Inspection locale de la structure PDF originale…',
    structureHelp: 'Explorez la structure lue dans le PDF original, indépendamment de sa conversion HTML. Les valeurs sont du texte inerte ; les fichiers associés et les flux ne sont ni ouverts ni exécutés. Il s’agit d’une inspection, pas d’un contrôle de conformité PDF.',
    structureTree: 'Arbre des balises', structureDetails: 'Propriétés originales', structureDocument: 'Document', structurePages: 'Pages', structureRoles: 'Correspondances de rôles', structureFiles: 'Fichiers associés',
    structureEmpty: 'Aucun arbre de structure trouvé. Les propriétés du document et les références aux pages restent disponibles.',
    structureMissing: 'L’inspection de structure est indisponible pour ce document. La conversion HTML possède son propre résultat et ses propres limites.',
    structurePending: 'Lecture de la structure PDF en cours…', structurePartial: 'Cette inspection est incomplète. Certaines informations ont été omises en raison d’une limite ou d’une référence illisible ; consultez les diagnostics ci-dessous.',
    structureDisplayLimit: 'La limite d’affichage est atteinte. Téléchargez le JSON d’inspection pour consulter les informations recueillies.',
    structureMore: 'Afficher la suite', structureSelect: 'Afficher les propriétés', structureReference: 'Référence d’objet', structurePage: 'Page', structureChildren: 'Enfants',
    structureDownload: 'Télécharger le JSON d’inspection', structureSource: 'SHA-256 du PDF original', structureNoEntries: 'Aucune entrée',
    htmlPending: 'La conversion HTML est encore en cours. La structure PDF et le fichier original sont déjà disponibles.',
    htmlUnavailable: 'La conversion HTML n’a pas pu aboutir. Le PDF original et toute inspection de structure terminée restent disponibles.',
    partialComplete: 'Le PDF a été inspecté, mais la conversion HTML n’a pas pu aboutir. Sa structure originale reste disponible.',
    source: 'PDF source', result: 'HTML dérivé', semantic: 'Contenu sémantique et adaptable',
    downloadPdf: 'Télécharger le PDF', downloadHtml: 'Télécharger HTML + ressources', copy: 'Copier le HTML', copied: 'Copié',
    observe: 'À essayer', inputLabel: 'Votre document', inputDescription: 'Lu localement dans votre navigateur. L’inspection de structure et la conversion HTML ont des résultats distincts.',
    noDiagnostics: 'Aucun diagnostic signalé pour cette conversion.',
    diagnosticHelp: 'Ces messages décrivent les omissions, adaptations ou fonctions non prises en charge pour cette conversion précise.',
    provenance: 'Reproduire cet exemple', generator: 'Voir le code source de génération', downloadCode: 'Télécharger le code source', latexProvenance: 'Télécharger la provenance du build LaTeX',
    generated: 'Pré-généré avec PDFToolkit', live: 'Traité dans votre navigateur',
    version: 'Convertisseur HTML', elapsed: 'Temps de conversion', bytes: 'Taille de la source',
    boundary: 'Le convertisseur transforme la structure d’un PDF balisé en HTML. Il ne fait ni OCR ni reproduction de la mise en page. Les scripts PDF et ressources distantes sont désactivés pour vos fichiers ; les capacités graphiques manquantes sont signalées dans les diagnostics.',
    profileBasic: 'Profil sûr par défaut', profileReset: 'Réinitialisation gérée par la bibliothèque',
    profileSignature: 'Certificat de test choisi · contrôle d’intégrité', profileRendering: 'Rendu Poppler explicitement configuré',
    advanced: 'Cet exemple utilise une capacité explicitement configurée. Importer son PDF avec le profil navigateur par défaut peut produire un autre résultat ; consultez les diagnostics.',
    empty: 'Choisissez un exemple ou un PDF balisé pour commencer.', resetNote: 'Modifiez un champ, puis utilisez le bouton de réinitialisation dans le résultat.',
    untagged: 'Ce PDF ne possède pas de structure balisée exploitable. Essayez un PDF balisé ; cette démo ne déduit pas l’ordre de lecture et ne fait pas d’OCR.',
    encrypted: 'Ce PDF est chiffré. Cette démo ne demande pas d’identifiants ; utilisez l’API d’authentification documentée dans votre application.',
    unavailable: 'La conversion a été refusée par les limites de ressources ou le profil de fichiers pris en charge.',
    codeHelp: 'La vue lisible ajoute seulement des couleurs et une indentation visuelle. Elle conserve chaque caractère, y compris les espaces dans MathML. Copier le HTML et les téléchargements utilisent toujours la sortie originale du convertisseur.',
    readableCode: 'Vue lisible', originalCode: 'Source originale', codeLimit: 'Cette source volumineuse est affichée sans mise en forme visuelle pour préserver la réactivité de la page.',
    sourceHelp: 'Utilisez Télécharger le PDF pour ouvrir votre fichier original dans un lecteur PDF. Le contenu converti est disponible dans l’onglet Résultat HTML.', sourceLink: 'Sources et instructions de reproduction',
    previewLimit: 'Ce résultat est trop volumineux pour l’aperçu isolé. Vous pouvez consulter son code HTML et télécharger le HTML original avec ses ressources.',
  },
};

export class DemoAsset {
  constructor(base, record) {
    if (!record || typeof record.path !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_./-]*$/.test(record.path)
        || record.path.split('/').some(part => part === '.' || part === '..' || part === '')
        || !/^[a-f0-9]{64}$/.test(record.sha256) || !Number.isSafeInteger(record.bytes) || record.bytes < 0 || record.bytes > 32 * 1024 * 1024) {
      throw new Error('Invalid example asset inventory');
    }
    this.url = new URL(record.path, base);
    this.record = record;
  }
  async read(signal) {
    const response = await fetch(this.url, {signal, credentials: 'omit', redirect: 'error'});
    if (!response.ok) throw new Error('Example asset unavailable');
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length !== this.record.bytes) throw new Error('Example asset size mismatch');
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(n => n.toString(16).padStart(2, '0')).join('');
    if (hash !== this.record.sha256) throw new Error('Example asset hash mismatch');
    return bytes;
  }
}

export class PreviewDocument {
  constructor(artifact, urls) {
    this.artifact = artifact;
    this.urls = urls;
    this.remainingCharacters = 16 * 1024 * 1024;
  }
  build() {
    // Reserve the source, DOM and serialization before constructing the preview.
    this.reserve(this.artifact.html.length * 3);
    const document = new DOMParser().parseFromString(this.artifact.html, 'text/html');
    const assets = new Map(this.artifact.assets.map(asset => [asset.filename, asset]));
    const mapped = new Map();
    for (const asset of assets.values()) {
      mapped.set(asset.filename, this.dataUrl(asset.bytes, asset.mediaType));
    }
    const remapCss = css => css.replace(/url\(\s*(['"]?)([A-Za-z0-9_.-]+)\1\s*\)/gi,
      (match, quote, filename) => {
        if (!mapped.has(filename)) return match;
        this.reserve(mapped.get(filename).length + 7);
        return 'url("' + mapped.get(filename) + '")';
      });
    for (const asset of assets.values()) {
      if (asset.mediaType !== 'text/css') continue;
      const css = remapCss(new TextDecoder().decode(asset.bytes));
      mapped.set(asset.filename, this.dataUrl(new TextEncoder().encode(css), 'text/css'));
    }
    document.querySelectorAll('base,meta[http-equiv],iframe,object,embed').forEach(node => node.remove());
    for (const node of document.querySelectorAll('*')) {
      for (const attribute of [...node.attributes]) {
        if (/^on/i.test(attribute.name) || ['action', 'formaction', 'ping', 'target', 'srcdoc'].includes(attribute.name)) node.removeAttribute(attribute.name);
      }
      for (const attribute of ['src', 'href', 'poster', 'xlink:href']) {
        if (!node.hasAttribute(attribute)) continue;
        const value = node.getAttribute(attribute);
        if (mapped.has(value)) { this.reserve(mapped.get(value).length); node.setAttribute(attribute, mapped.get(value)); }
        else if (!value.startsWith('#') && !/^data:image\/(png|jpeg|gif|webp);base64,/i.test(value)) node.removeAttribute(attribute);
      }
      node.removeAttribute('srcset');
    }
    for (const style of document.querySelectorAll('style')) style.textContent = remapCss(style.textContent);
    for (const node of document.querySelectorAll('[style]')) node.setAttribute('style', remapCss(node.getAttribute('style')));
    const scriptHashes = [];
    for (const script of document.querySelectorAll('script')) {
      const original = [...mapped.entries()].find(([, url]) => url === script.getAttribute('src'));
      if (!this.artifact.trustedReset || !original || !['application/javascript', 'text/javascript'].includes(assets.get(original[0]).mediaType)
          || !/^pdf-script-[a-f0-9]{64}\.js$/.test(original[0])) { script.remove(); continue; }
      const hash = original[0].slice('pdf-script-'.length, -3);
      scriptHashes.push("'sha256-" + btoa(String.fromCharCode(...hash.match(/../g).map(pair => parseInt(pair, 16)))) + "'");
      script.removeAttribute('src');
      script.textContent = new TextDecoder().decode(assets.get(original[0]).bytes);
    }
    for (const link of document.querySelectorAll('link')) {
      if (link.rel !== 'stylesheet' || ![...mapped.values()].includes(link.href)) link.remove();
    }
    const csp = document.createElement('meta');
    csp.httpEquiv = 'Content-Security-Policy';
    csp.content = "default-src 'none'; img-src data:; style-src 'unsafe-inline' data:; font-src data:; script-src "
      + (scriptHashes.length ? scriptHashes.join(' ') : "'none'") + "; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
    document.head.prepend(csp);
    return '<!doctype html>\n' + document.documentElement.outerHTML;
  }
  dataUrl(bytes, mediaType) {
    this.reserve(Math.ceil(bytes.length / 3) * 4 + mediaType.length + 16);
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 32768) binary += String.fromCharCode(...bytes.subarray(offset, offset + 32768));
    return 'data:' + mediaType + ';base64,' + btoa(binary);
  }
  reserve(characters) {
    if (!Number.isSafeInteger(characters) || characters < 0 || characters > this.remainingCharacters) {
      throw Object.assign(new Error('Preview expansion limit exceeded'), {code: 'preview_limit'});
    }
    this.remainingCharacters -= characters;
  }
}

/** A source display, never an HTML serializer or a transformation of the result. */
export class HtmlSourceView {
  constructor(source, copy) {
    this.source = source;
    this.copy = copy;
    this.mode = 'original';
    this.voidElements = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  }
  render() {
    const container = document.createElement('div');
    const controls = document.createElement('div'); controls.className = 'demo-inspection demo-code-controls';
    const help = document.createElement('p'); help.textContent = this.copy.codeHelp;
    const actions = document.createElement('div'); actions.className = 'demo-actions';
    this.buttons = new Map();
    for (const [mode, label] of [['readable', this.copy.readableCode], ['original', this.copy.originalCode]]) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'demo-button'; button.textContent = label;
      button.addEventListener('click', () => this.show(mode)); this.buttons.set(mode, button); actions.append(button);
    }
    const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'demo-button'; copy.textContent = this.copy.copy;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(this.source); copy.textContent = this.copy.copied; } catch { /* The selectable source remains available. */ }
    });
    actions.append(copy);
    this.notice = document.createElement('p'); this.notice.textContent = this.copy.codeLimit; this.notice.hidden = true;
    controls.append(help, actions, this.notice);
    this.code = document.createElement('pre'); this.code.className = 'demo-code'; this.code.tabIndex = 0;
    this.code.addEventListener('copy', event => {
      const selection = document.getSelection();
      if (!event.clipboardData || !selection?.rangeCount || !this.code.contains(selection.anchorNode) || !this.code.contains(selection.focusNode)) return;
      // Range text does not insert the visual line breaks used by block spans.
      const ranges = Array.from({length: selection.rangeCount}, (_, index) => selection.getRangeAt(index).toString());
      event.clipboardData.setData('text/plain', ranges.join('')); event.preventDefault();
    });
    container.append(controls, this.code); this.show(this.mode); return container;
  }
  show(mode) {
    this.mode = mode;
    for (const [name, button] of this.buttons) button.setAttribute('aria-pressed', String(name === mode));
    this.code.dataset.mode = mode;
    this.notice.hidden = true;
    if (mode === 'original') { this.code.textContent = this.source; return; }
    const fragment = this.formatted();
    if (fragment === null) { this.code.textContent = this.source; this.notice.hidden = false; }
    else this.code.replaceChildren(fragment);
  }
  formatted() {
    if (this.source.length > 1024 * 1024) return null;
    const fragment = document.createDocumentFragment(), stack = [];
    let offset = 0, count = 0;
    while (offset < this.source.length) {
      if (++count > 20000) return null;
      const end = this.tokenEnd(offset, stack.at(-1));
      const value = this.source.slice(offset, end);
      const rawText = ['script', 'style', 'textarea', 'title'].includes(stack.at(-1)) && !new RegExp('^</' + stack.at(-1) + '(?=[\\s>])', 'i').test(value);
      const tag = rawText ? null : value.match(/^<(\/?)\s*([a-z][a-z0-9:-]*)(?:\s|\/?>)/i);
      const name = tag?.[2].toLowerCase();
      if (tag?.[1]) {
        const index = stack.lastIndexOf(name);
        if (index >= 0) stack.length = index;
      }
      const span = document.createElement('span');
      span.className = 'demo-source-token ' + (value.startsWith('<!--') ? 'demo-source-comment' : tag || /^<!/.test(value) ? 'demo-source-markup' : 'demo-source-text');
      span.style.setProperty('--source-depth', String(Math.min(stack.length, 12)));
      span.textContent = value; fragment.append(span);
      if (tag && !tag[1] && !this.voidElements.has(name) && !/\/\s*>$/.test(value)) stack.push(name);
      offset = end;
    }
    return fragment;
  }
  tokenEnd(offset, parent) {
    const source = this.source;
    if (['script', 'style', 'textarea', 'title'].includes(parent)) {
      const closing = new RegExp('</' + parent + '(?=[\\s>])', 'ig'); closing.lastIndex = offset;
      const match = closing.exec(source);
      if (!match) return source.length;
      if (match.index > offset) return match.index;
    }
    for (const [start, finish] of [['<!--', '-->'], ['<![CDATA[', ']]>']]) {
      if (source.startsWith(start, offset)) {
        const end = source.indexOf(finish, offset + start.length);
        return end < 0 ? source.length : end + finish.length;
      }
    }
    if (source[offset] === '<' && /^<(?:\/?[a-z]|!|\?)/i.test(source.slice(offset, offset + 3))) {
      let quote = null;
      for (let index = offset + 1; index < source.length; index++) {
        const character = source[index];
        if (quote !== null) { if (character === quote) quote = null; }
        else if (character === '"' || character === "'") quote = character;
        else if (character === '>') return index + 1;
      }
      return source.length;
    }
    const next = source.indexOf('<', offset + 1);
    return next < 0 ? source.length : next;
  }
}

/** Validates the bounded, versioned Reader snapshot without interpreting PDF values. */
export class PdfInspection {
  constructor(wrapper) {
    const snapshot = wrapper?.inspection;
    if (!wrapper || !/^[a-f0-9]{64}$/.test(wrapper.source?.sha256) || !Number.isSafeInteger(wrapper.source?.bytes)
        || wrapper.source.bytes < 1 || wrapper.source.bytes > 8 * 1024 * 1024 || snapshot?.schemaVersion !== 1
        || !snapshot.document || typeof snapshot.document !== 'object' || typeof snapshot.truncated !== 'boolean') {
      throw new Error('Invalid PDF inspection');
    }
    for (const key of ['pages', 'roots', 'nodes', 'objects', 'roleMappings', 'associatedFiles', 'diagnostics']) {
      if (!Array.isArray(snapshot[key]) || snapshot[key].length > 30000) throw new Error('Invalid PDF inspection collection');
    }
    // Reject excessive data before formatting it or constructing any DOM nodes.
    const pending = [[wrapper, 0]];
    let values = 0, characters = 0;
    while (pending.length) {
      const [value, depth] = pending.pop();
      // Typed dictionaries add arrays and entry objects around each PDF level.
      if (++values > 250000 || depth > 256) throw new Error('PDF inspection exceeds its display input budget');
      if (typeof value === 'string') characters += value.length;
      else if (value && typeof value === 'object') {
        const entries = Object.entries(value);
        if (entries.length > 30000) throw new Error('PDF inspection collection exceeds its budget');
        for (const [key, child] of entries) { characters += key.length; pending.push([child, depth + 1]); }
      } else if (value !== null && !['number', 'boolean'].includes(typeof value)) throw new Error('Invalid PDF inspection value');
      if (characters > 8 * 1024 * 1024) throw new Error('PDF inspection exceeds its text budget');
    }
    this.json = JSON.stringify(wrapper);
    if (new TextEncoder().encode(this.json).byteLength > 8 * 1024 * 1024) throw new Error('PDF inspection exceeds its byte budget');
    this.wrapper = wrapper;
    this.snapshot = snapshot;
    this.nodes = new Map();
    for (const node of snapshot.nodes) {
      if (!node || typeof node.id !== 'string' || node.id.length > 256 || this.nodes.has(node.id)
          || !Array.isArray(node.children) || !node.children.every(id => typeof id === 'string' && id.length <= 256)) throw new Error('Invalid PDF inspection node');
      this.nodes.set(node.id, node);
    }
    if (!snapshot.roots.every(id => typeof id === 'string' && this.nodes.has(id))) throw new Error('Invalid PDF inspection roots');
    this.objects = new Map(snapshot.objects.map(object => [object.id, object]));
  }
}

/** Native disclosures expose original values; nothing from the PDF becomes markup or a URL. */
export class PdfStructureView {
  constructor(inspection, copy, download = () => {}) {
    this.inspection = inspection instanceof PdfInspection ? inspection : new PdfInspection(inspection);
    this.t = copy;
    this.download = download;
    this.rows = 0;
  }
  element(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  reference(reference) {
    return reference && typeof reference.number === 'string' && Number.isInteger(reference.generation)
      ? reference.number + ' ' + reference.generation + ' R' : '—';
  }
  label(node) {
    const role = node.role?.type === 'name' ? node.role.preview : node.kind;
    return [role, node.reference ? this.reference(node.reference) : '', node.page?.number ? this.t.structurePage + ' ' + node.page.number : '', node.mcid !== null && node.mcid !== undefined ? 'MCID ' + node.mcid : ''].filter(Boolean).join(' · ');
  }
  render() {
    const data = this.inspection.snapshot;
    const section = this.element('section', 'demo-structure');
    section.append(this.element('p', 'demo-structure-help', this.t.structureHelp));
    const actions = this.element('div', 'demo-actions');
    const download = this.element('button', 'demo-button', this.t.structureDownload); download.type = 'button';
    download.addEventListener('click', () => this.download(this.inspection.json)); actions.append(download); section.append(actions);
    const source = this.element('p', 'demo-structure-source'); source.append(this.element('strong', '', this.t.structureSource + ': '), this.element('code', '', this.inspection.wrapper.source.sha256)); section.append(source);
    if (data.truncated) { const notice = this.element('p', 'demo-structure-warning', this.t.structurePartial); notice.setAttribute('role', 'status'); section.append(notice); }
    const overview = this.element('div', 'demo-structure-overview');
    this.collection(overview, this.t.structureDocument, [data.document], entry => this.value(entry));
    this.collection(overview, this.t.structurePages, data.pages, page => this.record(this.t.structurePage + ' ' + page.number + ' · ' + this.reference(page.reference), page));
    this.collection(overview, this.t.structureRoles, data.roleMappings, entry => this.record(entry.source?.preview ?? '?', entry));
    this.collection(overview, this.t.structureFiles, data.associatedFiles, entry => this.record(entry.filename ?? this.reference(entry.reference), entry));
    this.collection(overview, this.t.structureReference, data.objects, entry => {
      const container = this.element('div');
      const button = this.element('button', 'demo-structure-object demo-button', this.reference(entry.reference) + ' · ' + entry.status); button.type = 'button';
      button.addEventListener('click', () => this.showObject(entry, true)); container.append(button); return container;
    });
    this.collection(overview, this.t.diagnostics, data.diagnostics, entry => this.record(entry.code, entry));
    section.append(overview);
    const split = this.element('div', 'demo-structure-split');
    const treePane = this.element('div', 'demo-structure-tree-pane'); treePane.append(this.element('h4', '', this.t.structureTree));
    this.limitNotice = this.element('p', 'demo-structure-warning', this.t.structureDisplayLimit); this.limitNotice.hidden = true;
    treePane.append(this.limitNotice);
    if (data.roots.length) this.tree(treePane, data.roots, new Set());
    else treePane.append(this.element('p', '', this.t.structureEmpty));
    this.detailPane = this.element('section', 'demo-structure-detail');
    this.detailHeading = this.element('h4', '', this.t.structureDetails); this.detailHeading.tabIndex = -1;
    this.detailBody = this.element('div'); this.detailPane.append(this.detailHeading, this.detailBody);
    split.append(treePane, this.detailPane); section.append(split);
    if (data.roots.length) this.showNode(this.inspection.nodes.get(data.roots[0]));
    else this.detailBody.append(this.value(data.document));
    return section;
  }
  collection(parent, title, entries, render) {
    const details = this.element('details', 'demo-structure-collection');
    details.append(this.element('summary', '', title + ' (' + entries.length + ')'));
    let initialized = false;
    details.addEventListener('toggle', () => {
      if (!details.open || initialized) return;
      initialized = true;
      if (entries.length) this.page(details, entries, render);
      else details.append(this.element('p', '', this.t.structureNoEntries));
    });
    parent.append(details);
  }
  page(parent, entries, render) {
    let offset = 0;
    const items = this.element('ul', 'demo-structure-list'); parent.append(items);
    const more = this.element('button', 'demo-button demo-structure-more', this.t.structureMore); more.type = 'button';
    const append = () => {
      const end = Math.min(offset + 50, entries.length);
      for (; offset < end; offset++) {
        if (++this.rows > 2000) { this.limitNotice.hidden = false; more.remove(); return; }
        const item = this.element('li'); item.append(render(entries[offset])); items.append(item);
      }
      if (offset === entries.length) more.remove();
      else { more.textContent = this.t.structureMore + ' (' + (entries.length - offset) + ')'; parent.append(more); }
    };
    more.addEventListener('click', append); append();
  }
  tree(parent, ids, ancestors) {
    this.page(parent, ids, id => {
      const node = this.inspection.nodes.get(id);
      if (!node) return this.element('span', '', id + ' · ' + this.t.structureMissing);
      if (ancestors.has(id)) return this.element('span', '', this.label(node) + ' · cycle');
      if (!node.children.length) {
        const button = this.element('button', 'demo-structure-node', this.label(node)); button.type = 'button'; button.dataset.structureNode = id;
        button.addEventListener('click', () => this.showNode(node, true)); return button;
      }
      const details = this.element('details', 'demo-structure-branch');
      const summary = this.element('summary', '', this.label(node)); summary.dataset.structureNode = id;
      summary.addEventListener('click', () => this.showNode(node)); details.append(summary);
      let initialized = false;
      details.addEventListener('toggle', () => {
        if (!details.open || initialized) return;
        initialized = true;
        const select = this.element('button', 'demo-button demo-structure-select', this.t.structureSelect); select.type = 'button';
        select.addEventListener('click', () => this.showNode(node, true)); details.append(select);
        this.tree(details, node.children, new Set([...ancestors, id]));
      });
      return details;
    });
  }
  showNode(node, focus = false) {
    this.detailHeading.textContent = this.t.structureDetails + ' — ' + this.label(node);
    this.detailBody.replaceChildren(this.value(node));
    this.references(node.properties);
    if (focus) this.detailHeading.focus({preventScroll: false});
  }
  showObject(object, focus = false) {
    this.detailHeading.textContent = this.t.structureReference + ' — ' + this.reference(object.reference);
    this.detailBody.replaceChildren(this.value(object));
    this.references(object.value);
    if (focus) this.detailHeading.focus({preventScroll: false});
  }
  references(value) {
    const stack = [value], targets = new Set();
    let visited = 0;
    while (stack.length && ++visited <= 2000 && targets.size < 20) {
      const item = stack.pop();
      if (!item || typeof item !== 'object') continue;
      if (item.type === 'reference' && typeof item.target === 'string' && this.inspection.objects.has(item.target)) targets.add(item.target);
      for (const child of Object.values(item)) if (child && typeof child === 'object') stack.push(child);
    }
    if (!targets.size) return;
    const links = this.element('div', 'demo-actions');
    for (const target of targets) {
      const object = this.inspection.objects.get(target);
      const button = this.element('button', 'demo-button', this.t.structureReference + ' ' + this.reference(object.reference)); button.type = 'button';
      button.addEventListener('click', () => this.showObject(object, true)); links.append(button);
    }
    this.detailBody.append(links);
  }
  record(title, value) {
    const details = this.element('details', 'demo-structure-record'); details.append(this.element('summary', '', title));
    let initialized = false;
    details.addEventListener('toggle', () => { if (details.open && !initialized) { initialized = true; details.append(this.value(value)); } });
    return details;
  }
  value(value) {
    const container = this.element('div');
    const text = JSON.stringify(value, null, 2);
    const pre = this.element('pre', 'demo-structure-value', text.slice(0, 32768)); pre.tabIndex = 0; container.append(pre);
    if (text.length > 32768) container.append(this.element('p', 'demo-structure-warning', this.t.structureDisplayLimit));
    return container;
  }
}

/** A closed report vocabulary: never serialize errors, URLs or document metadata. */
export class StartupDiagnostic {
  constructor(code, stage, variant, capabilities) {
    this.schemaVersion = 1;
    this.applicationVersion = '0.4.5';
    this.code = ['engineError', 'runtime_download', 'runtime_integrity', 'runtime_initialization', 'library_initialization', 'runtime_unavailable', 'runtime_capability', 'wasm_unavailable', 'startup_timeout'].includes(code) ? code : 'engineError';
    this.stage = ['preparing-input', 'worker-loading', 'checking-runtime', 'loading-runtime', 'initializing-runtime', 'loading-library', 'initializing-library', 'inspecting', 'converting'].includes(stage) ? stage : 'worker-loading';
    this.runtimeVariant = ['jspi', 'asyncify'].includes(variant) ? variant : null;
    this.capabilities = Object.freeze(Object.fromEntries(['secureContext', 'worker', 'webAssembly', 'crypto', 'decompressionStream'].map(name => [name, capabilities?.[name] === true])));
    Object.freeze(this);
  }
  /** The first capability the page lacks, in report order: an insecure context precedes the Web Crypto it disables. */
  missingCapability() {
    return Object.keys(this.capabilities).find(name => !this.capabilities[name]) ?? null;
  }
}

export class BrowserEnvironment {
  constructor(scope = globalThis) { this.scope = scope; }
  snapshot() {
    const scope = this.scope;
    return {
      secureContext: scope.isSecureContext === true,
      worker: typeof scope.Worker === 'function',
      webAssembly: typeof scope.WebAssembly?.instantiate === 'function',
      crypto: typeof scope.crypto?.subtle?.digest === 'function' && typeof scope.crypto?.randomUUID === 'function',
      decompressionStream: typeof scope.DecompressionStream === 'function',
    };
  }
  assertAvailable() {
    if (Object.values(this.snapshot()).some(value => !value)) throw Object.assign(new Error('Required browser capability unavailable'), {code: 'runtime_capability'});
  }
}

export class BrowserConverter {
  constructor(base, onProgress, workerFactory = url => new Worker(url, {type: 'module'}), identifierFactory = () => crypto.randomUUID(), environment = new BrowserEnvironment()) {
    this.base = base;
    this.onProgress = onProgress;
    this.workerFactory = workerFactory;
    this.identifierFactory = identifierFactory;
    this.environment = environment;
    this.worker = null;
    this.reject = null;
    this.timer = null;
  }
  cancel() {
    this.reject?.(Object.assign(new Error('Cancelled'), {code: 'cancelled'}));
  }
  convert(filename, bytes, onInspection = () => {}) {
    this.cancel();
    return new Promise((resolve, reject) => {
      let worker = null, timer = null, settled = false, stage = 'preparing-input', variant = null;
      const finish = (error, result) => {
        if (settled) return;
        settled = true; clearTimeout(timer); worker?.terminate();
        if (this.reject === rejectPending) { this.worker = null; this.reject = null; this.timer = null; }
        if (error && ['engineError', 'runtime_download', 'runtime_integrity', 'runtime_initialization', 'library_initialization', 'runtime_unavailable', 'runtime_capability', 'wasm_unavailable', 'startup_timeout'].includes(error.code)) {
          error.diagnostic = new StartupDiagnostic(error.code, stage, variant, this.environment.snapshot());
        }
        if (error) reject(error); else resolve(result);
      };
      const rejectPending = error => finish(error); this.reject = rejectPending;
      try {
        this.environment.assertAvailable();
        const id = this.identifierFactory();
        stage = 'worker-loading';
        worker = this.workerFactory(new URL('assets/conversion-worker.js', this.base)); this.worker = worker;
        timer = setTimeout(() => finish(Object.assign(new Error('Timeout'), {code: ['inspecting', 'converting'].includes(stage) ? 'timeout' : 'startup_timeout'})), 30000); this.timer = timer;
        worker.onerror = worker.onmessageerror = () => finish(Object.assign(new Error('Worker failed'), {code: 'engineError'}));
        worker.onmessage = ({data}) => {
          if (settled || !data || data.id !== id) return;
          if (data.type === 'progress') {
            if (!['checking-runtime', 'loading-runtime', 'initializing-runtime', 'loading-library', 'initializing-library', 'inspecting', 'converting'].includes(data.stage)) return;
            stage = data.stage;
            if (['jspi', 'asyncify'].includes(data.variant)) variant = data.variant;
            this.onProgress(stage);
          }
          else if (data.type === 'inspection' || data.type === 'inspection-error') {
            try { onInspection(data.type === 'inspection' ? data.inspection : null, data.error?.code); }
            catch { finish(Object.assign(new Error('Invalid inspection result'), {code: 'engineError'})); }
          }
          else if (data.type === 'error') {
            if (['checking-runtime', 'loading-runtime', 'initializing-runtime', 'loading-library', 'initializing-library', 'inspecting', 'converting'].includes(data.error?.stage)) stage = data.error.stage;
            if (['jspi', 'asyncify'].includes(data.error?.variant)) variant = data.error.variant;
            finish(Object.assign(new Error('Conversion failed'), {code: data.error?.code || 'conversionError'}));
          }
          else if (data.type === 'result') finish(null, data);
        };
        const input = bytes.slice().buffer;
        worker.postMessage({type: 'convert', id, filename, input}, [input]);
      } catch (error) { finish(Object.assign(new Error('Worker could not start'), {code: error.code === 'runtime_capability' ? error.code : 'engineError'})); }
    });
  }
}

class DemoApplication {
  constructor(root) {
    this.root = root;
    this.language = root.dataset.demoLanguage === 'fr' ? 'fr' : 'en';
    this.t = COPY[this.language];
    this.base = new URL(root.dataset.demoBase || './', location.href);
    this.galleryBase = new URL('gallery/', this.base);
    this.urls = [];
    this.generation = 0;
    this.artifact = null;
    this.selectedTab = 'compare';
    this.controller = null;
    this.converter = new BrowserConverter(this.base, stage => this.status(this.t[stage] || this.t.converting, true));
  }
  element(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  button(text, className, handler) {
    const button = this.element('button', 'demo-button ' + (className || ''), text);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }
  async start() {
    this.root.replaceChildren();
    const intro = this.element('div', 'demo-intro');
    const heading = this.element('div');
    this.resultJump = this.button(this.t.seeResult, 'demo-primary demo-result-jump', () => this.showResult());
    this.resultJump.disabled = true; this.resultJump.setAttribute('aria-controls', 'demo-result');
    heading.append(this.element('span', 'demo-eyebrow', this.t.eyebrow), this.element('h2', '', this.t.title), this.element('p', '', this.t.intro),
      this.element('p', 'demo-local-help', this.t.localHelp), this.resultJump);
    intro.append(heading, this.element('span', 'demo-private', '● ' + this.t.private));
    const upload = this.element('div', 'demo-upload');
    const copy = this.element('div', 'demo-upload-copy');
    copy.append(this.element('strong', '', this.t.upload), this.element('p', '', this.t.uploadHelp));
    this.input = this.element('input', 'demo-hidden');
    this.input.type = 'file'; this.input.accept = 'application/pdf,.pdf'; this.input.setAttribute('aria-label', this.t.choose);
    this.input.addEventListener('change', () => { const file = this.input.files[0]; if (file) this.importFile(file); });
    this.choose = this.button(this.t.choose, 'demo-primary', () => this.input.click());
    this.cancelButton = this.button(this.t.cancel, '', () => {
      this.stop();
      if (this.artifact?.conversionPending) {
        this.artifact.conversionPending = false; this.artifact.inspectionPending = false; this.artifact.conversionError = this.t.cancelled; this.renderArtifact();
      }
      this.status(this.t.cancelled);
    });
    this.cancelButton.hidden = true;
    this.clearButton = this.button(this.t.clear, '', () => this.clear()); this.clearButton.hidden = true;
    this.statusNode = this.element('div', 'demo-status');
    this.statusNode.setAttribute('role', 'status'); this.statusNode.setAttribute('aria-live', 'polite');
    upload.append(this.element('span', 'demo-upload-mark', 'PDF'), copy, this.input, this.choose, this.cancelButton, this.clearButton, this.statusNode);
    for (const type of ['dragenter', 'dragover']) upload.addEventListener(type, event => { event.preventDefault(); upload.dataset.dragging = 'true'; });
    upload.addEventListener('dragleave', event => { if (!upload.contains(event.relatedTarget)) upload.dataset.dragging = 'false'; });
    upload.addEventListener('drop', event => { event.preventDefault(); upload.dataset.dragging = 'false'; const file = event.dataTransfer.files[0]; if (file) this.importFile(file); });
    const sampleHeading = this.element('div', 'demo-section-heading');
    this.sampleHeading = this.element('h3', '', this.t.samples); this.sampleHeading.tabIndex = -1;
    sampleHeading.append(this.sampleHeading, this.element('span', '', this.t.samplesHint));
    this.samples = this.element('div', 'demo-samples');
    this.samples.setAttribute('aria-label', this.t.samples);
    this.workspace = this.element('section', 'demo-workspace'); this.workspace.id = 'demo-result'; this.workspace.setAttribute('aria-label', this.t.result);
    this.workspace.append(this.element('p', 'demo-empty', this.t.empty));
    this.root.append(intro, upload, sampleHeading, this.samples, this.workspace, this.element('p', 'demo-boundary', this.t.boundary));
    this.status(this.t.idle);
    const generation = this.generation;
    try {
      const response = await fetch(new URL('gallery-manifest.json', this.galleryBase), {credentials: 'omit', redirect: 'error'});
      if (!response.ok) throw new Error('Manifest unavailable');
      this.manifest = await response.json();
      if (this.manifest.schemaVersion !== 1 || !Array.isArray(this.manifest.cases) || this.manifest.cases.length > 30) throw new Error('Invalid manifest');
      this.manifest.cases.forEach((sample, index) => {
        if (!/^[a-z0-9][a-z0-9-]+$/.test(sample.id)) throw new Error('Invalid sample identifier');
        const button = this.element('button', 'demo-sample'); button.type = 'button'; button.dataset.sample = sample.id; button.setAttribute('aria-pressed', 'false');
        button.append(this.element('span', 'demo-sample-number', String(index + 1).padStart(2, '0')),
          this.element('strong', '', sample.title[this.language]), this.element('span', '', sample.description[this.language]));
        button.addEventListener('click', () => this.loadSample(sample));
        const card = this.element('div', 'demo-sample-card');
        const source = this.element('a', 'demo-sample-download', this.t.sourcePdf);
        source.href = new DemoAsset(this.galleryBase, sample.files.pdf).url.href; source.download = sample.id + '.pdf';
        source.setAttribute('aria-label', this.t.sourcePdf + ' — ' + sample.title[this.language]);
        card.append(button, source); this.samples.append(card);
      });
      const requested = new URL(location.href).searchParams.get('sample');
      if (generation === this.generation) await this.loadSample(this.manifest.cases.find(sample => sample.id === requested) || this.manifest.cases[0], false);
    } catch (error) { if (generation === this.generation) this.status(this.t.loadError, false, true); }
  }
  status(message, busy = false, error = false, diagnostic = null) {
    this.statusNode.replaceChildren();
    const text = this.element('p');
    if (busy) text.append(this.element('span', 'demo-spinner'));
    text.append(document.createTextNode(message)); this.statusNode.append(text);
    if (diagnostic instanceof StartupDiagnostic) {
      const details = this.element('details', 'demo-startup-diagnostic');
      details.append(this.element('summary', '', this.t.startupDetails), this.element('p', '', this.t.startupHelp));
      const report = this.element('textarea', 'demo-startup-report');
      report.readOnly = true; report.rows = 18; report.spellcheck = false;
      report.setAttribute('aria-label', this.t.startupReport);
      report.value = JSON.stringify(diagnostic, null, 2);
      const feedback = this.element('span'); feedback.setAttribute('role', 'status');
      const copy = this.button(this.t.copyReport, '', async () => {
        try { await navigator.clipboard.writeText(report.value); feedback.textContent = this.t.copied; }
        catch { report.focus(); report.select(); feedback.textContent = this.t.selectReport; }
      });
      details.append(report, copy, feedback); this.statusNode.append(details);
    }
    this.statusNode.dataset.error = String(error); this.cancelButton.hidden = !busy;
    this.root.setAttribute('aria-busy', String(busy));
  }
  stop() {
    this.generation++;
    this.converter.cancel(); this.controller?.abort(); this.controller = null;
  }
  releasePreview() { for (const url of this.urls) URL.revokeObjectURL(url); this.urls = []; }
  clear() {
    this.stop(); this.releasePreview(); this.artifact = null; this.input.value = ''; this.clearButton.hidden = true;
    this.samples.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', 'false'));
    this.resultJump.disabled = true;
    this.workspace.replaceChildren(this.element('p', 'demo-empty', this.t.empty)); this.status(this.t.idle); this.choose.focus();
  }
  showResult() {
    if (!this.artifact || !this.resultHeading?.isConnected) return;
    this.resultHeading.focus({preventScroll: true}); this.workspace.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  async loadSample(sample, updateUrl = true) {
    if (!sample) return;
    this.stop(); const generation = this.generation; this.controller = new AbortController(); const signal = this.controller.signal;
    this.input.value = '';
    this.status(this.t.loading, true); this.clearButton.hidden = true;
    try {
      const read = record => new DemoAsset(this.galleryBase, record).read(signal);
      const files = sample.files;
      const pages = sample.pages?.length ? sample.pages : [files.preview];
      const [html, pdf, diagnostics, code, previews, assets, inspectionBytes] = await Promise.all([
        read(files.html), read(files.pdf), read(files.diagnostics), read(files.code),
        Promise.all(pages.map(async record => ({bytes: await read(record), mediaType: record.mediaType || 'image/png'}))),
        Promise.all((files.assets || []).map(async record => ({filename: record.filename || record.path.split('/').pop(), mediaType: record.mediaType, bytes: await read(record)}))),
        read(files.inspection),
      ]);
      if (this.generation !== generation) return;
      let messages = JSON.parse(new TextDecoder().decode(diagnostics));
      if (!Array.isArray(messages)) messages = messages.diagnostics || [];
      const inspection = new PdfInspection(JSON.parse(new TextDecoder().decode(inspectionBytes)));
      if (inspection.wrapper.source.sha256 !== files.pdf.sha256 || inspection.wrapper.source.bytes !== pdf.length) throw new Error('PDF inspection source mismatch');
      this.artifact = {sample, title: sample.title[this.language], description: sample.description[this.language], inspection,
        html: new TextDecoder().decode(html), pdf, filename: sample.id + '.pdf', diagnostics: messages, assets,
        previews, code: new TextDecoder().decode(code), trustedReset: sample.profile === 'reset',
        version: this.manifest.htmlPackage?.version || this.manifest.runtime?.pdfToHtmlVersion || '0.10.0'};
      this.samples.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sample === sample.id)));
      this.selectedTab = 'compare'; this.renderArtifact(); this.status(this.t.idle);
      if (updateUrl) { const url = new URL(location.href); url.searchParams.set('sample', sample.id); history.replaceState(null, '', url); this.showResult(); }
    } catch (error) { if (generation === this.generation && error.name !== 'AbortError') this.status(this.t.loadError, false, true); }
  }
  async importFile(file) {
    this.stop(); const generation = this.generation;
    this.releasePreview(); this.artifact = null;
    this.resultJump.disabled = true;
    const oversized = file.size > 8 * 1024 * 1024;
    this.workspace.replaceChildren(this.element('p', 'demo-empty', oversized ? this.t.empty : this.t.converting));
    this.samples.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', 'false'));
    this.clearButton.hidden = false;
    if (oversized) { this.status(this.t.tooLarge, false, true); return; }
    this.status(this.t['loading-runtime'], true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (generation !== this.generation) return;
      if (!new TextDecoder().decode(bytes.slice(0, 1024)).includes('%PDF-')) throw Object.assign(new Error('Not PDF'), {code: 'notPdf'});
      this.converter.environment.assertAvailable();
      const sourceHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(value => value.toString(16).padStart(2, '0')).join('');
      if (generation !== this.generation) return;
      this.artifact = {title: file.name, description: this.t.inputDescription, html: null, assets: [], diagnostics: [],
        filename: file.name, pdf: bytes, previews: [], trustedReset: false, version: '0.10.0', inspection: null, inspectionPending: true, conversionPending: true};
      this.selectedTab = 'structure'; this.tabSelectedByUser = false; this.renderArtifact();
      const response = await this.converter.convert(file.name, bytes, (wrapper, errorCode) => {
        if (generation !== this.generation) return;
        try {
          const inspection = wrapper === null ? null : new PdfInspection(wrapper);
          if (inspection && (inspection.wrapper.source.sha256 !== sourceHash || inspection.wrapper.source.bytes !== bytes.length)) throw new Error('PDF inspection source mismatch');
          this.artifact.inspection = inspection; this.artifact.structureView = null;
          this.artifact.inspectionError = inspection ? null : errorCode || 'inspection_failed';
        } catch { this.artifact.inspectionError = 'inspection_failed'; }
        this.artifact.inspectionPending = false;
        this.renderArtifact();
      });
      if (generation !== this.generation) return;
      const result = response.result;
      if (typeof result.html !== 'string' || !Array.isArray(result.assets) || !Array.isArray(result.diagnostics)) throw new Error('Invalid conversion result');
      const assets = result.assets.map(asset => {
        if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(asset.filename) || asset.filename.includes('..')) throw new Error('Invalid asset filename');
        return {filename: asset.filename, mediaType: asset.mediaType, bytes: Uint8Array.from(atob(asset.base64), c => c.charCodeAt(0))};
      });
      Object.assign(this.artifact, {html: result.html, assets, diagnostics: result.diagnostics, durationMs: response.meta?.durationMs, conversionPending: false, inspectionPending: false});
      if (!this.tabSelectedByUser) this.selectedTab = 'html';
      this.renderArtifact(); this.status(this.t.complete); if (!this.tabSelectedByUser) this.showResult();
    } catch (error) {
      if (generation !== this.generation || error.code === 'cancelled') return;
      const code = ({untagged_pdf: 'untagged', encrypted_pdf: 'encrypted', resource_limit: 'unavailable', unsupported_pdf: 'unavailable', runtime_unavailable: 'engineError', file_size: 'tooLarge', invalid_pdf: 'invalidPdf'})[error.code] || error.code;
      const diagnostic = error.diagnostic || (error.code === 'runtime_capability' ? new StartupDiagnostic(error.code, 'preparing-input', null, this.converter.environment.snapshot()) : null);
      // Name the capability the page itself lacks; a restriction met only in the Worker keeps the general message.
      const capability = error.code === 'runtime_capability' ? diagnostic.missingCapability() : null;
      const reason = this.t[capability ? 'capability_' + capability : code] || this.t.conversionError;
      if (this.artifact) {
        Object.assign(this.artifact, {conversionPending: false, inspectionPending: false, conversionError: reason});
        this.renderArtifact(); if (!this.tabSelectedByUser) this.showResult();
      } else this.workspace.replaceChildren(this.element('p', 'demo-empty', this.t.empty));
      this.status((this.artifact?.inspection ? this.t.partialComplete + ' ' : '') + reason, false, true, diagnostic);
    }
  }
  blob(bytes, type) { const url = URL.createObjectURL(new Blob([bytes], {type})); this.urls.push(url); return url; }
  renderArtifact() {
    const focused = this.artifact.structureView?.contains(document.activeElement) ? document.activeElement : null;
    this.releasePreview(); const artifact = this.artifact; this.workspace.replaceChildren();
    const header = this.element('div', 'demo-workspace-header'); const heading = this.element('div');
    this.resultHeading = this.element('h3', '', artifact.title); this.resultHeading.tabIndex = -1;
    this.resultJump.disabled = false;
    heading.append(this.resultHeading, this.element('p', '', artifact.description));
    const actions = this.element('div', 'demo-actions');
    const htmlDownload = this.button(this.t.downloadHtml, '', event => this.downloadBundle(event.currentTarget));
    htmlDownload.disabled = typeof artifact.html !== 'string';
    actions.append(this.button(this.t.downloadPdf, 'demo-primary', () => this.download(artifact.pdf, 'application/pdf', artifact.filename)), htmlDownload,
      this.button(this.t.backExamples, '', () => { this.sampleHeading.focus({preventScroll: true}); this.sampleHeading.scrollIntoView({block: 'start', behavior: 'instant'}); }));
    header.append(heading, actions);
    const tabs = this.element('div', 'demo-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', this.t.result);
    const names = ['compare', 'html', 'pdf', 'structure', 'code', 'diagnostics'];
    names.forEach((name, index) => {
      const label = this.t[name] + (name === 'diagnostics' ? ' (' + artifact.diagnostics.length + ')' : '');
      const button = this.element('button', 'demo-tab', label); button.type = 'button'; button.id = 'demo-tab-' + name;
      button.setAttribute('role', 'tab'); button.setAttribute('aria-controls', 'demo-panel');
      button.setAttribute('aria-selected', String(this.selectedTab === name)); button.tabIndex = this.selectedTab === name ? 0 : -1;
      button.addEventListener('click', () => { this.tabSelectedByUser = true; this.selectTab(name); });
      button.addEventListener('keydown', event => {
        let next = null;
        if (event.key === 'ArrowRight') next = (index + 1) % names.length;
        if (event.key === 'ArrowLeft') next = (index + names.length - 1) % names.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = names.length - 1;
        if (next !== null) { event.preventDefault(); this.tabSelectedByUser = true; this.selectTab(names[next]); tabs.children[next].focus(); }
      });
      tabs.append(button);
    });
    this.panels = this.element('div', 'demo-panels'); this.panels.id = 'demo-panel'; this.panels.setAttribute('role', 'tabpanel'); this.panels.tabIndex = 0;
    const facts = this.element('div', 'demo-facts');
    facts.append(this.element('span', '', artifact.sample ? this.t.generated : this.t.live),
      this.element('span', '', this.t.version + ' ' + artifact.version), this.element('span', '', this.t.bytes + ': ' + this.size(artifact.pdf.length)));
    const profile = {basic: 'profileBasic', reset: 'profileReset', signature: 'profileSignature', rendering: 'profileRendering'}[artifact.sample?.profile || 'basic'];
    if (profile) facts.append(this.element('span', '', this.t[profile]));
    if (Number.isFinite(artifact.durationMs)) facts.append(this.element('span', '', this.t.elapsed + ': ' + (artifact.durationMs / 1000).toFixed(2) + ' s'));
    this.workspace.append(header, tabs, this.panels, facts);
    if (artifact.sample) {
      const notes = this.element('div', 'demo-notes'); notes.append(this.element('strong', '', this.t.observe));
      const list = this.element('ul');
      for (const observation of artifact.sample.observations?.[this.language] || []) list.append(this.element('li', '', observation));
      if (artifact.sample.profile !== 'basic') list.append(this.element('li', '', this.t.advanced));
      notes.append(list); this.workspace.append(notes);
    }
    this.selectTab(this.selectedTab);
    if (focused?.isConnected) focused.focus({preventScroll: true});
  }
  size(bytes) { return new Intl.NumberFormat(this.language, {maximumFractionDigits: 1}).format(bytes / 1024) + (this.language === 'fr' ? ' Kio' : ' KiB'); }
  selectTab(name) {
    this.selectedTab = name;
    this.workspace.querySelectorAll('[role=tab]').forEach(button => { const active = button.id === 'demo-tab-' + name; button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1; });
    this.panels.replaceChildren(); this.releasePreview(); this.panels.setAttribute('aria-labelledby', 'demo-tab-' + name);
    if (name === 'compare') { const panes = this.element('div', 'demo-compare'); panes.append(this.pdfPane(), this.htmlPane()); this.panels.append(panes); }
    if (name === 'html') this.panels.append(this.htmlPane());
    if (name === 'pdf') this.panels.append(this.pdfPane());
    if (name === 'code') this.panels.append(typeof this.artifact.html === 'string' ? new HtmlSourceView(this.artifact.html, this.t).render() : this.htmlPane());
    if (name === 'structure') {
      if (this.artifact.inspection) {
        const artifact = this.artifact;
        artifact.structureView ??= new PdfStructureView(artifact.inspection, this.t,
          json => this.download(json, 'application/json', artifact.filename.replace(/\.pdf$/i, '') + '-inspection.json')).render();
        this.panels.append(artifact.structureView);
      }
      else this.panels.append(this.element('p', 'demo-inspection', this.artifact.inspectionPending ? this.t.structurePending : this.t.structureMissing));
    }
    if (name === 'diagnostics') this.diagnosticsPane();
  }
  pdfPane() {
    const pane = this.element('div', 'demo-pane'); pane.append(this.element('div', 'demo-pane-label', this.t.source));
    if (this.artifact.previews.length) {
      const pages = this.element('div', 'demo-pdf-pages');
      this.artifact.previews.forEach((preview, index) => { const img = this.element('img'); img.src = this.blob(preview.bytes, preview.mediaType); img.alt = this.t.source + ' — ' + (index + 1); img.loading = 'lazy'; pages.append(img); });
      pane.append(pages);
    } else {
      const source = this.element('div', 'demo-inspection demo-source-file');
      source.append(this.element('strong', '', this.artifact.filename), this.element('p', '', this.t.sourceHelp),
        this.button(this.t.downloadPdf, '', () => this.download(this.artifact.pdf, 'application/pdf', this.artifact.filename)));
      pane.append(source);
    }
    return pane;
  }
  htmlPane() {
    const pane = this.element('div', 'demo-pane'); const label = this.element('div', 'demo-pane-label');
    label.append(document.createTextNode(this.t.result), this.element('span', '', this.t.semantic)); pane.append(label);
    if (typeof this.artifact.html !== 'string') {
      pane.append(this.element('p', 'demo-inspection', this.artifact.conversionPending ? this.t.htmlPending : this.t.htmlUnavailable + ' ' + (this.artifact.conversionError || '')));
      return pane;
    }
    const frame = this.element('iframe', 'demo-result-frame'); frame.title = this.t.result;
    frame.setAttribute('sandbox', this.artifact.trustedReset ? 'allow-scripts' : ''); frame.referrerPolicy = 'no-referrer';
    try { frame.srcdoc = new PreviewDocument(this.artifact, this.urls).build(); pane.append(frame); }
    catch (error) {
      const message = this.element('p', 'demo-inspection', error.code === 'preview_limit' ? this.t.previewLimit : this.t.loadError);
      message.setAttribute('role', 'status'); pane.append(message);
    }
    return pane;
  }
  diagnosticsPane() {
    const section = this.element('div', 'demo-inspection'); section.append(this.element('h4', '', this.t.diagnostics));
    if (this.artifact.conversionError) section.append(this.element('p', 'demo-structure-warning', this.artifact.conversionError));
    section.append(this.element('p', '', this.artifact.diagnostics.length ? this.t.diagnosticHelp : this.t.noDiagnostics));
    const messages = this.element('ul', 'demo-diagnostics');
    for (const diagnostic of this.artifact.diagnostics) {
      const item = this.element('li'); item.append(this.element('code', '', diagnostic.code || diagnostic.type || 'diagnostic'),
        this.element('p', '', diagnostic.message || JSON.stringify(diagnostic))); messages.append(item);
    }
    section.append(messages);
    if (this.artifact.code) {
      section.append(this.element('h4', '', this.t.provenance));
      const actions = this.element('div', 'demo-actions');
      for (const [key, label] of [['code', this.t.downloadCode], ['latexProvenance', this.t.latexProvenance]]) {
        const record = this.artifact.sample?.files[key];
        if (!record) continue;
        const link = this.element('a', 'demo-button', label);
        link.href = new DemoAsset(this.galleryBase, record).url.href; link.download = record.path.split('/').at(-1); actions.append(link);
      }
      section.append(actions);
      const details = this.element('details'); details.append(this.element('summary', '', this.t.generator), this.element('pre', 'demo-code', this.artifact.code)); section.append(details);
    }
    this.panels.append(section);
  }
  download(bytes, mediaType, filename) {
    const url = URL.createObjectURL(new Blob([bytes], {type: mediaType})); const link = document.createElement('a');
    link.href = url; link.download = filename.replace(/[/\\\u0000-\u001f]/g, '_'); document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async downloadBundle(button) {
    const artifact = this.artifact, generation = this.generation;
    if (!artifact || typeof artifact.html !== 'string') return;
    button.disabled = true;
    try {
      const {zipSync} = await import('./assets/fflate.js'); const encoder = new TextEncoder(); const files = Object.create(null);
      if (generation !== this.generation) return;
      files['document.html'] = encoder.encode(artifact.html);
      files['diagnostics.json'] = encoder.encode(JSON.stringify(artifact.diagnostics, null, 2));
      for (const asset of artifact.assets) {
        if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(asset.filename) || asset.filename.includes('..') || Object.hasOwn(files, asset.filename)) throw new Error('Invalid asset name');
        files[asset.filename] = asset.bytes;
      }
      this.download(zipSync(files, {level: 6}), 'application/zip', artifact.filename.replace(/\.pdf$/i, '') + '-html.zip');
    } catch { if (generation === this.generation) this.status(this.t.loadError, false, true); } finally { button.disabled = false; }
  }
}

for (const root of document.querySelectorAll('[data-demo-root]')) new DemoApplication(root).start();
