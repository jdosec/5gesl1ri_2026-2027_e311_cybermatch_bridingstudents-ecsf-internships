# Concepts : tout ce qu'il faut comprendre pour utiliser CyberMatch

Document d'étude. Il se lit dans l'ordre : le **but**, les **référentiels** (ECSF, NICE), les **preuves** (GIAC, diplômes), les **formats** (profil, offre), le **moteur** (comment un score est calculé), puis l'**utilisation** page par page. Un glossaire et des questions d'auto-évaluation terminent le document.

Pour la liste des changements entre la version du prof (V1) et la nôtre (V2), voir le `README.md` à la racine du dépôt.

---

## 1. Le but du projet

### Le problème
Le recrutement en cybersécurité repose sur des CV en texte libre. De plus en plus souvent, le candidat fait rédiger son CV par une IA, et le recruteur le fait trier par une autre IA. Trois défauts :
- **Non reproductible** : le même CV soumis deux fois peut recevoir deux évaluations différentes.
- **Non explicable** : impossible de dire *pourquoi* un candidat a été retenu ou écarté.
- **GIGO** (*Garbage In, Garbage Out*) : un CV gonflé, analysé par un modèle qui peut halluciner, donne un résultat sans valeur.

### La réponse de CyberMatch
1. **Un langage commun.** Candidats et offres sont décrits dans les mêmes **référentiels officiels de compétences** : ENISA ECSF (Europe) et NIST NICE (États-Unis). On ne compare plus deux textes libres, on compare deux descriptions dans le même vocabulaire.
2. **Des preuves, pas des déclarations.** Le profil d'un candidat est déduit de ce qui est **vérifiable** : ses certifications GIAC (publiques sur giac.org) et ses diplômes (programmes publics des écoles).
3. **Un calcul déterministe.** Aucune IA dans l'évaluation. Même entrée, même sortie, toujours. Chaque point de score renvoie à un mot trouvé dans un document précis.

### Les modules
| Module | Rôle | Page de l'application |
|---|---|---|
| **CyberProfile** | Construit le profil d'une personne dans ECSF et NICE à partir de ses preuves. | 1. Candidate |
| **CyberQuests** | Éditeur d'offres (emploi, stage, mission, mémoire) exprimées dans les référentiels. | 2. Job offer |
| **CyberMatch** | Compare un candidat à une offre : écarts, conditions, plan de formation. | 3. Match |
| **Classement** (V2) | Compare tous les candidats à toutes les offres. | 4. Ranking |

> À retenir : l'outil **aide** à décider, il ne décide pas. Sa valeur, c'est que chaque chiffre peut être justifié.

---

## 2. ENISA ECSF : le référentiel européen

**ECSF** = *European Cybersecurity Skills Framework*, publié par l'**ENISA** (l'agence de l'Union européenne pour la cybersécurité). Version utilisée : v1 (fichier `data/ecsf_prepared.js`).

### Les 12 rôles
| Rôle | En une phrase |
|---|---|
| Chief Information Security Officer (CISO) | Dirige la stratégie et la gouvernance de la sécurité. |
| Cyber Incident Responder | Détecte, analyse et contient les incidents. |
| Cyber Legal, Policy & Compliance Officer | Conformité juridique et réglementaire (RGPD, NIS2…). |
| Cyber Threat Intelligence Specialist | Collecte et analyse le renseignement sur les menaces. |
| Cybersecurity Architect | Conçoit l'architecture de sécurité des systèmes. |
| Cybersecurity Auditor | Vérifie la conformité et l'efficacité des contrôles. |
| Cybersecurity Educator | Forme et sensibilise. |
| Cybersecurity Implementer | Déploie et configure les solutions de sécurité. |
| Cybersecurity Researcher | Recherche et innovation. |
| Cybersecurity Risk Manager | Identifie, évalue et traite les risques. |
| Digital Forensics Investigator | Collecte et analyse les preuves numériques. |
| Penetration Tester | Attaque de façon autorisée pour trouver les failles. |

### La structure d'un rôle
Chaque rôle est décrit par **8 composantes**. Exemple réel avec *Penetration Tester* :

| Composante | Contenu | Exemple |
|---|---|---|
| **Alternative titles** | Autres intitulés du poste | Ethical Hacker, Red Teamer, Vulnerability Analyst |
| **Summary statement** | Une phrase de résumé | « Assess the effectiveness of security controls… » |
| **Mission** | La raison d'être du rôle | « Plans, designs, implements and executes penetration testing activities… » |
| **Deliverables** | Ce que le rôle produit | Penetration Testing Report, Vulnerability Assessment Results Report |
| **Main tasks** | Ce qu'il fait | « Deploy penetration testing tools and test programs » |
| **Key skills** | Ce qu'il sait faire | « Conduct ethical hacking » |
| **Key knowledge** | Ce qu'il sait | « Computer networks security » |
| **e-Competences** | Lien vers le référentiel e-CF, avec un niveau | B.3 Testing (niveau 4), E.3 Risk Management (niveau 3) |

> **e-CF** = *European e-Competence Framework* (norme EN 16234-1). C'est un référentiel plus général des compétences numériques : 41 compétences notées par lettre et numéro, avec des niveaux de 1 à 5. L'ECSF s'appuie dessus.

Dans l'application, chacune de ces composantes est un ensemble d'**énoncés** (des phrases). Le moteur note chaque énoncé, puis agrège : énoncé → composante → rôle → global.

---

## 3. NIST NICE : le référentiel américain

**NICE** = *National Initiative for Cybersecurity Education*, publié par le **NIST** (agence de normalisation américaine). Référence : SP 800-181, données v2.2.0 (fichier `data/nice_prepared.js`).

NICE est **plus fin et plus volumineux** que l'ECSF. Il est construit à partir de briques élémentaires, les **TKS** :

| Brique | Définition officielle (simplifiée) | Nombre | Exemple |
|---|---|---|---|
| **Task** (T) | Une activité de travail | 962 | T0246 « Perform real-time incident handling procedures » |
| **Knowledge** (K) | Un ensemble de concepts mémorisés | 693 | K0675 « Knowledge of risk management processes » |
| **Skill** (S) | La capacité à réaliser une action observable | 556 | S0077 « Skill in securing network communications » |

Ces briques sont regroupées de deux manières :

1. **42 Work Roles**, répartis en **5 catégories** :
   | Code | Catégorie | Rôles |
   |---|---|---|
   | OG | Oversight and Governance | 17 |
   | DD | Design and Development | 9 |
   | PD | Protection and Defense | 7 |
   | IO | Implementation and Operation | 7 |
   | IN | Investigation | 2 |

   Exemple : **PD-WRL-003 Incident Response** = 29 tâches, 54 connaissances, 23 compétences.
2. **11 Competency Areas** (domaines de compétence, transverses aux rôles) : OT Security, Supply Chain Security, OS Security, Cyber Resiliency, DevSecOps, Communications Security, Cryptography, Asset Management, Cloud Security, Access Controls, AI Security.

### ECSF et NICE : différences
| | ECSF | NICE |
|---|---|---|
| Origine | Union européenne (ENISA) | États-Unis (NIST) |
| Nombre de rôles | 12 | 42 |
| Granularité | Énoncés rédigés par rôle | Briques TKS identifiées par un code, partagées entre rôles |
| Usage typique | Profils de poste européens | Recrutement public et militaire US, formations |

### La passerelle ECSF ↔ NICE
Le fichier `data/framework_mapping.js` associe chaque rôle ECSF à un ou plusieurs rôles NICE, et inversement. Exemple : **Penetration Tester** (ECSF) ↔ PD-WRL-007, DD-WRL-005, DD-WRL-007 (NICE).
C'est ce qui permet, dans l'éditeur d'offres, de choisir un rôle dans un référentiel et de **pré-remplir l'autre** automatiquement.

---

## 4. Les preuves : certifications GIAC et diplômes

### GIAC
**GIAC** (*Global Information Assurance Certification*) délivre des certifications techniques en cybersécurité, souvent liées aux formations SANS. Chaque titulaire a un **numéro d'analyste** et une **page publique** listant ses certifications.

Pour chaque certification, le catalogue (`data/giac_certifications.js`, 63 certifications) contient :
- un **code** (ex. GCIH = GIAC Certified Incident Handler) ;
- une **introduction** et des **domaines** ;
- des **objectifs d'examen** (*objectives*). Exemple pour GCIH, l'objectif « Attacking Passwords » : « The candidate will demonstrate a detailed understanding of how to conduct password attacks. »

> **Ces textes sont la matière première du calcul.** Le moteur ne lit pas le titre d'une certification pour deviner ce qu'elle vaut : il lit ce que l'examen évalue réellement.

### Les diplômes
Quatre diplômes peuvent être cochés (`data/academic_degrees.js`). Pour chacun : un résumé, une liste de cours et des mots-clés tirés du programme officiel.
- Master en cybersécurité (ULB, UCLouvain, UNamur, HE2B ESI, HELB, ERM), 120 ECTS ;
- Bachelier en développement d'applications (HE2B ESI) ;
- Bachelier en informatique, orientation réseaux et télécoms (HE2B ESI) ;
- Bachelier en informatique industrielle / OT (HE2B ESI).

Un diplôme est traité **exactement comme une certification** : c'est un document de plus dans le corpus de preuves du candidat.

### Le corpus
L'ensemble des textes de preuves d'un candidat (certifications actives + diplômes cochés) s'appelle le **corpus**. Tout le calcul se fait entre ce corpus et les énoncés des référentiels.

---

## 5. Les formats de données

### Le profil (`profile-template.json`)
Il décrit une personne dans **les deux référentiels à la fois** : plus besoin de convertir de l'un à l'autre. Il contient :
- l'identité (nom, numéro GIAC) ;
- les **claims** (affirmations). Chaque claim a un score et un **support**, composé de :
  - une **référence** : la certification ou le diplôme, avec son URL ;
  - un **warrant** (justification) : les mots-clés qui ont contribué au score, les années d'expérience ;
  - une description, et un type (certification ou expérience professionnelle) ;
- les diplômes ;
- les **conditions d'embauche** (V2) : permis, habilitation, expérience, langues ;
- une description libre (le **seul** champ libre).

> Le vocabulaire *claim / support / warrant* vient du **modèle d'argumentation de Toulmin** : une affirmation (claim) est appuyée par des données (support), et une justification (warrant) explique pourquoi ces données soutiennent l'affirmation.

### L'offre (`jobs-template.json`)
Elle décrit un poste qui recherche un profil. Elle contient :
- **Les exigences dans les référentiels.** Chaque exigence est un énoncé ECSF ou NICE, avec :
  | Champ | Sens |
  |---|---|
  | **min** | Niveau minimum acceptable (0 à 100) |
  | **desired** | Niveau souhaité |
  | **max** | Niveau au-delà duquel il n'y a plus de bénéfice |
  | **time_pct** | Part du temps de travail consacrée à cette activité (le total devrait faire 100 %) |
  | **importance** | Poids de l'exigence pour l'organisation (1 à 5 étoiles) |

  > Le temps et l'importance sont deux notions différentes : un poste peut passer beaucoup de temps en réunion, alors que ce qui compte vraiment, c'est la qualité des tests d'intrusion.
- **Les conditions** : type de contrat, séniorité, dates, lieu et télétravail, salaire (min, max, devise, fréquence), équipement fourni ou requis, et les **exigences hors cyber** (permis, habilitation de sécurité, langues, années d'expérience).
- Une description libre (le seul champ libre).

---

## 6. Le scoring : comment un score est calculé (le moteur)

Le moteur est dans `js/engine.js`. Il ne contient aucune IA, uniquement des règles de traitement de texte et de l'arithmétique.

### Étape 1 : préparer le texte
Chaque texte (énoncé du référentiel ou document de preuve) est découpé en mots, puis nettoyé :
| Traitement | Ce qu'il fait | Exemple |
|---|---|---|
| **Mise en minuscules, ponctuation retirée** | Uniformise | « Analyse, » → « analyse » |
| **Mots vides** (*stopwords*) | Retire les mots sans contenu | the, and, of, with… |
| **Normalisation orthographique** | Unifie les variantes | analyse → analyze, organisation → organization |
| **Mots ignorés** (paramétrable) | Retire des mots trop communs dans le domaine | « cybersecurity » par défaut |
| **Racinisation** (*stemming*, algorithme de Porter) | Ramène un mot à sa racine | testing, tests, tested → test |
| **Bigrammes / trigrammes** | Garde les suites de 2 et 3 mots | « penetration testing », « incident response plan » |

### Étape 2 : trouver un mot de l'énoncé dans un document
Pour chaque mot de l'énoncé, le moteur cherche dans chaque document, dans cet ordre :
1. **mot exact** ;
2. **même racine** (stemming) ;
3. **à une faute près** (*fuzzy matching*, distance de **Levenshtein** ≤ 1, pour les mots d'au moins 5 lettres) : « analyse » trouve « analyze » ;
4. **synonyme** issu du thésaurus cyber (`data/cyber_thesaurus.js`) : « pentest » trouve « penetration testing ». Un synonyme rapporte un peu moins (0,85) qu'un mot exact.

Il cherche aussi les **expressions entières** (bigrammes et trigrammes). Une expression trouvée est une preuve beaucoup plus forte qu'un mot isolé.

### Étape 3 : noter un énoncé (modèle « evidence », par défaut en V2)
Deux mesures :

**Largeur** = part des mots *spécifiques* de l'énoncé retrouvés dans le corpus, chaque mot étant pondéré par sa **rareté**.
- La rareté est mesurée par l'**IDF** (*Inverse Document Frequency*) sur les 63 certifications GIAC : `IDF(mot) = log(1 + nombre de certifications ÷ (nombre de certifications contenant le mot + 1))`.
- Un mot présent partout (« management ») a un IDF faible et pèse peu. Un mot rare (« forensics ») a un IDF fort et pèse beaucoup.
- Les mots génériques du domaine (data, system, process…) sont exclus de la largeur.

**Profondeur** = nombre de documents **indépendants** qui corroborent l'énoncé. Un document « corrobore » s'il contient une expression de l'énoncé, ou au moins deux mots distincts de l'énoncé. Un seul mot ne suffit pas : ce n'est pas une preuve.
| Documents qui corroborent | 0 | 1 | 2 | 3 | 4 | 5 | 6 et plus |
|---|---|---|---|---|---|---|---|
| Facteur de profondeur | 0 | 0,5 | 0,65 | 0,8 | 0,95 | 1,1 | 1,25 |

**Score de l'énoncé = largeur × profondeur** (avec un bonus de +15 points de largeur si une expression entière est trouvée). Un énoncé est considéré comme **maîtrisé à partir de 50 %**.

> **Pourquoi on peut dépasser 100 %.** La largeur est plafonnée à 100 %, mais la profondeur monte jusqu'à 1,25. Une compétence confirmée par 6 certifications vaut donc 125 %. Le cahier des charges demandait explicitement de pouvoir dépasser 100 %. Au-delà de 100, le score mesure la **redondance des preuves**.

Exemple réel, profil d'Alice (5 certifications offensives) :
| Énoncé | Largeur | Documents | Score |
|---|---|---|---|
| « Perform penetration testing » | 100 % | 3 | 80 % (maîtrisé) |
| « Develop cybersecurity plans » | 100 % | 0 (les mots sont dans des documents différents) | 0 % |
| « Skill in performing packet-level analysis » | 64 % | 0 | 0 % |

### Étape 4 : agréger
- **Composante** (ex. les tâches d'un rôle) = moyenne des scores de ses énoncés.
- **Rôle ECSF** = moyenne pondérée de ses composantes : compétences 25 %, tâches 25 %, connaissances 20 %, livrables 10 %, mission 10 %, résumé 5 %, titres 2,5 %, e-compétences 2,5 %.
- **Rôle NICE** = tâches 35 %, compétences 35 %, connaissances 30 %.
- **Score global ECSF** = moyenne des 12 rôles. **Score global NICE** = moyenne des 42 rôles.
- **Jauge de la page Candidat** = moyenne des deux scores globaux. Exemple : Jérôme, (108 + 94) ÷ 2 = 101 %.

Les **niveaux** affichés : ≥ 100 Mastery, ≥ 75 Expert, ≥ 50 Proficient, ≥ 25 Developing, en dessous Low.

### Étape 5 : le match candidat ↔ offre
Chaque exigence de l'offre est notée **directement** contre le corpus du candidat (étape 3). On obtient le niveau du candidat, puis :
| Niveau du candidat | Statut | Part du poids (importance) gagnée |
|---|---|---|
| ≥ desired | **Desired met** | 100 % |
| entre min et desired | **Minimum met** | de 60 % à 100 %, proportionnellement |
| < min | **Gap** (écart) | 30 % au maximum, proportionnellement à la distance au minimum |

**Score de match = poids gagné ÷ poids total.** Les verdicts : ≥ 85 Strong fit, ≥ 65 Good fit, ≥ 45 Partial fit, en dessous Weak fit.

### Étape 6 : les conditions (à part du score)
Permis, habilitation de sécurité, années d'expérience et langues sont comparés en **réussi / échoué** :
- habilitation : niveaux ordonnés, Aucune < Confidentiel < Secret (NATO/EU) < Top Secret ;
- langues : niveaux du **CECRL** (A1 < A2 < B1 < B2 < C1 < C2).

Une seule condition échouée = **condition bloquante**, signalée dans le verdict (« Good fit (blocking condition) »). Elle n'est **jamais** mélangée au pourcentage : un excellent candidat sans habilitation reste inapte à un poste classifié, et le score ne doit pas le masquer.

### Étape 7 : le plan de formation
Le moteur **rejoue le match** en ajoutant au candidat, une à une, chaque certification GIAC qu'il ne possède pas. Il garde celle qui fait le plus monter le score, puis recommence (3 étapes). En cas d'égalité, il départage par ordre alphabétique du code, pour rester déterministe.
> Limite : le plan optimise une correspondance de **vocabulaire**, pas une carrière. Une suggestion doit être relue par un humain.

### Les autres modèles de score (paramètres)
| Modèle | Principe | Défaut |
|---|---|---|
| **Evidence** (V2, par défaut) | Largeur × profondeur, décrit ci-dessus | Discrimine bien les profils |
| **Search Engine / hit count** (V1) | Compte les occurrences de mots ; un rôle = % d'énoncés « couverts » | Presque tout est couvert, tout le monde a 90 % ou plus |

Seuls ces deux modèles sont proposés dans l'interface. Les modèles *Coverage* et *Weighted TF-IDF* de la V1 existent encore dans le moteur, mais ne sont plus dans le menu : le cahier des charges ne les demande pas, et ils embrouillaient.

**Le panneau *Scoring parameters*** est rangé en 3 groupes :
1. **Modèle de score** : Evidence (V2) ou Search Engine (V1). Une phrase explique le modèle choisi.
2. **Correspondance des mots** (tous modèles) : mots ignorés, synonymes, racinisation, faute d'une lettre.
3. **Réglages du modèle V1 uniquement** : points par correspondance et points par tranche de 10 %. Ils sont grisés avec le modèle V2, où ils n'ont aucun effet. Ils restent présents parce que le cahier des charges les exige.

---

## 6 bis. Les compétences LinkedIn (« Skills »)

Chaque candidat reçoit **jusqu'à 100 compétences LinkedIn** (la limite de LinkedIn par profil), prêtes à copier-coller (*Copy for LinkedIn*). Comparer les candidats reste le rôle d'ECSF et de NICE ; les compétences servent au profil LinkedIn du candidat.

- **Prouvées, pas déclarées** : le candidat a une compétence si une de ses certifications actives ou un de ses diplômes cochés contient un de ses motifs (ex. « Penetration Testing » : *penetration testing*, *pen testing*, *pentest*…). Le nombre affiché est le nombre de ses documents qui la prouvent.
- **Du plus spécifique au plus générique** : le vocabulaire (`data/skills.json`, environ 375 libellés LinkedIn tirés des textes GIAC et des diplômes) est trié par rareté avec la formule IDF du moteur, log(1 + N / (documents + 1)) : même principe que le scoring, un terme rare pèse plus. Les outils et techniques précis (Metasploit, Memory Forensics…) viennent d'abord, les compétences générales (« Cybersecurity », « Information Security ») ferment la liste. On coupe à 100.
- **Moins de 100** si les preuves ne suffisent pas (ex. 5 certifications sans diplôme) : on n'invente rien.
- Le vocabulaire est construit une fois par `tools/build_skills.js` ; le détail est dans `docs/skills.md`. Les libellés suivent l'orthographe LinkedIn d'après notre connaissance de leur liste (LinkedIn ne la publie pas).

---

## 7. Utiliser l'application, page par page

**Lancer :** `python3 server.py` dans `CyberProfilV2/`, puis `http://localhost:8777`. Le petit serveur relaie les pages de giac.org, que le navigateur ne peut pas lire directement (pas d'en-tête CORS), ce qui rend la recherche de candidats possible.

**Barre du haut (toujours visible) :** le candidat actif, l'offre active, et leur score de match. Chaque élément est cliquable et mène à la page correspondante.

### 1. Candidate
- **Charger** un candidat : un des 6 candidats de démo, ou un numéro GIAC / un nom, recherché en ligne dans l'annuaire giac.org. Les certifications trouvées mais absentes du catalogue local (GSE, GX-…) sont importées désactivées. Si la recherche échoue, le candidat actuel est conservé.
- **Créer** un candidat : taper un nom ou un numéro GIAC, puis *New candidate*. L'application cherche la personne sur giac.org ; si elle ne la trouve pas, elle crée un candidat **vide** à ce nom. On lui ajoute ensuite ses certifications (*+ Add GIAC cert*), ses diplômes et ses conditions. Les candidats ajoutés sont listés sous « Your candidates », apparaissent dans le classement et se retirent avec ×. Ils ne sont pas sauvegardés : recharger la page les efface (utiliser Export / Import JSON).
- **Evidence** : activer ou désactiver des certifications, en ajouter depuis le catalogue, cocher des diplômes. Les résultats sont alors marqués « à mettre à jour », et le bouton **Calculate** (en haut à droite) relance le calcul. La case *Auto-recalculate* recalcule à chaque modification. Le score de match de la barre du haut, lui, reste toujours à jour : il ne porte que sur les phrases de l'offre.
- **Temps de calcul** : le profil complet représente environ 2 700 phrases. Les résultats ECSF s'affichent d'abord, puis NICE (les trois quarts du travail) se calcule en arrière-plan (« Computing NICE… »). Les résultats déjà calculés sont mémorisés : revenir sur un candidat est instantané.
- **Hiring conditions** (bloc replié en bas) : permis, habilitation, expérience, langues.
- La page ne montre **que le profil** : aucune information sur l'offre (la barre du haut n'affiche que le candidat sur cette page).
- **ECSF profile** : les 12 rôles triés par score, en barres, avec à droite la preuve qui confirme le plus d'énoncés du rôle. Cliquer un rôle ouvre le détail énoncé par énoncé.
- **NICE profile** : les 42 rôles groupés par leurs 5 catégories, top 10 par défaut (*Show all 42*). Même détail au clic.
- **Skills** : jusqu'à 100 compétences LinkedIn prouvées (voir plus bas), de la plus spécifique à la plus générique, avec le nombre de documents qui les prouvent. Cliquer une compétence montre ces documents et un extrait. *Copy for LinkedIn* copie la liste.

### 2. Job offer
- **Choisir une offre** dans le menu : 12 exemples (les 4 du prof, plus 8 ajoutés en V2), puis « Your offers ».
- **Créer une offre** avec *+ New offer* : un titre, un type de contrat (job, stage, mission, mémoire) et un rôle ECSF. Les exigences sont pré-remplies avec les phrases officielles du rôle : ses 3 premières tâches, 2 compétences, 1 connaissance et 1 livrable. Les niveaux dépendent du contrat : un stage attend min 30 / desired 60, un emploi 50 / 80, une mission 60 / 85. Le rôle NICE se remplit avec la table de correspondance.
- **Bloc 1, le poste** : titre, employeur, contrat, rôle ECSF (le rôle NICE suit).
- **Bloc 2, les exigences** : min, desired et importance pour chaque phrase. *Show Max and Time %* affiche les deux colonnes facultatives. Le bouton × supprime une exigence, le menu du bas en ajoute une.
- **Bloc 3, les conditions** : habilitation, permis, années d'expérience minimum. Vérifiées en réussi / échoué dans Match.
- **More details** (replié) : séniorité, dates, télétravail, salaire, équipement, description. Ces informations ne sont pas notées.
- Chaque modification met à jour le score en haut, immédiatement.

> **D'où viennent les 8 offres ajoutées** (`data/extra_quests.js`) : les exigences sont les phrases officielles du rôle ECSF choisi (référentiel ENISA), et le rôle NICE vient de la table de correspondance du prof. Les titres, employeurs, villes, salaires et conditions sont **fictifs**, écrits pour les tests.

### 3. Match
- **Verdict** et phrase de synthèse.
- **Barre de décomposition** : un segment par exigence ; largeur = importance ; partie colorée = poids gagné (vert = desired atteint, ambre = minimum atteint, rouge = écart).
- **Exigences** : point = niveau du candidat ; traits = min et desired. Cliquer une ligne affiche la preuve : mots trouvés, nombre de documents, extraits des certifications.
- **Conditions**, **plan de formation** (bouton *Simulate* = ajouter la 1ʳᵉ certification proposée), **autres rôles forts** du candidat.

### 4. Ranking
Tableau de tous les candidats contre toutes les offres. Souligné = meilleur candidat pour l'offre. Point rouge = condition bloquante. Cliquer une case ouvre ce couple dans Match.

### Barre latérale : fichiers et réglages
- **Import / Export JSON** (profil ou offre selon la page). Le profil exporté contient ses compétences. Un profil ou une offre importés rejoignent « Your candidates » / « Your offers » et le classement.
- **PDF report** : un rapport A4 construit à partir des données (pas une capture de l'écran). Sur la page Candidate : le profil (preuves, ECSF, NICE top 10, compétences, conditions). Sur les autres pages : le rapport de match (score, exigences triées par importance, conditions, plan de formation). Choisir « Enregistrer au format PDF » dans la fenêtre d'impression.
- **Scoring parameters** : modèle de score, mots ignorés, synonymes / racinisation / fuzzy activables, et **lien partageable** qui embarque les paramètres, le candidat et l'offre.

---

## 8. Glossaire

| Terme | Définition |
|---|---|
| **ENISA** | Agence de l'Union européenne pour la cybersécurité. |
| **ECSF** | European Cybersecurity Skills Framework : 12 rôles européens. |
| **NIST** | National Institute of Standards and Technology (États-Unis). |
| **NICE** | Référentiel américain : 42 rôles, 5 catégories, briques TKS. |
| **TKS** | Tasks, Knowledge, Skills : les briques de NICE. |
| **e-CF** | European e-Competence Framework : compétences numériques générales, niveaux 1 à 5. |
| **GIAC** | Organisme de certification technique en cybersécurité (lié à SANS). |
| **Énoncé** | Une phrase d'un référentiel (une tâche, une compétence…). Unité de base du calcul. |
| **Corpus** | Ensemble des textes de preuves d'un candidat (certifications et diplômes actifs). |
| **Claim / support / warrant** | Affirmation / preuve / justification (modèle de Toulmin), structure du profil. |
| **Stopword** | Mot vide retiré du calcul (the, and…). |
| **Stemming** | Réduction d'un mot à sa racine (algorithme de Porter). |
| **Levenshtein** | Nombre minimal de lettres à changer pour passer d'un mot à l'autre. |
| **IDF** | Inverse Document Frequency : plus un mot est rare, plus il pèse. |
| **Largeur** | Part (pondérée par l'IDF) des mots de l'énoncé retrouvés. |
| **Profondeur** | Nombre de documents indépendants qui corroborent l'énoncé. |
| **Min / desired / max** | Niveaux exigés par l'offre pour une exigence. |
| **Condition bloquante** | Exigence hors cyber non remplie (permis, habilitation…), affichée à part. |
| **CECRL** | Cadre européen des niveaux de langue (A1 à C2). |
| **Déterministe** | Même entrée, même sortie, sans hasard. |
| **GIGO** | Garbage In, Garbage Out : des données d'entrée mauvaises donnent un résultat mauvais. |

---

## 9. Auto-évaluation

Essaie de répondre sans relire. Les réponses sont dans les sections indiquées.

1. Quels sont les trois défauts du tri de CV par IA que le projet veut corriger ? (§1)
2. Cite les 8 composantes d'un rôle ECSF. (§2)
3. Que signifient T, K et S dans NICE ? Donne un exemple de chacun. (§3)
4. Combien de rôles ECSF, et combien de rôles NICE ? En combien de catégories NICE ? (§2, §3)
5. À quoi sert le fichier `framework_mapping` ? (§3)
6. Pourquoi le moteur lit-il les objectifs d'examen GIAC plutôt que le titre de la certification ? (§4)
7. Quelle est la différence entre `time_pct` et `importance` dans une offre ? (§5)
8. Pourquoi un mot comme « management » pèse-t-il peu dans la largeur ? (§6, étape 3)
9. Pourquoi un document qui contient un seul mot de l'énoncé ne compte-t-il pas comme preuve ? (§6, étape 3)
10. Pourquoi un score peut-il dépasser 100 % ? Que mesure la partie au-dessus de 100 ? (§6, étape 3)
11. Un candidat a un niveau entre le min et le desired d'une exigence d'importance 5. Combien de poids gagne-t-il, au minimum et au maximum ? (§6, étape 5)
12. Pourquoi les conditions (habilitation, permis) ne sont-elles pas intégrées au pourcentage ? (§6, étape 6)
13. Comment le plan de formation reste-t-il déterministe en cas d'égalité ? (§6, étape 7)
14. Pourquoi le modèle *hit count* de la V1 donnait-il 90 % ou plus à tout le monde ? (§6, autres modèles)
15. Jérôme a 108 % en ECSF et 94 % en NICE. Que vaut sa jauge globale, et pourquoi ? (§6, étape 4)
