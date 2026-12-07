# CyberMatch

Outil web (HTML/CSS/JS, sans serveur ni base de données) qui **met en relation candidats et offres d'emploi en cybersécurité** à partir des référentiels **ENISA ECSF** et **NIST NICE**.

Le profil d'un candidat est déduit de **preuves vérifiables** (certifications GIAC, diplômes). Le scoring est **déterministe** : même entrée = même résultat, chaque score renvoie à une preuve précise. Aucune IA.

**Démo :** [https://cybermatch-me5z.onrender.com/](https://cybermatch-me5z.onrender.com/) — hébergement gratuit, le premier chargement peut prendre environ une minute.

Le dépôt contient la version du professeur (V1) et notre version améliorée (V2).

---

## Structure du projet

```text
├── CyberProfilV1/              Version du professeur (non modifiée)
├── CyberProfilV2/              Notre version (celle présentée)
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── engine.js           Moteur de scoring (testable avec Node.js)
│   │   └── app.js              Interface
│   ├── data/                   Référentiels ECSF/NICE, catalogue GIAC,
│   │                           diplômes et profils de démonstration
│   ├── test_v2.js              Tests du moteur V2
│   └── test_engine.js          Test d'origine
├── docs/
│   ├── guide-groupe.md         Guide du groupe (à lire en premier, 5 min)
│   └── concept.md              Détail complet du scoring
└── candidats.txt               15 titulaires GIAC avec résultats attendus
```

---

## Lancer le projet

Prérequis : **Python 3** et un navigateur web.

### V2 — version améliorée

Depuis la racine du dépôt :

```bash
cd CyberProfilV2
python3 server.py
```

Ouvrir ensuite [http://localhost:8777](http://localhost:8777).

`server.py` sert le site et relaie les pages de `giac.org`. Ce relais est nécessaire pour la recherche en ligne, car `giac.org` bloque la lecture directe depuis le navigateur.

Avec `python3 -m http.server`, le reste de l'application fonctionne, mais pas cette recherche en ligne.

### V1 — version originale

Dans un autre terminal, depuis la racine du dépôt :

```bash
cd CyberProfilV1
python3 -m http.server 8778
```

Ouvrir ensuite [http://localhost:8778](http://localhost:8778).

Les deux versions peuvent fonctionner en même temps. Pour arrêter un serveur, utiliser `Ctrl+C`.

> **Remarque :** la V1 affiche « Could not load profile » au démarrage. Il s'agit d'un bug d'origine, pas d'un problème d'installation.

### Lancer les tests du moteur

Prérequis : Node.js.

```bash
cd CyberProfilV2
node test_v2.js       # 18 vérifications
node test_engine.js   # test d'origine du professeur
```

---

## Déploiement sur Render

- L'offre gratuite met le service en veille après 15 minutes d'inactivité. Le réveil peut prendre environ une minute. Pour une démonstration, ouvrir le site quelques minutes à l'avance.
- Le port est fourni par la variable d'environnement `PORT`.
- Rien n'est écrit sur le disque. Les candidats et les offres créés sont conservés dans la mémoire du navigateur et disparaissent au rechargement.
- Si `giac.org` refuse les requêtes provenant de Render, la recherche en ligne affiche un message explicite. Les profils de démonstration et la création de candidats restent utilisables.
- Pour tester localement le fonctionnement avec une variable `PORT` :

```bash
cd CyberProfilV2
PORT=10000 python3 server.py
```

---

## Utiliser l'application

La barre latérale suit le parcours :

**1. Candidate → 2. Job offer → 3. Match → 4. Ranking**

En haut de l'interface, une barre rappelle toujours le candidat actif, l'offre active et leur score.

| Page | Fonctionnement |
|---|---|
| **1. Candidate** | Consulter un profil, charger un candidat (numéro GIAC ou profil de démonstration) ou en créer un. Activer ses certifications, cocher ses diplômes et renseigner ses conditions. Les rôles ECSF/NICE sont affichés sous forme de barres. Jusqu'à 100 compétences LinkedIn prouvées peuvent être générées et copiées. |
| **2. Job offer** | Choisir une offre d'exemple ou en créer une : titre, contrat et rôle ECSF. Les exigences sont préremplies avec les phrases officielles du rôle. Pour chaque exigence, régler le niveau (min./desired) et l'importance. Le score est mis à jour en direct. |
| **3. Match** | Consulter le verdict et la décomposition du score. Chaque exigence affiche le détail de son évaluation et les preuves associées. Les conditions bloquantes sont affichées séparément. Un plan de formation indique quelle certification GIAC pourrait le plus augmenter le score. |
| **4. Ranking** | Comparer tous les candidats à toutes les offres. Cliquer sur une cellule ouvre le couple candidat/offre correspondant dans la page Match. |

### Démonstration rapide (environ 2 minutes)

1. Ouvrir **Ranking**.
2. Sélectionner **Alice Chen × Senior Cyber Incident Responder**.
3. Observer le verdict (59 %).
4. Ouvrir une exigence pour consulter les preuves et les conditions.
5. Utiliser **Simulate** dans le plan de formation pour observer la progression simulée du score (59 → 83 %).
6. Ouvrir **Job offer** et augmenter le niveau d'une exigence (« Min ») : le score diminue en direct.

---

## V1 → V2 : changements apportés

### Bugs corrigés

| Problème dans la V1 | Conséquence |
|---|---|
| Mauvais nom de variable (`SAMPLE_PRACTITIONERS` au lieu de `PRACTITIONERS_DATA`) | Aucun profil ne se chargeait. |
| Exigences recherchées à partir de leurs 20 premiers caractères, avec sélection du premier élément du rôle en cas d'échec | Scores incorrects : le profil Cloud pouvait dépasser le spécialiste DFIR pour le rôle « Incident Responder ». |
| L'éditeur d'offres n'enregistrait pas les modifications | Modifier un seuil ou un rôle n'avait aucun effet. |
| Quatre identifiants de rôles ECSF incohérents entre les fichiers | Synchronisation ECSF ↔ NICE cassée. |
| Thésaurus de synonymes chargé, mais inutilisé | Les synonymes du métier étaient ignorés. |
| Export JSON avec des valeurs codées en dur | Export non fiable. |

### Nouveau système de scoring

En V1, deux mots courants pouvaient suffire à valider un énoncé. Les candidats obtenaient alors tous des scores très proches (87–91 %).

En V2, le modèle **« evidence »** évalue un énoncé selon deux dimensions :

- **Largeur :** part des mots de l'énoncé retrouvés dans les preuves, avec un poids plus important accordé aux mots rares (IDF).
- **Profondeur :** nombre de certifications différentes qui confirment les éléments de l'énoncé.

Exemples de résultats :

| Exemple | V1 | V2 |
|---|---|---|
| Rôle n°1 de Marcus Vance (DFIR) | Auditor | Incident Responder |
| Rôle n°1 d'Alice Chen (pentester) | Auditor | Penetration Tester |
| Meilleur candidat pour « Incident Responder » | Profil Cloud (41 %) | Marcus, DFIR (92 %) |

Le détail est disponible dans `docs/concept.md`, section 6. Les anciens modèles restent disponibles dans **Scoring parameters**.

