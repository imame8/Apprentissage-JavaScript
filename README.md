# Atelier JavaScript

Six applications pédagogiques originales en HTML, CSS et JavaScript, créées **avec une assistance IA** pour enrichir ce dépôt. Elles constituent des exemples à étudier, tester et adapter ; elles ne sont pas présentées comme d’anciens travaux réalisés seul pendant une formation.

**[Ouvrir les démos](https://imame8.github.io/Apprentissage-JavaScript/)** · [Code source](https://github.com/imame8/Apprentissage-JavaScript)

Le lien de démo suppose que GitHub Pages est activé pour ce dépôt, depuis la branche principale et le dossier `/`.

| Application | Compétences explorées | Données |
|---|---|---|
| [Compteur](demos/compteur/) | Événements, état, pas variable, bornes | En mémoire ; remise à zéro au rechargement |
| [Mes petites victoires](demos/todo/) | Création/suppression, statut, filtres, progression | localStorage + export JSON |
| [L’atelier en stock](demos/stock/) | Objets, validation, quantités, recherche, valorisation | localStorage + export JSON |
| [Le carnet de dépenses](demos/depenses/) | Catégories, dates, filtre mensuel, calculs en centimes | localStorage + export JSON |
| [Le labo CRUD](demos/crud/) | Fetch, GET, POST, PUT, PATCH, DELETE, états réseau | JSONPlaceholder ; écritures **simulées** |
| [Un livre à découvrir](demos/recherche/) | Recherche asynchrone, encodage, état vide, erreurs | Catalogue Open Library ; aucun téléchargement de livre |

## Démarrer en local

Prérequis : Node.js 20 ou plus récent. Aucune dépendance à installer.

```sh
npm start
```

Ouvrir `http://127.0.0.1:4173`. Un serveur HTTP local est nécessaire pour les modules JavaScript : l’ouverture directe en `file://` n’est pas prise en charge. La variable d’environnement `PORT` permet de changer le port.

## Vérifier

```sh
npm test
npm run check
```

Les tests Node natifs vérifient les calculs, les limites, la validation des dates, la restauration des sauvegardes, les cinq méthodes HTTP, les erreurs réseau et le délai d’expiration avec des réponses simulées. Ils ne dépendent pas de l’état des API publiques. Le contrôle statique vérifie les sept pages, leurs liens locaux, les métadonnées et les identifiants HTML.

Vérification effectuée le 9 décembre 2026 : **22 tests unitaires réussis**, contrôle des sept pages réussi ; essais dans Edge 158 sur ordinateur et à 375 px de large, sans erreur JavaScript ni débordement horizontal. Les ajouts, la persistance après rechargement, les statuts, quantités et filtres ont été testés. Les cinq méthodes HTTP ont aussi réussi contre le service JSONPlaceholder réel, et la recherche Open Library réelle a affiché douze résultats. Ces résultats datés ne garantissent pas la disponibilité future des services.

Un contrôle navigateur facultatif est disponible dans `scripts/browser-check.mjs`. Il nécessite le serveur local et un navigateur Chromium **avec un profil de test séparé**, lancé en mode headless avec `--remote-debugging-port=9224`. Le script utilise le protocole de test du navigateur sans paquet tiers ; `TEST_ORIGIN` et `CDP_ENDPOINT` permettent de changer les adresses. Lancer `node scripts/browser-check.mjs` produit un rapport et des captures dans `browser-evidence/`, ignoré par Git. Ce contrôle envoie des textes fictifs aux deux API publiques.

Vérifications manuelles recommandées : écran étroit de 375 px, navigation clavier, création puis rechargement d’une tâche, ajustement de stock, filtre des dépenses, les cinq méthodes du labo CRUD, recherche valide/vide et connexion coupée. Les messages réseau et le résultat JSON rendent ces états inspectables.

## Architecture

```text
index.html             Galerie des six démos
styles.css             Thème sombre partagé, responsive, sans police distante
demos/*/index.html     Pages statiques, chemins relatifs compatibles GitHub Pages
apps/*.js              Événements et rendu de chaque application
lib/domain.js          Calculs et validation sans accès au DOM
lib/storage.js         Lecture/écriture locale protégée par try/catch
lib/api.js             Fetch JSON, erreurs HTTP/réseau, timeout
lib/ui.js              Éléments DOM sûrs et utilitaires partagés
test/*.test.js         Tests unitaires Node
scripts/check.mjs      Vérifications statiques
scripts/generate-pages.py  Source facultative pour regénérer les six pages HTML
server.mjs             Serveur local lié à 127.0.0.1
```

Le générateur HTML utilise uniquement Python standard. Il n’est pas requis pour visiter les démos : les pages générées sont déjà présentes. Pour les régénérer après modification de ce script : `python scripts/generate-pages.py`.

## Choix et limites

- **Budget** : aucun service payant, compte supplémentaire, clé API, CDN, framework ou paquet tiers nécessaire. Les démos utilisent des API publiques sans clé. Leur disponibilité n’est pas garantie.
- **GitHub Pages** : site entièrement statique. Aucun workflow Actions personnalisé nécessaire ; activez Pages depuis la branche principale, dossier racine. `.nojekyll` permet la publication directe des fichiers.
- **Sauvegarde** : les listes restent dans le stockage de ce navigateur et de cette origine. Elles ne sont ni chiffrées ni synchronisées. Le mode privé, un quota ou un effacement peuvent les rendre indisponibles. L’export JSON sert de copie ; cette version ne propose pas d’import. Les anciennes données illisibles ne sont pas effacées à l’ouverture ; une nouvelle modification peut les remplacer.
- **Montants** : validation à deux décimales puis conversion exacte en centimes avant calcul. Limite de 1 000 000 € par montant, 999 999 unités par produit et 1 000 entrées par liste. Ce sont des outils pédagogiques, pas un logiciel comptable.
- **Réseau** : les requêtes partent uniquement après une action explicite. Timeout de 12 secondes ; pas de polling. Open Library est limité à douze résultats et aux champs nécessaires. Les textes saisis pour les démos API sont envoyés à ces services : utilisez des exemples fictifs.
- **CRUD** : JSONPlaceholder renvoie une réponse de réussite aux écritures sans modifier ses données. Les identifiants existants autorisés sont 1 à 100 ; un POST peut retourner l’ID 101, mais cela ne crée pas une ressource persistante modifiable. L’interface montre la requête/réponse plutôt que d’inventer une persistance.
- **Sécurité** : rendu des textes externes via `textContent` ; liens de livres contrôlés sur le domaine Open Library ; aucun secret dans le code. Les exports utilisent des fichiers JSON locaux.
- **Accessibilité** : labels explicites, région de statut, lien d’évitement, focus visible, couleurs contrastées, réduction des animations selon la préférence système. L’accessibilité complète demande aussi une revue humaine avec lecteur d’écran.

## Sources des services

- [Documentation JSONPlaceholder](https://jsonplaceholder.typicode.com/) : exemples des méthodes HTTP et caractère simulé des écritures.
- [Documentation Open Library Search API](https://openlibrary.org/dev/docs/api/search) : paramètres `q`, `fields`, `limit`, `lang` et structure des résultats.

Les données retournées appartiennent à leurs sources respectives. Aucune image, affiche ou couverture tierce n’est embarquée. Aucune licence n’est attribuée rétroactivement aux anciens fichiers du dépôt ; vérifier les droits avant toute réutilisation de leur contenu. Les nouvelles démos ne recopient pas de tutoriel existant.
