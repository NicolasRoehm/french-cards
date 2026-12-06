# French Cards

Toutes mes cartes de fidélité tiennent dans le téléphone. **French Cards** scanne le code-barres d'une carte,
l'affiche en plein écran avec la luminosité au maximum en caisse, et transfère toute la collection vers un nouveau
téléphone en un seul QR code.

Pas de compte, pas de serveur, pas de publicité : les cartes restent sur le téléphone.

![Liste des cartes, carte affichée en caisse et QR code de transfert](docs/screenshots.png)

*Captures réalisées avec des cartes fictives.*

---

## Ce que fait l'app

* **Scan** : Viseur au format carte, le code n'est validé qu'après plusieurs lectures identiques (plus de code
  tronqué pris au vol), format détecté automatiquement. La couleur de la carte est devinée au passage.
* **Couleur** : Palette, nuancier (roue + luminosité) ou *Depuis la carte* : couleur dominante en direct, ou
  touche sur l'image pour viser une zone précise.
* **Enseignes connues** : Une quarantaine d'enseignes (Carrefour, Auchan, Lidl, Leroy Merlin, McDonald's…) sont
  reconnues d'après le nom : leur logo en filigrane (Simple Icons) ou leurs initiales, et leurs couleurs officielles.
* **Couleur suggérée** : Une carte d'enseigne prend sa couleur officielle, sauf si une autre carte est trop proche.
  Alors une nuance de la couleur officielle, sinon une couleur du logo (une secondaire sombre peut être nuancée :
  anthracite, chocolat…), pour reconnaître chaque carte d'un coup d'œil. Les secondaires restent rares (au-delà de
  20 % des cartes, elles coûtent plus cher). *⋮ → Harmoniser mes cartes* recalcule toute la collection, avec un aperçu
  avant / après, et n'applique qu'à la demande.
* **Icône** : Pour les autres enseignes, une icône de commerce en filigrane (caddie, panier, vin, burger, pharmacie…),
  devinée d'après le nom ou choisie dans une liste.
* **Caisse** : Code-barres en grand, numéro lisible dessous. Luminosité de l'écran au maximum dès l'ouverture de l'app
  (accueil compris), rendue à Android dès qu'on la quitte.
* **Formats** : Code 128, EAN-13, EAN-8, UPC, Code 39, ITF, QR code, Data Matrix, PDF417 et Aztec.
* **Classement** : Les cartes utilisées récemment remontent en tête, une recherche filtre par nom.

## Changer de téléphone

Toutes les actions de l'accueil (scanner, ajouter à la main, transférer) sont dans le menu **⋮** en haut à droite :
l'écran reste aux cartes.

* **QR code** : Ancien téléphone, *⋮ → Transférer mes cartes → Envoyer* affiche un QR code qui contient toutes les cartes
  (compressées). Nouveau téléphone, *⋮ → Scanner une carte* ou *⋮ → Transférer mes cartes → Recevoir*, puis viser ce QR.
* **Fichier de sauvegarde** : *Transférer → Envoyer → Partager le fichier* (Quick Share, mail, Drive), puis
  *Recevoir → Choisir le fichier*.
* **Copier-coller** : *Transférer → Envoyer → Copier les cartes* met la sauvegarde (JSON) dans le presse-papiers, à
  coller dans un message ou un mail ; sur l'autre téléphone, *Recevoir → Coller depuis le presse-papiers*.
* **Ancienne app (v3)** : *Mode édition → Exporter les cartes → Copier*, s'envoyer le texte, puis
  *Recevoir → Coller depuis le presse-papiers*. L'ancien format JSON est relu tel quel, et une mise à jour sur le
  même téléphone migre aussi les cartes stockées par la v3.

Une carte déjà présente (même numéro) n'est pas dupliquée à l'import : elle prend le nom, la couleur et l'icône
importés. Une sauvegarde retouchée (couleurs corrigées…) met donc les cartes à jour en place.

## Installer l'APK

Chaque push sur `master` construit un APK signé et le publie en Release GitHub :

**https://github.com/NicolasRoehm/french-cards/releases/latest/download/french-cards.apk**

Ouvrir ce lien sur le téléphone, puis autoriser l'installation depuis le navigateur (« Sources inconnues »).
Un build manuel se lance depuis l'onglet *Actions* (`workflow_dispatch`).

---

## Développement

Angular 22 (*standalone*, *signals*, *zoneless*) + Capacitor 8 (Android). Les codes-barres sont dessinés en SVG
par bwip-js et lus par zxing-wasm (caméra de la WebView, binaire WASM embarqué dans l'app).

```bash
npm install
npm start                 # http://localhost:4200 (le scan n'existe que sur Android)
npm run sync              # build Angular + copie dans android/
npm run open:android      # Android Studio
npm run apk               # APK release en local (JDK 21 + Android SDK)
```

Live reload sur téléphone : `LIVE_RELOAD_URL=http://<ip-du-mac>:4200 npx cap run android`.

Sur macOS < 14, le binaire `sass-embedded` ne démarre pas : préfixer les builds par `NG_BUILD_SASS_EMBEDDED=0`.

## Identité visuelle

Reprise de [French Stack](https://www.frenchstack.fr) en version claire, sur **Bootstrap 6** (API Sass) et
**Phosphor Icons** en graisse *fill* (une seule bibliothèque, une seule graisse). Bleu ciel `#38bdf8`, Satoshi pour les
titres et Inter pour le texte (`public/fonts/`), avec les graisses du site. Drapeau hexagonal en logo et logo texte dessiné
comme celui de French Stack (`docs/brand/wordmark.svg`). Couches, échelles et table « une information, une forme » :
[docs/design-system/README.md](docs/design-system/README.md). Contrôle avant chaque commit : `npm run lint:ds`.
L'icône source est `docs/brand/icon.svg`.

## Signature

Aucune clé n'est versionnée.

* **Local** : Keystore dans `.dsh/secrets/release.jks` (gitignoré), mots de passe dans `.env` (voir
  `.env.example`). `npm run apk` lit les variables `ANDROID_*` de l'environnement (`set -a; . ./.env; set +a`)
  ou `android/keystore.properties`, sinon la clé debug.
* **CI** : Secrets GitHub `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`,
  `ANDROID_KEY_PASSWORD`.

Garder ce keystore : sans lui, une mise à jour de l'app installée est impossible (il faut désinstaller, donc
exporter ses cartes avant).
