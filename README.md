# CyberMatch : matching déterministe profils ↔ offres en cybersécurité

Outil web (HTML, CSS, JavaScript, sans serveur ni base de données) qui compare des **candidats** et des **offres d'emploi** en cybersécurité, à partir des référentiels officiels **ENISA ECSF** (Europe) et **NIST NICE** (États-Unis).
Le profil d'un candidat est déduit de **preuves vérifiables** : ses certifications GIAC et ses diplômes. Le calcul est **déterministe** : aucune IA dans l'évaluation, même entrée = même résultat, et chaque score renvoie à une preuve précise.

**Démo en ligne : https://cybermatch-me5z.onrender.com/** (hébergement gratuit : le premier chargement peut prendre environ une minute).

Ce dépôt contient la version fournie par le professeur et notre version améliorée.

---

## Structure

```
.
├── CyberProfilV1/   Version fournie par le prof (générée avec Gemini), non modifiée
├── CyberProfilV2/   Notre version : c'est celle-ci qu'on présente
│   ├── index.html       Structure des pages
│   ├── css/styles.css   Styles (bloc « V2 LAYOUT » en fin de fichier)
│   ├── js/engine.js     Moteur de scoring (aucune dépendance au navigateur, testable avec Node)
│   ├── js/app.js        Interface : affichage, interactions, éditeur d'offres
│   ├── data/            Référentiels ECSF/NICE, catalogue GIAC, diplômes, candidats et offres de démo
│   ├── test_v2.js       Tests du moteur V2
│   └── test_engine.js   Test d'origine du prof
└── docs/
    ├── guide-groupe.md  À lire en premier (5 min) : l'essentiel, scoring V1 / V2
    └── concept.md       Version détaillée : ECSF, NICE, et fonctionnement complet du scoring
candidats.txt        15 vrais titulaires GIAC hors démo, avec les résultats attendus
```

---

## Lancer le projet

Aucune installation : il faut seulement Python 3 (pour servir les fichiers) et un navigateur.

**Notre version (V2)** → http://localhost:8777
```bash
cd CyberProfilV2 && python3 server.py
```
`server.py` (bibliothèque standard Python, rien à installer) sert le site et relaie les pages de giac.org. C'est nécessaire pour la recherche de candidats en ligne, car giac.org interdit au navigateur de lire ses pages directement (pas d'en-tête CORS). Avec `python3 -m http.server`, tout marche sauf cette recherche, qui passe alors par des proxies publics non garantis.

**Version du prof (V1)** → http://localhost:8778
```bash
cd CyberProfilV1 && python3 -m http.server 8778
```

Les deux peuvent tourner en même temps. `Ctrl+C` arrête un serveur.
La version du prof affiche « Could not load profile » au démarrage : c'est un bug d'origine (voir plus bas), pas un problème d'installation.

### Deploy on Render

Version en ligne : https://cybermatch-me5z.onrender.com/

L'appli est un **Web Service** Python (pas un Static Site : le relais vers giac.org a besoin d'un serveur). Pas de framework : `server.py` suffit. Le fichier `render.yaml` à la racine décrit le service.

1. Sur https://dashboard.render.com : **New → Blueprint**, choisir ce dépôt. Render lit `render.yaml` (service `cybermatch`, runtime Python, `rootDir: CyberProfilV2`, pas de build, `python3 server.py`, plan free, health check `/health`).
2. Valider : le premier déploiement prend 1 à 2 minutes, puis l'URL `https://cybermatch-xxxx.onrender.com` s'affiche.
3. Chaque push sur `main` redéploie automatiquement.

Sans Blueprint : **New → Web Service**, même dépôt, *Root Directory* `CyberProfilV2`, *Build Command* vide, *Start Command* `python3 server.py`, *Health Check Path* `/health`.

À savoir :
- **Offre gratuite : le service s'endort après 15 minutes sans visite** et met environ une minute à se réveiller. **Ouvrir le site quelques minutes avant la démo.**
- Le serveur lit le port dans la variable `PORT` fournie par Render (8777 en local) et n'écrit rien sur le disque. Les candidats et offres créés dans l'appli vivent dans la mémoire du navigateur : ils disparaissent au rechargement de la page, en local comme sur Render.
- Si giac.org refuse les requêtes venant de Render, la recherche en ligne affiche un message clair ; les candidats de démo et « + New candidate » continuent de fonctionner.
- Test local du mode Render : `PORT=10000 python3 server.py`.

**Tests du moteur** (Node.js requis) :
```bash
cd CyberProfilV2
node test_v2.js       # 18 vérifications, doit finir par "All V2 checks passed"
node test_engine.js   # test d'origine du prof
```

---

## Utiliser l'application

La barre latérale suit le parcours **1 Candidate → 2 Job offer → 3 Match → 4 Ranking**. En haut de chaque page, une barre montre toujours le candidat actif, l'offre active et leur score.

| Page | Ce qu'on y fait |
|---|---|
| **1. Candidate** | Le profil seul, sans l'offre. Charger un candidat (numéro GIAC ou un des 6 profils de démo) ou en **créer un** (nom ou numéro GIAC → bouton *New candidate*), activer/désactiver ses certifications, cocher ses diplômes, conditions (bloc replié). Rôles ECSF et NICE en barres, et jusqu'à **100 compétences LinkedIn** prouvées par ses documents, à copier-coller. |
| **2. Job offer** | Choisir une offre (12 exemples) ou en créer une avec **+ New offer** : titre, type de contrat, rôle ECSF. Les exigences sont pré-remplies avec les phrases officielles du rôle. Ensuite : 1. le poste, 2. les exigences (min / desired / importance ; Max et Time % sur demande), 3. les conditions, et les détails informatifs repliés. Le score se met à jour en direct. |
| **3. Match** | Verdict, décomposition du score, détail de chaque exigence avec sa preuve, conditions bloquantes, plan de formation (quelle certification GIAC ferait le plus monter le score). |
| **4. Ranking** | Tous les candidats contre toutes les offres. Cliquer une case ouvre ce couple dans Match. |

**Démo rapide (2 minutes) :** Ranking → cliquer **Alice Chen × Senior Cyber Incident Responder** → lire le verdict (59 %) → ouvrir une exigence → regarder les conditions → bouton **Simulate** du plan de formation (59 → 83 %) → page Job offer, monter un « Min » : le score baisse en direct.

---

## Ce qui change entre la version du prof (V1) et la nôtre (V2)

### Bugs de la V1 corrigés
| Problème dans la V1 | Conséquence |
|---|---|
| Le code lisait `SAMPLE_PRACTITIONERS` alors que les données s'appellent `PRACTITIONERS_DATA`. | Aucun profil ne se chargeait : page vide au démarrage. |
| Le match cherchait chaque exigence par ses 20 premiers caractères et, faute de résultat, prenait sans prévenir le 1er item du rôle. | Scores de match faux : sur l'offre « Incident Responder », le profil Cloud battait le spécialiste DFIR. |
| L'éditeur d'offres n'enregistrait aucune modification. | Changer un seuil, une importance ou un rôle n'avait aucun effet. |
| 4 identifiants de rôles ECSF sur 12 différaient selon les fichiers (dont la coquille officielle ENISA `@incident-reponder`). | Synchronisation ECSF ↔ NICE et rôle cible cassés pour ces 4 rôles. |
| Le thésaurus de synonymes cyber était chargé mais jamais utilisé. | Synonymes du métier ignorés. |
| L'export JSON du profil contenait des valeurs codées en dur (score 1200, « 3 ans d'expérience » pour tous). | Export non fiable. |

### Nouveau scoring
En V1, deux mots courants suffisaient à valider un énoncé du référentiel : tous les candidats obtenaient 87 à 91 %, quel que soit leur métier.
En V2 (modèle « evidence »), un énoncé est noté **largeur × profondeur** :
- **largeur** : part des mots de l'énoncé retrouvés, les mots rares pesant plus que les mots courants (IDF) ;
- **profondeur** : nombre de certifications **différentes** qui confirment l'énoncé.

| Exemple | V1 | V2 |
|---|---|---|
| Rôle n°1 de Marcus Vance (spécialiste DFIR) | Auditor | Incident Responder |
| Rôle n°1 d'Alice Chen (pentester) | Auditor | Penetration Tester |
| Meilleur candidat pour l'offre « Incident Responder » | Profil Cloud (41 %) | Marcus, DFIR (92 %) |

Le détail du calcul est dans `docs/concept.md`, section 6. Les anciens modèles restent disponibles dans *Scoring parameters*.

### Nouvelles fonctions
- **Classement** de tous les candidats contre toutes les offres (page Ranking).
- **Conditions éliminatoires** (permis, habilitation, expérience, langues), vérifiées à part du score.
- **Plan de formation** : le moteur teste chaque certification GIAC et propose celle qui comble le mieux les écarts, avec un bouton pour la simuler.
- **Décomposition visuelle du score** et preuve détaillée de chaque exigence.
- **Recherche de candidats réels** par nom ou numéro GIAC (via `server.py`), ou création d'un candidat vide à compléter à la main. Les candidats ajoutés apparaissent dans le classement et peuvent être retirés (×). Une liste de vrais profils GIAC pour tester est dans `candidats.txt`.
- **Éditeur d'offres complet** : ajout et suppression d'exigences, contrôle du total de temps.
- **Nouvelle disposition** : navigation en parcours, barre candidat / offre toujours visible.
- **Page Candidate centrée sur le profil** (retour du prof) : rôles ECSF et NICE en barres, plus aucune information d'offre.
- **Compétences LinkedIn** : jusqu'à 100 par candidat (la limite LinkedIn), prouvées par ses certifications et diplômes, du plus spécifique au plus générique, bouton *Copy for LinkedIn* (`data/skills.json`, construit par `tools/build_skills.js`).
- **Rapport PDF** A4 (profil ou match) à la place de l'impression de l'écran ; l'export HTML est retiré. L'export JSON contient les compétences ; un JSON importé rejoint les listes et le classement.
- **Offres** : écran simplifié, création d'offre en 3 choix, 8 offres d'exemple en plus des 4 du prof (`data/extra_quests.js` : exigences = phrases officielles ECSF du rôle ; employeurs et conditions fictifs).
- **Vitesse** : le résultat « phrase × certification » est mémorisé. Premier chargement du gros profil environ 2 fois plus rapide, et les recalculs suivants (cocher un diplôme, changer de candidat, plan de formation, classement) passent de plusieurs secondes à moins d'une demi-seconde. Indicateur de calcul et animations de chargement. Le calcul se fait en deux temps : ECSF d'abord (affiché vite), NICE ensuite en arrière-plan. Modifier les preuves ou les paramètres ne recalcule plus à chaque clic : un bouton **Calculate** apparaît en haut à droite (case *Auto-recalculate* pour revenir au recalcul automatique). Changer de candidat calcule toujours immédiatement.

---

## Limites connues
- L'ECSF n'a ni rôle « cloud » ni rôle « IA » : ces profils ne sont pas mieux reconnus qu'en V1.
- Le plan de formation optimise une correspondance de vocabulaire, pas une carrière : ses suggestions sont à relire.
- Les conditions (permis, habilitation, langues) des candidats de démo sont fictives : GIAC ne les publie pas.
- Le profil de référence (#163934, 31 certifications) sature autour de 100 % : utiliser Alice ou Marcus pour une démo.
- Les scores peuvent dépasser 100 % (exigence du cahier des charges) : au-delà, une compétence est confirmée par beaucoup de certifications.

---

## Pour modifier le projet
- **Le calcul** : `CyberProfilV2/js/engine.js`. Relancer `node test_v2.js` après chaque changement.
- **L'interface** : `CyberProfilV2/js/app.js` (le bloc « V2 MODULE » contient Match, Ranking, conditions et éditeur) et `index.html`.
- **Les données** (`data/`) n'ont pas été modifiées par rapport à la version du prof. Chaque fichier existe en `.json` et en `.js` : l'application lit les `.js` (variables `window.*`), les tests lisent les `.json`. Les deux doivent rester identiques.
- Le cahier des charges du prof est dans `CyberProfilV2/instructions.md`.
