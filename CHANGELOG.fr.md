# Historique des versions

[English](CHANGELOG.md) · [Français](CHANGELOG.fr.md)

## Non publié

## 0.4.5 — 2026-12-12

- Reconstruire le runtime et la galerie avec les versions publiées HTML 0.10.0,
  Reader 0.8.2 et Codecs 0.1.2 ; conserver le core 0.12.4 et la provenance
  exacte des sources. Une image illisible n’arrête plus l’import de son
  document : elle garde un substitut de mêmes dimensions et est nommée dans
  **Diagnostics**, et le reste est converti. Les fichiers JPEG tels que les
  éditeurs et les bibliothèques d’images les écrivent sont conservés au lieu
  d’être décodés : les fichiers progressifs dont le segment Adobe porte des
  octets d’application, et ceux que seul un profil ICC embarqué ou un bloc Exif
  distinguait, recopiés sans eux. Les limites du profil navigateur restent
  inchangées.
- Décrire comme endommagé un PDF dont la structure ne peut pas être lue.
  Jusqu’à la version 0.4.4, le message disait que le fichier ne semblait pas
  être un PDF.
- Ajouter un PDF balisé écrit à la main, avec quatre images JPEG originales,
  une pour chaque issue d’une image importée : conservée telle quelle,
  conservée sans son profil de couleur, décodée, et remplacée parce que ses
  échantillons dépassent le budget d’instructions. Un oracle indépendant le
  contrôle avec qpdf, pypdf, Pillow et html5lib ; le même PDF avec une image
  endommagée est son témoin négatif. Chromium et Firefox importent les deux
  fichiers et retournent le HTML natif exact.
- Énoncer les limites des images importées : un JPEG conservé n’est pas décodé,
  une altération de ses données compressées n’est donc pas détectée. Une image
  qui doit être décodée est imputée au budget de 300 000 instructions de
  source, au plus environ 100 000 pixels RGB pour tout un document. Le décodage s’exécute en PHP
  compilé en WebAssembly, plus lentement dans Firefox que dans Chromium, et une
  image est aussi décodée avant que le convertisseur signale qu’il ne peut pas
  la représenter, en CMYK par exemple : le délai de 30 secondes peut être
  atteint avant, et il arrête toujours toute la conversion.

## 0.4.4 — 2026-12-09

- Nommer la capacité du navigateur qui manque à la page quand un import ne peut
  pas démarrer. Seule une page sans contexte sécurisé est invitée à utiliser
  HTTPS ou localhost. Une page sans WebAssembly ou sans Workers est invitée à
  vérifier les réglages du navigateur et les extensions qui les restreignent ;
  l’absence de fonctions Web Crypto ou de `DecompressionStream` demande un
  navigateur récent. Une restriction rencontrée seulement dans le Worker de
  conversion conserve un message général, sans le conseil HTTPS. Le format du
  rapport et la version de son schéma restent inchangés.
- Ne plus annoncer une conversion en cours après un import refusé avant son
  démarrage : fichier trop volumineux, fichier sans en-tête PDF ou capacité
  indisponible.
- Reproduire le rapport reçu de Firefox 157 avec NoScript, `runtime_capability`
  à l’étape `preparing-input` avec `webAssembly` seul indisponible, dans de
  vrais moteurs lancés avec WebAssembly désactivé (préférence Firefox
  `javascript.options.wasm`, V8 de Chromium sans ses compilateurs JIT) et dans
  des pages dont l’objet global est supprimé comme le fait la permission `wasm`
  de NoScript. NoScript lui-même n’est pas exécuté ; la cause dans
  l’environnement signalé reste à y confirmer.

## 0.4.3 — 2026-11-09

- Reconstruire le runtime et la galerie avec HTML 0.8.4, core 0.12.4 et Codecs 0.1.1 publiés ; conserver Reader 0.8.1 et la provenance exacte des sources.
- Conserver le correctif de démarrage et le diagnostic privé de la 0.4.2 en sélectionnant les versions de maintenance nécessaires à la construction du site. Les politiques de conversion et les limites de ressources restent inchangées.

## 0.4.2 — 2026-11-08

- Tester l’instanciation WebAssembly avant de charger le moteur de conversion.
  Vérifier une suspension et une reprise JSPI réelles avec les deux API requises,
  puis choisir le moteur Asyncify embarqué si JSPI ne peut pas s’exécuter.
  Signaler explicitement WebAssembly bloqué ; le repli ne contourne pas les
  restrictions du navigateur.
- Séparer les délais de démarrage des délais de conversion PDF et conserver des
  messages distincts pour capacités, téléchargement, intégrité et initialisation.
- Proposer un rapport local de démarrage sélectionnable et copiable avec versions
  de l’application/du schéma, code d’erreur stable, étape, variante du moteur et
  capacités booléennes. Exclure noms, empreintes et contenu PDF, exceptions brutes
  et traces d’exécution ; ne jamais envoyer automatiquement le rapport. Maintenir
  les explications françaises et anglaises ensemble.
- Ajouter des régressions pour le choix du moteur, les capacités restreintes,
  les échecs de démarrage, la confidentialité du rapport et l’annulation. Ces cas
  ne reproduisent pas l’environnement Firefox 157 / Arch Linux / NoScript signalé
  et ne confirment pas la résolution de son échec d’origine.
- Conserver les dépendances PHP publiées du convertisseur, du Reader et du core.

## 0.4.1 — 2026-11-02

- Utiliser le nom Composer canonique `pdftoolkit/pdf:^0.12.3` et les dépendances stables migrées. Conserver les namespaces PHP, API et comportements existants.
- Documenter la migration des exigences applicatives en français et en anglais ; conserver les anciennes versions et leurs preuves.
- Reconstruire le runtime avec Reader 0.8.1 et HTML 0.8.3, leurs révisions publiées exactes et la provenance du core canonique.


## 0.4.0 — 2026-11-02

- Ajouter un onglet Structure PDF indépendant en lecture seule : balises source, propriétés typées, pages/générations d’objets, namespaces, correspondances de rôles et métadonnées des fichiers associés. Naviguer entre objets et télécharger la vue JSON bornée avec l’identité du PDF original.
- Inspecter avant la dérivation HTML et conserver le PDF source et l’inspection reçue en cas d’échec, d’annulation ou de dépassement du délai. Inspecter les PDF non balisés lisibles et rejeter les résultats Worker périmés.
- Inclure l’inspection native dans chaque exemple de galerie et la comparer avec pypdf et le véritable Worker navigateur. Garder les chaînes inertes, développer progressivement les branches et vérifier clavier/mobile dans Chromium et Firefox.
- Utiliser Reader 0.8.0 et HTML 0.8.2 publiés, avec interface et guides français/anglais complets.

## 0.3.0 — 2026-10-29

- Épingler le package HTML 0.8.1 publié et sa révision source exacte, avec les
  dépendances stables Reader/core/Codecs et leur provenance native/WebAssembly.
- Porter la galerie bilingue à onze conversions réelles avec un document
  LuaLaTeX MathML SE reproductible. Conserver ensemble son PDF original, sa
  source TeX et la provenance du compilateur ; garder l’exemple MathML associé
  distinct et expliquer les deux représentations sans qualifier de « vrai »
  du MathML déjà présent dans le PDF.
- Activer les feuilles incorporées filtrées et le profil explicite
  d’interopérabilité des Supplements HTML du catalogue LaTeX, indépendamment des
  scripts et ressources distantes. Utiliser les corrections CSS bornées et de
  présentation des listes du convertisseur.
- Amener le résultat choisi ou importé dans la zone visible, ajouter la navigation
  résultat/galerie et proposer le PDF source directement sur chaque fiche.
  Commencer les guides FR/EN par les étapes pratiques pour essayer un exemple
  ou importer un PDF balisé.
- Garder le HTML original comme vue par défaut. Proposer une vue colorée avec
  indentation visuelle optionnelle, sans ajouter ni retirer de caractères,
  notamment les espaces MathML. Copie et ZIP conservent les octets originaux ;
  borner la présentation à 1 Mio et 20 000 jetons.
- Exécuter directement les octets vérifiés du chargeur WebAssembly, conserver sa
  base d’URL de module et distinguer téléchargement, initialisation, intégrité
  et conversion dans les erreurs. Revalider les ressources publiques pour éviter
  de mélanger des déploiements en cache. Les imports restent locaux, temporaires
  et annulables.
- Étendre les contrôles Chromium/Firefox à la galerie MathML SE et à son import
  navigateur réel, à la présentation/copie exacte du code, à la navigation vers
  les résultats, aux téléchargements directs et aux échecs de démarrage. Ces
  régressions ne prétendent pas reproduire l’environnement Firefox 157 signalé
  séparément.

## 0.2.1 — 2026-10-29

- Faire défiler l’iframe d’aperçu dans la zone visible avant que le test navigateur
  interagisse avec son widget d’apparence. Chromium n’attend plus sur un élément
  enfant hors écran lorsque la galerie de dix exemples est intégrée au site.
- Reproduire le parent hors écran avec une fenêtre de test peu haute dans Chromium
  et Firefox, vérifier que le défilement le rend visible, puis comparer les trois
  apparences normale, survolée et pressée. Conserver géométrie et empreintes des
  apparences dans le rapport navigateur. Les styles, budgets de conversion et
  sorties de l’application restent inchangés.

## 0.2.0 — 2026-10-29

- Utiliser HTML 0.7, Reader 0.7, le core 0.12.1 et Codecs PHP optionnel 0.1 publiés,
  en conservant les quatre identités exactes de source et distribution dans le
  manifeste du runtime.
- Ajouter les exemples JPEG, JPEG 2000 et JBIG2 à la galerie bilingue, avec PDF
  originaux, ressources PNG dérivées, provenance des composantes et comparaisons
  de pixels indépendantes. La galerie contient dix conversions réelles.
- Décoder les images prises en charge entièrement en PHP dans les Workers du
  navigateur, avec la même configuration Reader explicite pour la galerie et
  les PDF importés. Conserver les octets sources et les diagnostics explicites
  pour les profils hors de la politique de conversion bornée du navigateur.
- Limiter les codecs à quatre composantes, un million de pixels, vingt millions
  d’unités de travail et 64 Mio de mémoire codec dans la limite existante de
  128 Mio du Worker. L’annulation termine le Worker ; les imports restent locaux
  et ne sont jamais conservés dans un stockage persistant.
- Vérifier les trois imports d’images, les octets HTML et ressources des ZIP et
  les sorties PHP natif/WebAssembly dans Chromium et Firefox, avec les contrôles
  existants de confidentialité, entrées hostiles, annulation, clavier et mobile.
  Conserver les attributions PDF.js/Apache dans le runtime et les archives.
- Limiter le témoin JPEG 2000 de la galerie à 160 × 80 pixels pour les runtimes
  WebAssembly plus lents, avec sa référence indépendante sans perte et la limite
  Worker inchangée de 30 secondes. Conserver durée d’import, messages d’échec
  et captures dans les preuves navigateur. Les erreurs de démarrage ne
  supposent plus une version de navigateur obsolète.

## 0.1.0 — 2026-10-28

Première version de la démonstration autonome PDF vers HTML de PDFToolkit.

- Convertir localement les PDF balisés choisis dans un nouveau Worker PHP 8.3
  WebAssembly, avec le package HTML 0.6.0 sans modification et ses dépendances
  Reader/core verrouillées. La conversion vérifie les entiers 64 bits et les
  extensions requises, borne fichiers, pages, mémoire, durée et sorties, et
  s’annule en terminant le Worker. Les PDF importés et résultats ne sont ni
  envoyés ni conservés dans un stockage persistant.
- Proposer une galerie bilingue de sept véritables conversions : structure,
  tableaux/listes, MathML, réinitialisation sélective, apparences de widgets,
  graphiques regroupés et statut de signature. Six PDF sources sont créés avec
  des objets explicites du core ; la signature utilise un cas publié inchangé
  et son certificat public.
- Afficher PDF et HTML côte à côte, permettre l’inspection du HTML, des
  diagnostics et du code source, conserver les contrôles accessibles au clavier
  et télécharger le PDF original ou le HTML exact avec ses ressources en ZIP.
  L’isolation de l’aperçu reste distincte des octets téléchargeables.
- Désactiver les scripts PDF sources et les ressources distantes. Seul le cas
  de réinitialisation sélectionné active la logique de la bibliothèque. Le
  rendu raster et la vérification de signature sont des capacités explicites
  du build de galerie, non activées par les imports ordinaires. L’intégrité
  d’une signature n’établit ni confiance PKI, ni révocation, ni permission de
  modifications ultérieures ; le HTML dérivé n’est pas signé.
- Rendre les pages sources en PNG avec Poppler et capturer les véritables body
  des iframes HTML avec Chromium/Playwright épinglés. Consigner révisions des
  packages, versions des moteurs, inventaires complets, tailles et SHA-256.
  Publier le HTML dérivé et le code PHP comme téléchargements texte. La
  provenance d’un brouillon ne peut pas servir à une publication.
- Inclure les guides de reproduction FR/EN, les oracles PDF/HTML/PNG indépendants
  épinglés, les contrôles PHP natifs 8.3/8.4/8.5 et les tests Chromium/Firefox.
  Ces contrôles conservent provenance et captures sans promettre prise en charge
  PDF universelle, équivalence visuelle, accessibilité complète ou confiance
  du certificat.
- Distribuer des fichiers statiques pour un hébergement autonome et une
  intégration vérifiée dans la documentation. Aucun backend ou runtime Docker
  n’est nécessaire au déploiement ; les dépendances conservent leurs licences
  et leurs références de sources.
