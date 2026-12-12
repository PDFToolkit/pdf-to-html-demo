# PDFToolkit — démo PDF vers HTML

[English](README.md) · [Français](README.fr.md)

[Ouvrir la démo](https://pdftoolkit.github.io/fr/modules/to-html/demo/) pour comparer
de vrais PDF avec leur HTML sémantique, interagir avec les résultats et convertir
votre propre PDF balisé sans l’envoyer à un serveur.

La version 0.4.5 utilise Reader 0.8.2, HTML 0.10.0, Codecs 0.1.2 et le core
canonique `pdftoolkit/pdf:0.12.4`. Le runtime embarque leurs révisions publiées
exactes ; les namespaces PHP restent inchangés. Depuis cette version, une image
illisible garde un substitut au lieu d’arrêter la conversion de son document.

## Essayer

1. Choisissez un exemple. La page vous amène à son PDF et au résultat HTML.
   **Voir le résultat** permet aussi de les rejoindre ; **Revenir aux exemples**
   retourne à la galerie.
2. Comparez le PDF original à la page web, puis essayez **Résultat HTML**,
   **Code HTML**, **Structure PDF** ou **Diagnostics**. Un diagnostic explique un contenu que le
   convertisseur n’a pas pu conserver ou a dû adapter.
3. Utilisez **Télécharger le PDF source** sur une carte, ou **Télécharger le PDF**
   au-dessus du résultat. **Télécharger HTML + ressources** conserve le HTML
   exact et ses fichiers associés dans un ZIP.

**Source originale** est sélectionnée par défaut et conserve la présentation
initiale. Choisissez **Vue lisible** pour ajouter des couleurs et une indentation
visuelle, sans ajouter ni supprimer de caractères dans le code. **Copier le HTML** et les téléchargements conservent la
sortie exacte du convertisseur, y compris les espaces MathML. La mise en forme
visuelle est limitée à 1 Mio et 20 000 fragments ; les résultats plus volumineux
restent disponibles en source originale et en téléchargement.

Le [guide des exemples](docs/examples.fr.md) décrit chaque cas. Un **PDF balisé**
contient un ordre de lecture et des informations explicites sur les titres,
listes et autres contenus. Commencez avec un PDF de la galerie si vous n’en avez
pas.

Choisissez ou déposez un PDF balisé pour le convertir à la demande dans votre
navigateur. Les résultats de la galerie sont préparés à l’avance ; votre propre
PDF est converti au moment de sa sélection. Le moteur ne se télécharge qu’à la
demande. Les fichiers restent dans la mémoire de la page et
du Worker : aucun point d’envoi, mesure d’audience, service worker, stockage
persistant du navigateur ou collecte d’identifiants. Effacez le fichier ou fermez
la page pour libérer la copie de l’application. L’annulation termine le Worker.
Le cache ordinaire du navigateur peut conserver les fichiers publics du moteur
et de l’application, jamais le PDF choisi ni le résultat généré.

Le profil navigateur accepte jusqu’à 8 Mio et 100 pages, avec un délai de
30 secondes, une limite mémoire PHP de 128 Mio, des budgets cumulatifs de lecture
et des sorties/ressources bornées. Les PDF malformés, chiffrés ou non pris en charge
reçoivent un message explicite. Les PDF non balisés lisibles restent inspectables,
même si leur dérivation HTML est indisponible. Le profil ne déduit pas la structure,
ne fait pas d’OCR et ne reproduit pas la mise en page.

Les flux JPEG, JPEG 2000 et JBIG2 peuvent être décodés par les codecs PHP
embarqués, en exécution native comme dans WebAssembly. `ReaderFactory` choisit
explicitement le moteur PHP ; l’import ne lance aucun processus natif et ne
sollicite aucun serveur pour décoder une image. Le décodage est limité à
1 048 576 pixels, 4 096 pixels par dimension, quatre composantes, 20 millions
unités de travail et 64 Mio de mémoire comptabilisée pour les codecs, dans les
limites globales du Worker. Le consommateur HTML exige toujours un espace
colorimétrique, une profondeur et une grille représentables ; les sémantiques
image non prises en charge restent signalées. Cela n’ajoute pas de rendu de page.

Un JPEG que les navigateurs affichent comme le PDF le définit n’est pas décodé :
ses octets sont conservés, quelles que soient ses dimensions, et une altération
de ses données compressées n’est pas détectée. Depuis HTML 0.10.0, c’est aussi
le cas d’un JPEG que seul un profil ICC embarqué ou un bloc Exif distinguait ;
il est recopié sans eux. Une image qui doit être décodée est en outre imputée au
budget cumulatif de 300 000 instructions de source, une par échantillon : au
plus environ 100 000 pixels RGB pour tout un document. Une image au-delà de ce
budget, ou dont les données sont endommagées, garde un substitut de mêmes
dimensions et est nommée dans **Diagnostics** ; le reste du document est
converti. Le décodage s’exécute en PHP compilé en WebAssembly, plus lentement
dans Firefox que dans Chromium, et une image est aussi décodée avant que le
convertisseur signale qu’il ne peut pas la représenter, en CMYK par exemple. Le
délai de 30 secondes peut donc être atteint avant, et il arrête toujours toute
la conversion.

L’application active explicitement les CSS locales filtrées et le profil
LaTeX documenté de fusion des Supplements du catalogue dans HTML 0.10.0. Ces
options conservent les styles indépendamment de l’autorisation des scripts ;
le convertisseur filtre toujours les fonctions de ressources et le CSS non
pris en charge. Les scripts PDF et ressources distantes sont désactivés.
Le résultat apparaît dans une iframe isolée ; ses liens ne peuvent pas charger de destination distante.
Seul l’exemple de réinitialisation sélectionné active le runtime de formulaire de
la bibliothèque, sans ECMAScript PDF. Son iframe n’a aucune permission d’origine
partagée, d’envoi de formulaire, de fenêtre ou de navigation principale. Le
téléchargement contient la sortie originale du convertisseur, sans la couche
d’isolation supplémentaire de l’aperçu. Un budget limite aussi l’expansion des
ressources intégrées à l’aperçu ; les résultats trop volumineux restent
consultables en code HTML et téléchargeables en ZIP.

Le rendu graphique et la vérification de signature de certains exemples sont des
**capacités applicatives explicitement choisies à la construction**. Importer ces
PDF avec le profil navigateur par défaut peut donner un résultat différent,
expliqué par les diagnostics. L’exemple de signature utilise un certificat public
de test et vérifie l’intégrité, sans établir la confiance PKI ni les permissions
des modifications ultérieures.

## Si un import ne démarre pas

La galerie utilise des résultats préparés et ne nécessite pas le moteur
WebAssembly. La conversion d’un PDF choisi exige en plus un contexte sécurisé
(HTTPS ou localhost), les Workers, WebAssembly, Web Crypto et
`DecompressionStream`. L’application vérifie ces capacités, notamment en
instanciant un petit module WebAssembly, avant de charger le moteur de conversion.

Si JavaScript Promise Integration (JSPI) est disponible, l’application teste
une suspension et une reprise réelles avec `WebAssembly.Suspending` et
`WebAssembly.promising`. Elle ne choisit le moteur JSPI que si ce test réussit ;
sinon, elle utilise le moteur Asyncify embarqué. Asyncify exige toujours
WebAssembly. Si WebAssembly ne peut pas s’exécuter, l’application s’arrête avec
un message explicite au lieu d’essayer un moteur inutilisable. Ces contrôles
n’identifient pas le réglage ou l’extension à l’origine d’une restriction.

Les messages distinguent les capacités manquantes, le téléchargement du moteur,
les contrôles d’intégrité, l’initialisation et le dépassement du délai de
démarrage des erreurs de conversion d’un PDF. Quand une capacité manque à la
page elle-même, le message la nomme. Seule une page sans contexte sécurisé est
invitée à utiliser HTTPS ou localhost. Une page sans WebAssembly ou sans Workers
est invitée à vérifier les réglages du navigateur et les extensions qui les
restreignent. L’absence de fonctions Web Crypto ou de `DecompressionStream`
demande un navigateur récent. Une restriction rencontrée seulement dans le
Worker de conversion conserve un message général.

Un échec de démarrage propose un rapport local sélectionnable et copiable dans
un ticket. Il contient uniquement `schemaVersion`, `applicationVersion`, un
`code` d’erreur stable, `stage`, `runtimeVariant` et les résultats booléens des
capacités (`secureContext`, `worker`, `webAssembly`, `crypto`,
`decompressionStream`). Il ne contient ni nom, empreinte ou contenu du PDF, ni
message brut d’exception ou trace d’exécution. Rien n’est envoyé
automatiquement ; vous choisissez de partager le rapport. La version de son
schéma est 1.

WebAssembly peut être absent d’une page dans un navigateur qui le prend en
charge. Deux causes sont connues. La préférence Firefox `javascript.options.wasm`
le retire lorsqu’elle vaut `false`. NoScript supprime l’objet `WebAssembly` des
pages et des Workers d’un site qui a sa permission `script` sans sa permission
`wasm`. Les deux donnent le même rapport : `runtime_capability` à l’étape
`preparing-input`, avec `webAssembly` seul à `false`. L’application ne peut pas
les distinguer et ne contourne aucune des deux. Autorisez WebAssembly pour le
site, puis rechargez la page.

C’est le rapport reçu de l’environnement Firefox 157 sous Arch Linux avec
NoScript. Les tests de régression le reproduisent dans de vrais moteurs lancés
avec WebAssembly désactivé : Firefox par cette préférence, Chromium par V8 sans
ses compilateurs JIT. Ils suppriment aussi l’objet global d’une page et de son
Worker, comme le fait le code source publié de NoScript. Ils n’exécutent pas
NoScript lui-même : la cause dans l’environnement signalé reste donc à confirmer
en y vérifiant la permission `wasm`.

## Construire et lancer

L’application utilise la version publiée, sans modification, de
[`pdftoolkit/pdf-to-html` 0.10.0](https://github.com/PDFToolkit/pdf-to-html/releases/tag/v0.10.0),
avec ses dépendances Reader et core verrouillées. Un nouveau Worker PHP 8.3
WebAssembly par conversion exécute les mêmes objets PHP qu’une application native.
Le moteur doit déclarer des entiers 64 bits et les extensions DOM, mbstring, zlib
et ZIP. La dérivation PDF n’est pas réécrite en JavaScript.

Prérequis : PHP 8.3+ 64 bits avec DOM, mbstring, zlib et OpenSSL ; Composer ; Node
24.18+ et npm 11.16+ ; Python 3.13 ; Poppler `pdftoppm`. Le build nécessite aussi
le Chromium épinglé par Playwright 1.62.1 pour capturer les véritables aperçus
HTML. Installez ce navigateur avant la construction. Utilisez le checkout
original de la version HTML publiée pour obtenir le cas de signature et vérifier
sa provenance :

```sh
composer install --no-dev
npm ci --ignore-scripts
node node_modules/playwright/cli.js install --with-deps chromium firefox
mkdir -p _build
git clone --branch v0.10.0 --depth 1 https://github.com/PDFToolkit/pdf-to-html.git _build/html-source
python3 tools/build_demo.py --output dist --html-source _build/html-source --draft
python3 -m http.server 8080 --directory dist
```

Ouvrez `http://localhost:8080`. L’interface française est sous `/fr/`. HTTPS ou
localhost est nécessaire aux API d’intégrité et de Worker du navigateur. Servez
`.wasm` avec son type MIME standard ; l’application charge explicitement les
octets compressés et ne dépend pas des en-têtes de compression de l’hébergeur.
Aucun en-tête spécial d’isolation entre origines ni serveur PHP n’est requis.
Choisissez un dossier de sortie neuf ou vide.

Pour une publication, remplacez `--draft` par `--revision` et le commit Git exact
d’un checkout propre. `demo-manifest.json` recense les ressources de l’application,
de la galerie et du moteur, avec taille et SHA-256 ; son propre JSON et les pages
HTML de lancement anglaise/française restent hors de cet inventaire. `gallery/gallery-manifest.json`
consigne séparément PDF, code, aperçus, HTML exact, diagnostics, capacités et
provenance des packages. `assets/runtime-manifest.json` conserve les versions
Composer/npm et du moteur. Une sortie de travail ne peut pas devenir une source
de documentation publiée.

Le build capture onze aperçus HTML dans la véritable application, avec
`?sample=<id>` et son iframe de résultat isolée. Il attend les polices et images,
puis capture le body de l’iframe sans modifier le document dérivé. Poppler rend
séparément les aperçus PDF originaux. Chaque entrée `files.htmlPreview` consigne
la taille, les dimensions et le SHA-256 du PNG ; `gallery.browserPreview` relève
les versions réelles de Chromium/Playwright et le viewport de capture. Ces
captures montrent aussi l’isolation supplémentaire de l’application, tandis que
`result.html.txt` reste la sortie exacte du convertisseur. Aucune page HTML
convertie brute n’est exposée pour navigation.

Le site de documentation fixe le tag publié et le commit de cette application
indépendamment des bibliothèques. Ses pages natives anglaise/française copient les
ressources statiques vérifiées ; elles n’exécutent pas PHP sur le serveur.

## Vérifier

```sh
php tests/conversion.php
php tests/image-conversion.php
php tests/inspection.php
python3 -m venv _build/validation-venv
_build/validation-venv/bin/python -m pip install --require-hashes -r tools/validation-requirements.txt
_build/validation-venv/bin/python tools/validate_demo.py dist --report _build/validation.json
_build/validation-venv/bin/python tools/build_import_fixture.py --check
_build/validation-venv/bin/python tools/validate_import_fixture.py --report _build/import-fixture.json
node tests/browser.cjs --base-url http://localhost:8080/ --output _build/browser
```

Gardez le serveur local actif pour la commande navigateur. Ajoutez
`--require-release` à `validate_demo.py` pour un candidat de publication ; cette
option refuse la provenance d’un brouillon. L’oracle indépendant utilise pypdf,
HTML5lib, Pillow et un nouveau rendu Poppler pour contrôler la structure réelle,
les correspondances tableau/MathML/formulaire/signature, toutes les empreintes
et les aperçus PDF et HTML. Il ne déduit ni conversion universelle, ni identité
des pixels entre polices système, ni certification d’accessibilité, ni confiance
du certificat.

`tests/Fixtures/import-images.pdf` est un PDF balisé écrit à la main, avec
quatre images JPEG originales, une pour chaque issue d’une image importée :
conservée telle quelle, conservée sans son profil de couleur, décodée, et
remplacée parce que ses échantillons dépassent le budget d’instructions.
`tools/build_import_fixture.py --check` le reconstruit octet pour octet.
`tools/validate_import_fixture.py` le lit avec qpdf, pypdf et Pillow, le
convertit par le pont natif et compare le résultat à son propre parcours des
marqueurs et au décodage de Pillow. Le même PDF avec une image endommagée est
son témoin négatif : qpdf et Pillow doivent refuser cette image, et la
conversion doit conserver le document. Les contrôles navigateur importent les
deux fichiers et attendent de WebAssembly le HTML natif exact. Un refus avant
décodage et un refus après décodage donnent ici le même résultat ; les tests du
convertisseur les distinguent.

Les contrôles navigateur exécutent le véritable moteur WebAssembly, comparent ses
octets à la conversion native, vérifient galerie, formulaires, MathML et signatures,
exercent erreurs, annulation et confidentialité, et conservent des captures dans
les deux moteurs. La régression du widget place son iframe parente hors d’une
fenêtre peu haute, la fait défiler dans la zone visible avant d’interagir avec
son contenu, puis contrôle trois apparences distinctes : normale, survolée et
pressée. Le rapport conserve la géométrie et les empreintes pour l’application
autonome comme pour son intégration à la documentation.
Les régressions de démarrage couvrent JSPI fonctionnel ou indisponible, le repli
vers Asyncify, WebAssembly bloqué dans le Worker, chaque capacité absente de la
page dans les deux langues, de vrais moteurs lancés avec WebAssembly désactivé,
les rapports limités, l’annulation et les délais de démarrage distincts des
délais de conversion. Les rapports relèvent les versions réelles des
navigateurs ; ils n’exécutent ni Firefox 157 ni NoScript.
La CI construit le candidat exact et conserve l’application et
les rapports. Les contrôles du pont PHP tournent sur PHP 8.3, 8.4 et 8.5.

Le code de l’application est sous licence MIT. PHP.wasm et les autres dépendances
conservent leurs licences, incluses dans `assets/runtime/licenses/` et l’archive
de l’application. Les références exactes de leurs sources accompagnent ces notices.

## Inspecter le PDF source

Choisir **Structure PDF** pour parcourir l’arbre des balises original, les
références MCID/MCR/OBJR, les propriétés parsées, les identités de pages/objets
avec génération, les namespaces, les correspondances de rôles et les métadonnées
des fichiers associés. Le volet gauche sélectionne un nœud ou une section du
document ; le volet droit présente ses valeurs typées. Les références d’objets
naviguent dans la vue. **Télécharger le JSON d’inspection** enregistre la vue exacte
avec l’empreinte SHA-256 et la taille du PDF original.

Cette fonction utilise `DocumentInspector` de Reader 0.8 avant la dérivation
HTML. Elle montre les valeurs PDF parsées avant remplacement HTML/MathML, sans
reconstruire l’arbre à partir du HTML. Les espaces et la syntaxe lexicale
originale ne sont pas conservés par le parseur. Les noms/chaînes incluent leurs
octets hexadécimaux ; les entiers sont des chaînes pour conserver leur précision.
L’inspection ne décode ni n’extrait les corps de flux et fichiers incorporés.
Les liens, noms de fichiers et chaînes du PDF restent du texte inerte.

L’inspection est en lecture seule ; l’édition et la réexportation PDF sont des
travaux distincts. Une inspection déjà reçue reste disponible avec le PDF source
si la dérivation HTML suivante échoue, est annulée ou dépasse son délai. Un
nouveau fichier ou Effacer remplace/libère ce résultat. Un PDF non balisé lisible
reste inspectable malgré l’indisponibilité de la dérivation HTML. Les PDF chiffrés
nécessitent toujours des identifiants Reader explicites dans une application
native ; la démo navigateur n’en collecte aucun.

La vue est limitée à 5 000 nœuds, 100 pages, 2 000 objets référencés, 20 000 valeurs,
une profondeur de 48, 2 Mio de représentation comptabilisée, 4 096 octets source
par chaîne, 1 000 associations de fichiers et 100 diagnostics. Les indicateurs de
limite signalent les résultats partiels ; le transport JSON final est plafonné
à 8 Mio. Les branches et longues listes de propriétés s’affichent progressivement.
Les vues de la galerie utilisent la même API PHP, sont inventoriées avec leurs
empreintes et ne nécessitent aucun téléchargement du moteur navigateur.
