# CyberMatch : l'essentiel pour le groupe

Lecture : 5 minutes. Pour aller plus loin, voir `concept.md`.

---

## 1. Le projet en 4 points

- **Problème** : trier des CV en cybersécurité avec une IA donne des résultats non reproductibles et impossibles à justifier.
- **Idée** : décrire candidats et offres avec les mêmes **référentiels officiels** (ECSF et NICE), puis comparer.
- **Preuves** : le profil d'un candidat vient de ses **certifications GIAC** et de ses **diplômes**, pas de ce qu'il écrit sur lui.
- **Déterministe** : aucune IA dans le calcul. Même entrée = même résultat, et chaque score renvoie à une preuve.

---

## 2. Les mots à connaître

| Terme | En une ligne |
|---|---|
| **ECSF** | Référentiel européen (ENISA) : **12 rôles** (CISO, Pentester, Incident Responder…). |
| **NICE** | Référentiel américain (NIST) : **42 rôles**, construits avec des tâches (T), connaissances (K) et compétences (S). |
| **GIAC** | Organisme de certifications cyber. Chaque titulaire a un numéro et une page publique. |
| **Phrase** | Un énoncé d'un référentiel, ex. *« Perform penetration testing »*. C'est l'unité de calcul. |
| **Preuve** | Une certification ou un diplôme du candidat. |
| **Offre** | Une liste de phrases du référentiel, avec le niveau attendu pour chacune. |
| **Condition** | Exigence hors cyber : permis, habilitation, expérience, langues. Réussie ou échouée. |

---

## 3. Lancer l'appli

```bash
cd CyberProfilV2 && python3 server.py
```
Puis ouvrir http://localhost:8777.

Tests du moteur : `node test_v2.js` (18 vérifications).

---

## 4. Les 4 onglets

| Onglet | À quoi il sert |
|---|---|
| **1. Candidate** | Charger ou créer un candidat, gérer ses certifications, diplômes et conditions. Voir ses scores par rôle. |
| **2. Job offer** | Choisir ou créer une offre : rôle visé, exigences (min / desired / importance), conditions. |
| **3. Match** | Comparer le candidat à l'offre : score, exigence par exigence, conditions, plan de formation. |
| **4. Ranking** | Tous les candidats contre toutes les offres, dans un tableau. |

Barre du haut : le candidat, l'offre et leur score, toujours visibles.
Bouton **Calculate** : apparaît quand on modifie les preuves ou les paramètres.

---

## 5. Le scoring

### V1 (version du prof)
- Une phrase est **validée** dès qu'on trouve 1 ou 2 de ses mots, **n'importe où** dans les certifications.
- Score d'un rôle = **% de phrases validées**.
- Problème : des mots courants (« develop », « security ») sont partout, donc **tout le monde a environ 90 %**.

### V2 (notre version)
Chaque phrase reçoit un score :

> **score = largeur × profondeur**

- **Largeur** : quelle part de la phrase est couverte par les preuves. Les **mots rares** comptent plus que les mots courants.
- **Profondeur** : combien de **certifications différentes** confirment la phrase. Une certification ne compte que si elle contient **au moins 2 mots** de la phrase.

| Certifications qui confirment | 0 | 1 | 2 | 3 | 4 | 5 | 6+ |
|---|---|---|---|---|---|---|---|
| Multiplicateur | 0 | 0,5 | 0,65 | 0,8 | 0,95 | 1,1 | 1,25 |

Exemple : largeur 100 % et 3 certifications, donc 100 × 0,8 = **80 %**.
Au-dessus de 100 % = compétence confirmée par beaucoup de certifications (maximum 125 %).

### Résultat V1 → V2

| | V1 | V2 |
|---|---|---|
| Rôle n°1 de Marcus (spécialiste DFIR) | Auditor | **Incident Responder** |
| Rôle n°1 d'Alice (pentester) | Auditor | **Penetration Tester** |
| Gagnant de l'offre « Incident Responder » | profil Cloud | **Marcus (DFIR)** |

---

## 6. Le score de match

Pour chaque exigence de l'offre, on compare le score du candidat aux seuils fixés par l'employeur :

| Score du candidat | Statut | Points gagnés (sur l'importance) |
|---|---|---|
| ≥ desired | Desired met | 100 % |
| entre min et desired | Minimum met | 60 à 100 % |
| < min | Gap | 30 % au maximum |

**Score de match = points gagnés ÷ points possibles.**

Les **conditions** sont vérifiées à part et ne changent pas le pourcentage. Si l'une échoue, le verdict l'indique (« blocking condition »).

---

## 7. Ce qu'on a ajouté par rapport au prof

- **Corrections de bugs**
  - le profil ne se chargeait pas ;
  - le match notait parfois la mauvaise phrase ;
  - l'éditeur d'offres n'enregistrait rien ;
  - la recherche GIAC était cassée.
- **Nouveau scoring** (section 5).
- **Nouvelles fonctions**
  - classement candidats × offres ;
  - conditions éliminatoires ;
  - plan de formation (quelle certification passer pour combler les écarts) ;
  - création de candidats et d'offres.
- **Interface** : parcours en 4 étapes, barre candidat / offre, écran d'offre simplifié, calcul plus rapide.

---

## 8. Limites à connaître

- L'ECSF n'a ni rôle « cloud » ni rôle « IA » : ces profils sont mal reconnus.
- Le plan de formation se base sur les mots, pas sur une carrière : ses suggestions sont à relire.
- Les conditions des candidats de démo et les employeurs des offres ajoutées sont **fictifs**.
- Le profil de référence (31 certifications) est à environ 100 % partout : mieux vaut Alice ou Marcus pour une démo.
