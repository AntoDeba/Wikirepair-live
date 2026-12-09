# WikiRepair — démo statique

Wiki de réparation communautaire (démonstration) centré sur **le remplacement de la batterie du Fairphone 5**, avec un **guidage AR** : le modèle de détection repère la batterie en direct avec la caméra du téléphone. Tout est statique, sans serveur : le réseau de neurones tourne dans le navigateur.

## Pages

| Fichier | Page |
|---|---|
| `index.html` | Accueil : « Réparer commence par comprendre. » |
| `guide.html` | Guide : Fairphone 5, remplacement de la batterie |
| `modifier.html` | Le même guide en mode « Modifier une section » (Camille modifie un passage de Nora) |
| `creer.html` | Éditeur : « Composez un vrai guide. » |
| `compte.html` | Tableau de bord : « Bonjour, Camille. » (score de fiabilité, commits) |
| `guidage-ar/index.html` | Guidage AR en 3 étapes, avec détection de la batterie en temps réel |

Dans l’éditeur (`creer.html`) et le mode modification (`modifier.html`), le bouton **« + Modèle .onnx »** ajoute un bloc « réseau de neurones », comme pour une image. On peut y choisir un fichier `.onnx` : son nom et sa taille s’affichent, mais rien n’est envoyé.

Les liens hors démo (Communauté, Discussion, dons…) affichent un message au lieu d’une page vide. Les actions (« Proposer ce changement », « Enregistrer le brouillon »…) sont simulées : rien n’est envoyé.

## Mettre en ligne sur GitHub Pages

1. Créez un dépôt sur GitHub, par exemple `wikirepair`.
2. Envoyez **tout le contenu de ce dossier** à la racine du dépôt. Les deux méthodes marchent :
   - depuis le site GitHub : *Add file → Upload files*, puis glissez-déposez les fichiers et les dossiers. Aucun fichier ne dépasse 25 Mo, la limite d’un envoi depuis le navigateur ;
   - en ligne de commande : `git add . && git commit -m "WikiRepair" && git push`.
3. Dans le dépôt : *Settings → Pages → Build and deployment → Source : Deploy from a branch*, puis la branche `main` et le dossier `/ (root)`. Enregistrez.
4. Après une à deux minutes, le site est en ligne à l’adresse `https://<votre-nom>.github.io/wikirepair/`.

Ouvrez `…/wikirepair/guidage-ar/index.html` sur votre téléphone. GitHub Pages sert le site en HTTPS, ce qu’exige l’accès à la caméra.

## Le guidage AR, en bref

- **Modèle** : `guidage-ar/modele/best.onnx`. C’est un YOLO d’Ultralytics à une classe (« FairPhone battery »). Il prend une image de 320×320 et rend une sortie 1×5×2100, sans suppression des doublons intégrée : elle est faite en JavaScript.
- **Moteur** : onnxruntime-web 1.31.1, fourni dans `guidage-ar/ort/`, sans dépendance à un CDN.
  - Si le téléphone propose **WebGPU**, le modèle est testé sur la carte graphique, puis comparé au processeur. Le plus rapide est gardé.
  - Sinon, le modèle tourne en **WASM SIMD**, sur plusieurs cœurs.
  - Le binaire WebGPU est découpé en deux fichiers (`.part0`, `.part1`), recollés au chargement.
- **Multi-cœurs sur GitHub Pages** : `coi-serviceworker.min.js` ajoute les en-têtes COOP/COEP que GitHub Pages ne permet pas de configurer. À la première visite de la page AR, celle-ci se recharge une fois : c’est normal.
- **Mode léger (iPhone, iPad)** : Safari sur iOS recharge la page quand elle consomme trop de mémoire. Le guidage y tourne donc sur un seul cœur, sans WebGPU, à environ 14 images par seconde. Le cadre jaune est dessiné en HTML plutôt que sur une grande zone d’image.
- **Filet de sécurité** : si la page se recharge pendant une détection, sur n’importe quel appareil, le guidage repasse en mode léger pendant 24 h. Au deuxième rechargement, il passe en mode très léger : caméra en 640×480, environ 7 images par seconde.
- **Auto-test** : au démarrage, le modèle est lancé sur la photo d’exemple. On vérifie ainsi que la batterie est bien trouvée et on mesure la vitesse.
- **Confidentialité** : les images de la caméra ne quittent jamais le téléphone.
- **Premier chargement** : environ 24 Mo (moteur WASM + modèle), ou 38 Mo avec WebGPU. Ensuite, tout est en cache.

Options d’URL pour tester :

- `guidage-ar/index.html?photo` : détection sur la photo d’exemple, sans caméra ;
- `guidage-ar/index.html?auto` : ouvre la caméra directement ;
- `guidage-ar/index.html?backend=wasm` ou `?backend=webgpu` : force un moteur ;
- `guidage-ar/index.html?safe=1` : force le mode léger ; `?safe=0` revient au mode normal et oublie les rechargements ;
- `guidage-ar/index.html?debug` : affiche les mesures dans la console.

Le temps d’inférence s’affiche sous l’image, par exemple « WebGPU · 14 ms », « WASM · 4 cœurs · 38 ms » ou « WASM · 1 cœur · mode léger · 60 ms ».

## Tester en local

```bash
python3 -m http.server 8000
# puis ouvrez http://localhost:8000
```

La caméra fonctionne sur `localhost`. Sur un téléphone, passez par l’adresse HTTPS de GitHub Pages.

N’ouvrez pas les fichiers par double-clic (adresse en `file://`) : le navigateur y bloque la caméra et le modèle, donc le guidage AR ne peut pas fonctionner.

## Contenu et sources

- Procédure : [iFixit — Fairphone 5 Battery Replacement](https://www.ifixit.com/Guide/Fairphone+5+Battery+Replacement/168819).
- Capacité de 4 200 mAh : [Fairphone — How to optimize battery life on your Fairphone](https://support.fairphone.com/hc/en-us/articles/10380972881681).
- Au moins 800 cycles de charge : [Fairphone — How we made our fairest battery yet for the Fairphone 5](https://www.fairphone.com/stories/how-we-made-our-fairest-battery-yet-for-the-fairphone-5).
- Vidéo du chapitre 04 : [« Je démonte (et remonte) le Fairphone 5 », GuiPoM - G. testé !](https://www.youtube.com/watch?v=UFq8l8JkwMo), intégrée depuis YouTube. Le lecteur (youtube-nocookie.com) ne se charge qu’au clic : avant, seule la miniature est affichée. Pour changer de vidéo, remplacez l’identifiant `UFq8l8JkwMo` dans `guide.html`, `modifier.html` et `creer.html`. La vidéo ne se lance pas si la page est ouverte par double-clic : YouTube demande une vraie adresse web.
- Photo de la fiche appareil : « Fairphone 5 Modularity » par Fairphone, Wikimedia Commons, CC BY-SA 2.0. Elle est chargée depuis `upload.wikimedia.org`. Si elle ne charge pas, la photo locale prend le relais.
- Photo de la batterie (`assets/img/fairphone5-batterie.jpg`) : tirée de la maquette WikiRepair.
- Les noms (Camille, Nora, Malik…), les commits et les scores sont des données d’exemple.

## Licences des composants

- onnxruntime-web : MIT, © Microsoft.
- coi-serviceworker : MIT, © Guido Zuidhof.
- Police Inter : SIL Open Font License 1.1 (`assets/fonts/LICENSE-Inter.txt`).
- Icônes : Lucide, ISC.
- Le modèle a été entraîné avec Ultralytics YOLO, sous licence AGPL-3.0. Publier ce dépôt en public respecte cette licence.
