# Football-AI ⚽

**Football-AI** est un projet de vision par ordinateur conçu pour analyser des vidéos de matchs de football et les transformer en informations tactiques et statistiques utiles. Il combine la détection d'objets, l'analyse du terrain, l'extraction de caractéristiques des joueurs, la classification des équipes, le suivi des joueurs et des analyses avancées au sein d'une plateforme web interactive.

🌐 **Application en ligne :** [https://football-ai-u78r.onrender.com/](https://football-ai-u78r.onrender.com/)

📦 **Dépôt GitHub :** [https://github.com/waelzouari/Football-AI](https://github.com/waelzouari/Football-AI)

---

## Présentation du projet

Le projet traite les vidéos de matchs de football à travers un pipeline de vision par ordinateur. Les détections, les informations sur les joueurs, les visualisations et les analyses obtenues sont exportées sous forme de ressources, puis affichées dans une application web.

La plateforme web propose plusieurs interfaces permettant d'explorer le match :

- **Dashboard :** lecture synchronisée du match et vue d'ensemble des statistiques principales.
- **Computer Vision :** visualisation des résultats de détection et d'analyse.
- **Advanced Analytics :** analyses supplémentaires du match et des joueurs.
- **Player Analytics :** statistiques individuelles et informations sur les performances des joueurs.
- **Team Analytics :** analyses et comparaisons au niveau des équipes.
- **Heatmaps :** visualisations spatiales de l'activité des joueurs et du ballon.
- **AI Pipeline :** présentation du processus de traitement.
- **About Project :** informations sur le projet et sa méthodologie.

> **Important :** l'inférence en vision par ordinateur est effectuée hors ligne. Le site déployé affiche les ressources et les résultats générés par le pipeline ; il n'exécute pas l'inférence de l'IA directement dans le navigateur.

---

## Pipeline de vision par ordinateur

Le processus est organisé en plusieurs étapes, depuis la vidéo d'entrée jusqu'à la génération des résultats analytiques.

### 1. Entrée et préparation de la vidéo

Le pipeline commence par la vidéo originale du match de football. Cette vidéo constitue la source des différentes étapes de détection et d'analyse. Les images sont traitées afin d'identifier les objets pertinents et d'extraire des informations sur le match.

### 2. Détection des joueurs et des objets — YOLOv8

[YOLOv8](https://docs.ultralytics.com/models/yolov8/) est utilisé pour la détection des joueurs et des objets. Le modèle identifie les classes suivantes dans la vidéo :

- Joueurs
- Gardiens de but
- Arbitres
- Ballon

Les détections fournissent les boîtes englobantes (_bounding boxes_) et les informations de classe nécessaires aux étapes suivantes, notamment le suivi et l'analyse des joueurs.

### 3. Détection du terrain — YOLOv8

Un modèle de détection du terrain basé sur YOLOv8 identifie les limites du terrain de football ainsi que ses points clés.

Cette étape fournit les informations relatives au terrain qui servent à l'analyse spatiale du match et à l'interprétation des positions des joueurs sur la pelouse.

### 4. Extraction des caractéristiques des joueurs — SigLIP

[SigLIP](https://huggingface.co/docs/transformers/en/model_doc/siglip) est utilisé pour extraire des caractéristiques visuelles à partir des recadrages (_crops_) des joueurs détectés.

Chaque recadrage est transmis au modèle afin d'obtenir une représentation vectorielle (_embedding_). Ces représentations capturent les caractéristiques visuelles qui peuvent aider à distinguer les joueurs appartenant à différentes équipes.

### 5. Réduction de dimensionnalité — UMAP

[UMAP](https://umap-learn.readthedocs.io/en/latest/) est appliqué aux caractéristiques extraites des joueurs afin de réduire leur dimensionnalité.

Cette transformation facilite l'exploitation des représentations lors de l'étape de regroupement (_clustering_), tout en préservant la structure utile des données.

### 6. Classification des équipes — KMeans

[KMeans](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html) est appliqué aux représentations de dimension réduite afin de regrouper les joueurs en deux clusters.

Les clusters obtenus servent à classer les joueurs dans l'une des deux équipes, affichées dans l'application sous les noms **Blue Team** et **Pink Team**.

### 7. Suivi et analyse du match

Les résultats de détection et de classification sont utilisés dans les étapes d'analyse suivantes pour suivre les joueurs et le ballon au fil des images et extraire des informations à l'échelle du match.

Le projet génère notamment les résultats visuels et analytiques suivants :

- Visualisations du suivi des joueurs.
- Statistiques des joueurs et des équipes.
- Cartes de chaleur des joueurs et du ballon.
- Visualisation de la trajectoire du ballon.
- Indicateurs spatiaux et liés aux déplacements.
- Vidéos d'analyse avancée.

Certaines métriques avancées, comme la possession, les passes et l'attribution des buts, sont des estimations. Elles doivent être interprétées comme des indicateurs analytiques et non comme des événements de match vérifiés.

### 8. Exportation et visualisation web

Le pipeline exporte les vidéos traitées, les données JSON et les ressources visuelles. L'application web charge ces résultats exportés afin de les présenter sous forme de tableaux de bord, graphiques, lectures vidéo synchronisées, analyses des joueurs et des équipes, ainsi que de cartes de chaleur.

---

## Technologies utilisées

| Technologie                                                                             | Utilisation                                                                                                  |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [YOLOv8](https://docs.ultralytics.com/models/yolov8/)                                   | Détection des joueurs, gardiens, arbitres et du ballon ; détection des limites et des points clés du terrain |
| [SigLIP](https://huggingface.co/docs/transformers/en/model_doc/siglip)                  | Extraction des caractéristiques visuelles à partir des recadrages des joueurs                                |
| [UMAP](https://umap-learn.readthedocs.io/en/latest/)                                    | Réduction de dimensionnalité des représentations vectorielles des joueurs                                    |
| [KMeans](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html) | Regroupement des caractéristiques des joueurs en deux équipes                                                |
| Python                                                                                  | Pipeline de vision par ordinateur et traitement des données                                                  |
| HTML5, CSS3, JavaScript                                                                 | Interface frontend de l'application web                                                                      |
| Chart.js                                                                                | Graphiques interactifs et statistiques                                                                       |
| Lucide Icons                                                                            | Icônes de l'interface utilisateur                                                                            |

---

## Architecture du projet

Le dépôt est organisé autour du pipeline de traitement hors ligne, des ressources exportées et de l'application web.

```text
Football-AI/
├── notebooks/                  # Notebook validé du pipeline de vision par ordinateur
├── src/                        # Configuration et validation des ressources
├── models/                     # Fichiers des modèles locaux
├── data/                       # Exports JSON de base
│   └── advanced/               # Exports JSON des analyses avancées
├── videos/
│   ├── original/               # Vidéo originale du match
│   ├── generated/              # Vidéos d'analyse générées
│   │   └── advanced/           # Vidéos d'analyse avancée
│   └── web/                    # Versions vidéo compatibles avec les navigateurs
├── heatmaps/                   # Images des cartes de chaleur générées
├── images/                     # Autres résultats visuels
├── scripts/                    # Scripts utilitaires
├── web/                        # Application web statique
├── main.py                     # Inventaire du projet et validation des ressources
└── environment.yml             # Définition de l'environnement Python
```

---

## Exécuter l'application web en local

Le frontend est une application web statique. Vous pouvez l'exécuter localement à l'aide du serveur HTTP intégré à Python.

1. Cloner le dépôt :

   ```bash
   git clone https://github.com/waelzouari/Football-AI.git
   cd Football-AI
   ```

2. Démarrer le serveur local depuis la racine du projet :

   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

3. Ouvrir l'application dans votre navigateur :

   ```text
   http://localhost:8000/web/
   ```

Aucune installation de npm ni étape de compilation du frontend n'est nécessaire. Chart.js et Lucide Icons sont chargés depuis jsDelivr ; une connexion Internet est donc nécessaire pour accéder à ces ressources, sauf si des copies locales sont fournies.

---

## Configuration de l'environnement Python

Pour préparer l'environnement Python utilisé par le pipeline de traitement :

```bash
conda env create -f environment.yml
conda activate Football-AI
python scripts/check_environment.py
```

Vous pouvez lancer la vérification de l'inventaire du projet et de ses ressources avec :

```bash
python3 main.py
```

> **Remarque :** l'exécution complète du pipeline d'inférence peut nécessiter des ressources de calcul importantes. Le workflow de référence validé est disponible dans `notebooks/football_ai_.ipynb`. Consultez ce notebook avant de lancer un traitement complet : il documente les différentes étapes du processus.

---

## Résultats et ressources générées

Le projet génère plusieurs types de résultats utilisés par la plateforme web :

- Vidéos du match traitées avec des superpositions de détection et d'analyse.
- Fichiers JSON contenant les statistiques et les données analytiques.
- Cartes de chaleur des joueurs, des équipes et du ballon.
- Visualisations de la trajectoire du ballon.
- Fichiers vidéo compatibles avec les navigateurs pour la lecture synchronisée.

Le dashboard synchronise la vidéo originale du match avec les vidéos d'analyse disponibles. Les commandes de lecture, de pause, de déplacement dans la vidéo, de redémarrage et de modification de la vitesse de lecture sont répercutées sur les différentes vues vidéo synchronisées.

---

## Limitations

- Les équipes sont représentées par les labels **Blue Team** et **Pink Team** ; ces labels ne permettent pas d'identifier les clubs réels.
- Les identifiants de suivi des joueurs sont anonymes et ne permettent pas d'identifier les joueurs réels.
- La détection, le suivi, les points clés du terrain et la projection sur le terrain peuvent comporter des imprécisions.
- La possession, les passes et l'attribution des buts sont estimées et ne font pas l'objet d'une vérification indépendante.
- Les scores des alternatives de passe sont des heuristiques géométriques et non des probabilités de réussite.
- Les cartes de chaleur sont normalisées indépendamment et doivent être interprétées comme des visualisations d'activité relative.
- Certaines informations concernant les joueurs ou le ballon peuvent être indisponibles lorsque les détections sont manquantes ou peu fiables.

---

## Auteur

**Wael Zouari**

- GitHub : [@waelzouari](https://github.com/waelzouari)
- Dépôt du projet : [Football-AI](https://github.com/waelzouari/Football-AI)
- Application en ligne : [Plateforme web Football-AI](https://football-ai-u78r.onrender.com/)

---

Si ce projet vous intéresse, n'hésitez pas à explorer le dépôt GitHub et à tester l'application déployée !
