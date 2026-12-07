# CyberProfile

At first, simple HTML5/JS/CSS page that maps GIAC profiles to ECSF.
Later, prototype for a module integrated to an internship platform.

## AI Usage
100% Vibe coded using Gemini 3 Flash High 2026-10-17
```
name="$(date +'%Y-%m-%dT%H')-$(basename "$PWD")"
script -q -f "$name.script.txt" -c "asciinema rec --overwrite -c '
  start=\$(date +%s)
  echo \"Start time: \$(date \"+%Y-%m-%d %H:%M:%S\")\"

  tmux new-session -A -s agy agy --dangerously-skip-permissions
  status=\$?

  end=\$(date +%s)
  echo \"End time:   \$(date \"+%Y-%m-%d %H:%M:%S\")\"
  elapsed=\$((end - start))
  printf \"Total time: %02d:%02d:%02d\n\" \$((elapsed / 3600)) \$(((elapsed % 3600) / 60)) \$((elapsed % 60))

  exit \$status
' '$name.asciinema.cast'"
```

## Submodules
- https://github.com/enisaeu/ECSF/tree/main via `git submodule add https://github.com/enisaeu/ECSF.git`
  - see
    - https://docs.gitlab.com/ci/runners/git_submodules/
    - https://git-scm.com/book/en/v2/Git-Tools-Submodules

## Dirty quick notes / objectives

### CyberMatch : HCM Platform automated and determinist (\>\<AI)

- 4 modules  
  - CyberProject:  Governance, organisation d’une équipe/département et gestion de projet Cyber  
    - Project management stack  
      - Gitlab  
      - Focalboard  
      - GRC  
        - CISO assistant  
      - Mattermost  
      - Pomodoro, RACI, etc.  
      - ECSF expressed/categorised/tagged/selected tasks  
      - …  
    - Connecté à  
      - CyberProfile  
        - Input  
          - Pour sélectionner/attribuer les profils adapté aux taches  
        - Output  
          - Pour offrir à CyberProfile une source d’information sur l’expérience des utilisateurs  
      - CyberQuests  
        - Output  
          - Pour offrir des stages sur base des taches à réaliser  
      - CyberMatch  
        - Input  
          - Pour trouver des recommandations/solutions pour les ressources manquantes pour les taches  
  - CyberProfile  
    - Input  
      - Certifications  
        - to profile in ECSF/NICE/… frameworks  
      - Experience  
        - From CyberProject  
    - Automated  
    - Connecté à  
      - Input  
        - CyberProject  
          - Pour tenir compte de l’expérience, des occurrences de déliverables, taches, activités, périodes dans un rôle etc.  
        - CyberQuests  
          - Pour tenir compte de l’expérience, des occurrences de déliverables, taches, activités, périodes dans un rôle etc.  
      - Output  
        - CyberMatch  
          - Pour offrir l’information à CyberMatch  
  - CyberQuests  
    - Jobs, internships, Thesis, Missions expressed only in the frameworks available (ECSF, NICE, …)  
    - Employers “dropping” offers of new positions  
    - Connecté à  
      - Output  
        - CyberMatch  
          - Pour offrir l’information à CyberMatch  
  - CyberMatch  
    - Matching of CyberProfile profiles and CyberQuests (jobs, internships, theses, …)  
    - Connecté à  
      - Input  
        - CyberQuest  
        - CyberProfile  
- But fondamental: stop/fini les CV créés par LLM, analysés par LLM avec hallucination de bout en bout. Les informations pour établir le matching exact existent, le processus est connu. Finit le “GIGO” (Garbage In, Garbage Out). Faisons la “présélection” automatique non plus via LLM mais via les données clean en notre possession pour obtenir un résultat de qualité. Permettons aux candidats de filtrer efficacement les offres de stages selon leurs atouts et aux offres de trouver les candidats adéquats pour leurs objectifs.  
- Tout ceci pourrait être fait dans un tableau (spreadsheet). Mais faisons le proprement, de façon modulaire (possibilité d’ajouter des référentiels, des certifications, des diplômes, etc.) et sécurisée.  
  - Il s’agit de “simple” croisement de données.  
  - On translate les certifications dans le langage commun d’un référentiel (module. Deux au minimum au bout du projet ENISA ECSF et NIST NICE)  
  - On impose l’expression des offres de stages dans le langage commun d’un référentiel  
  - On peut alors automatiquement faire des filtres, du matching, donner des indications sur les combinaisons les plus adaptées où les candidats seront à même de répondre aux attentes des stages et vice versa  
  - Candidat/Diplôme/certification \<-\> Référentiel, Stage \<-\> Référentiel et donc Stage \<-\> Candidat  
  - Pas de “LLM guessing/hallucination/approximation”, full determinism, decision tree qui peuvent être expliqués. Implication de l’I.A. éventuelle pour génération initiale (draft) de table de correspondance qui sont ensuite terminées manuellement (et pour suggestion).  
- 3 modules  
  - Création automatisée deterministic structurée sans erreur de profils dans la structure de différents frameworks  
    - traduction/matching de diplômes/certifications vers référentiels universel/framework/profil ENISA ECSF/NIST NICE  
  - Déclaration/offre déterministe de stages exprimée sous la contrainte de différents frameworks  
  - Matching   
- Site web de profil CyberSécurité ECSF / NICE  
  - Input  
    - Référentiel commun de rôles, tâches et compétences  
      - ENISA ECSF  
        - dont   
          - [https\://github.com/enisaeu/ECSF/blob/main/src/framework/ecsf-v1.json](https://github.com/enisaeu/ECSF/blob/main/src/framework/ecsf-v1.json)  
          - [https\://www\.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf](https://www.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf)  
          - [https\://www\.enisa.europa.eu/publications/european-cybersecurity-skills-framework-ecsf](https://www.enisa.europa.eu/publications/european-cybersecurity-skills-framework-ecsf)  
          - [https\://www\.enisa.europa.eu/sites/default/files/2024-12/ECSF\_v1.json](https://www.enisa.europa.eu/sites/default/files/2024-12/ECSF_v1.json)  
          - https\://www\.enisa.europa.eu/sites/default/files/2024-12/ECSF.xlsx  
      - NIST NICE  
        - [https\://www\.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center)  
        - [https\://www\.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/nice-framework-current-versions](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/nice-framework-current-versions)  
        - [https\://csrc.nist.gov/csrc/media/Projects/cprt/documents/nice/v2-2-0\_nf\_components.json](https://csrc.nist.gov/csrc/media/Projects/cprt/documents/nice/v2-2-0_nf_components.json)  
        - https\://www\.nist.gov/document/nice-framework-components-v220  
    - Formation certifiantes  
      - Certification GIAC / SANS  
        - Certification  
          - [https\://www\.giac.org/certified-professional/Jerome-Dossogne/163934](https://www.giac.org/certified-professional/Jerome-Dossogne/163934)  
        - Formation correspondantes  
          - Examen / Compétences validées sur [giac.org](http://giac.org)  
            - https\://www\.giac.org/certifications?certification\_single\_page\_publicationDateTimestamp\_desc%5BhitsPerPage%5D=60  
          - Cours / Développement des compétences sur [SANS.org](http://SANS.org)  
            - https\://www\.sans.org/cyber-security-courses  
      - Diplôme de l’ESI  
      - Certification CISCO (voir ESI)  
  - Output  
    - Profil par utilisateur  
      - Utilisateur  
        - Introduit son numéro GIAC  
        - Sélectionne son diplôme  
        - Sélectionne ses certifications CISCO  
      - Le système produit automatiquement ses “score” / son profil / son “C.V.” exprimé dans les frameworks  
        - ECSF  
          - Global  
          - Par rôle  
          - Par tache  
          - Par compétence  
          - etc.  
        - NICE  
    - Quick wins CyberProfile  
      - Import export Europass  
      - Import export XML/JSON (allowing users to save, leave etc.)  
      - GDPR compliance  
      - Granular temporary sharing (temporary URL to share with companies)  
        - Anti dumping protection  
      - Email signature generator (sync gmail?)  
      - Auto update  
        - profile from online sources ([GIAC.org](http://GIAC.org), daily/weekly/monthly)  
        - module/poids depuis sources en ligne  
      - Sync with linkedin certs, skills, etc.  
        - Optimal selection of skills to cover the certification (limited to 100 skills, even if 2000 certifications)  
        - Auto post announcement  
        - Auto vouch for contact’s skills based on our tool/certifications  
      - Authentication protections and usual cybersecurity best practice  
      - Export profile pour joint à CV ou partage en ligne (theme? Online CV)  
      - Custom account name alias with 3 words out of dictionary \>65535 for easy “share code” (allows 2^48 profiles) (see https\://en.wikipedia.org/wiki/What3words)  
      - …  
  - Process  
  - Caractéristique  
    - Métier connu  
    - Modulaire (ajout simple d’input, de table d’association etc.)  
    - Anti dumping/crawling  
    - Privacy preserving  
  - Basic use cases  
    - Si de profils professionnel et d’offres d’emploi en cybersécurité adoptant un langage commun de compétences, rôles, jobs, tâches, livrables, etc. que sont les référentiels européen ENISA ECSF et NIST NICE permettant avec une entrée minimale par l’utilisateur (on ne veut pas un site de plus avec champ libre improvisé où un utilisateur doit raconter toute sa vie mais au contraire limiter l’information à entrer et automatiser sans erreur la création du profil pour une traduction évaluée dans les référentiels visés) et automatiquement voir une évaluation de son profil en regard des référentiels et dès lors des offres d’emploi contrainte de s’exprimer dans ces référentiels.  
- Site web stages  
  - Permet aux lieux de stage d’exprimer leurs stages dans les référentiels importés comme modules  
    - ENISA ECSF  
    - NIST NICE  
- Matching automatisé  
  - Permet aux candidats de trouver les offres les plus adaptées selon leur profil  
  - Permet aux lieux de stage de trouver les candidats les plus adaptés selon leur offre  
- Description verbeuse  
  - L'objectif étant 2 usages.  
    - 1° permettre à des utilisateurs d'encoder des offres de stages mais en étant forcé de l'exprimer selon un ou plusieurs référentiel prédéfinit/importé dans le système sous forme de modules (pour l'instant, on vise l'ENISA ECSF)  
    - 2° permettre à des utilisateurs d'encoder leur profil de façon ultra simplifiée. Un utilisateur indique son numéro GIAC et le site va récupérer et mettre à jour les certifications correspondantes (tu as un exemple pour l'utilisateur Dossogne avec le numéro 163934 dans la source "Certified Professional | GIAC Certifications"). Pour chaque certification, le site a un module de "conversion" dans un ou plusieurs référentiel prédéfinit/importé dans le système sous forme de modules (pour l'instant, on vise l'ENISA ECSF). Ainsi, le profil de l'utilisateur est automatiquement calculé selon le référentiel voulu.  
  - 3° Grace à cela, le site peut faire un matching idéal automatisé entre les stages et les profils et en informé les candidats et les chercheurs de stagiaires.  
  - 4° Pour établir la conversion automatique de la liste des certifications GIAC vers l'ECSF; le module correspondant à chaque certification ira automatiquement (ou lors de l'activation du module par un administrateur sur le site, ou à interval régulier pour se mettre à jour) récupérer la liste des certifications, la page décrivant la certification sur le site de giac.org (tu as un exemple pour la certification GDAT dans la source "GIAC Defending Advanced Threats (GDAT) | Cybersecurity Certification") ainsi que la page décrivant la formation permettant de se préparer pour l'examen de cette certification sur le site de SANS (tu as un exemple ici pour GDAT SEC599 https\://www\.sans.org/cyber-security-courses/defeating-advanced-adversaries-kill-chain-defenses). Tu peux trouver le lien vers sans.org via la page de giac.org dans la catégorie "Other Resources / Training is available". Il est aussi possible de partir de sans.org et de chercher la formation qui prépare à la formation GIAC. Les deux chemins sont possibles. Une fois avoir récupérer la description de la certification et de la formation, le module calcule automatiquement les pondérations correspondantes à cette certification dans dans un ou plusieurs référentiel prédéfinit/importé dans le système sous forme de modules (pour l'instant, on vise l'ENISA ECSF). Après avoir fait ça pour toutes les certifications GIAC de l'utilisateur, le module peut calculer le profil de l'utilisateur final/total dans un ou plusieurs référentiel prédéfinit/importé dans le système sous forme de modules (pour l'instant, on vise l'ENISA ECSF)  
  - 5\. En plus des certifications GIAC, on veut également pouvoir faire ceci pour les certifications CISCO ainsi que les 3 diplômes de la HE2B/ESI.  
  - 6\. En plus de supporter le référentiel ENISA ECSF, on veut pouvoir supporter le référentiel NIST NICE.  
  - 7\. Un troisième référentiel, Européen et prévu pour les informaticiens de manière générale devra être sélectionné, proposé et supporté  
- Description de l’analyse verbeuse par Gemini/NotebookLM (pour une formulation différente)  
  - Cette plateforme se définit comme un système **déterministe et modulaire** de gestion du recrutement et de pré-sélection (HCM). Son objectif central est de bannir le "GIGO" (*Garbage In, Garbage Out*) et les hallucinations d'IA en se basant sur un croisement exact de données qualifiées.  
  - Toutes les offres et tous les profils sont exprimés dans un **langage commun de compétences** grâce à l'intégration de référentiels sous forme de modules (actuellement **ENISA ECSF** et **NIST NICE**).  
- 1\. Point de vue Utilisateur  
  A. Utilisateur Candidat (Étudiant / Chercheur de stage)  
* **Saisie ultra-simplifiée du profil** :  
  * Le candidat n'a aucun CV texte libre à rédiger.  
  * Il indique simplement son **numéro d'analyste GIAC** (ex. `163934` pour Jérôme Dossogne).  
  * Il sélectionne son diplôme parmi les **3 diplômes de la HE2B/ESI**.  
  * Il coche ou sélectionne ses **certifications CISCO**.  
* **Calcul automatique du Profil / CV standardisé** :  
  * Le système interroge le répertoire GIAC pour synchroniser automatiquement la liste de ses certifications actives (ex. GDAT, GCED, GASAE, GMLE, etc.).  
  * Le module de conversion calcule automatiquement l'évaluation de son profil dans les référentiels supportés (**ENISA ECSF** et **NIST NICE**).  
  * Le candidat peut visualiser ses scores globaux ainsi que leur répartition détaillée par **rôle, tâche et compétence**.  
* **Consultation du Matching & Notifications** :  
  * Le candidat reçoit des alertes ciblées dès qu'une offre de stage correspond précisément à ses compétences avérées.  
    B. Utilisateur Offreur de stage (Entreprise / Lieu de stage)  
* **Encodage contraint des offres** :  
  * L'entreprise encode son offre en choisissant obligatoirement les compétences, rôles et tâches requis issus des référentiels importés (**ENISA ECSF** et **NIST NICE**).  
  * Cela garantit une formulation standardisée de l'offre sans ambiguïté.  
* **Reception des candidatures qualifiées** :  
  * Le recruteur obtient la liste des candidats correspondant déterministement au besoin de l'offre.  
  * Le processus de correspondance est **totalement explicable (arbres de décision)** et dépourvu d'approximations.  
    ---

    2\. Point de vue Administrateur / Système  
    A. Gestion des Modules de Référentiels (Frameworks)  
* **Importation et gestion des référentiels** :  
  * L'administrateur intègre et met à jour les modules de référentiels universels : **ENISA ECSF** (fichiers JSON/Excel) et **NIST NICE**.  
  * Ces modules fournissent la structure de rôles, compétences et tâches utilisée pour l'encodage et la conversion.  
    B. Modules d'Ingestion et de Conversion Automatique  
* **Flux pour les certifications GIAC & SANS** :  
  * **Récupération des certifications** : Sur saisie du numéro d'analyste (ou lors d'une mise à jour programmée/déclenchée par l'administrateur), le système extrait la liste des certifications du profil GIAC.  
  * **Extraction des contenus pédagogiques** : Pour chaque certification (ex. **GDAT**), le module récupère :  
    * La page de la certification sur `giac.org` (objectifs, domaines couverts comme *Active Directory*, *Adversary Emulation*, *Lateral Movement*).  
    * La page du cours de préparation sur `SANS.org` (ex. **SEC599** pour GDAT, accessible via les liens de formation de giac.org ou par recherche directe).  
  * **Calcul des pondérations** : Le module calcule les équivalences et les poids de la certification par rapport au(x) référentiel(s) actif(s) (**ECSF** et **NICE**). *(Une IA peut intervenir uniquement pour générer un draft initial des tables de correspondance, la version finale étant arrêtée par l'administrateur)*.  
* **Flux pour les diplômes HE2B/ESI et certifications CISCO** :  
  * Des modules de conversion dédiés traduisent les programmes des 3 diplômes ESI et des certifications CISCO vers la même grille de compétences ECSF / NICE.  
* **Agrégation du profil global** :  
  * En combinant les résultats des différents modules (GIAC \+ CISCO \+ Diplôme ESI), le système établit le profil utilisateur final et complet.  
    C. Moteur de Matching & Sécurité  
* **Algorithme de croisement** : Le système compare directement la matrice de compétences exigée par le stage avec le profil calculé du candidat.  
* **Alertes automatisées** : Notification simultanée du chercheur de stagiaire et du candidat en cas d'adéquation.  
* **Sécurité & Confidentialité** : Mise en place de règles strictes anti-dumping/crawling et respect de la confidentialité des données (*privacy-preserving*)  

---

## Architecture & Implementation Overview

### 1. Hybrid Dual-Framework Engine
* **ENISA ECSF (v1)**: 12 European role profiles, alternative titles, missions, summaries, deliverables, tasks, key skills, key knowledge, and e-CF competences.
* **NIST NICE (v2.2.0)**: 5 Work Role Categories (DD, PD, IN, IO, OG), 42 Work Roles, 11 Competency Areas, 962 Tasks, 693 Knowledge statements, and 556 Skills.
* **Corpus Indexing**: Automatically merges verified GIAC certifications with selected academic degree curricula (Master in CyberSecurity, Bachelor Software Development, Bachelor Networks, Bachelor Industrial/OT).
* **Scoring Options**:
  * Points per match multiplier (configurable with arrows).
  * Points threshold per 10% increment (configurable; allows scores to exceed 100% for mastery).
  * Real-time stopwords / ignored keywords manager.
  * Shareable link generator encoding parameters in URL.

### 2. Standard JSON Formats
* **profile-template.json**: Standardized format to express any cyber profile across both ECSF and NICE frameworks, with claim-based evidence, warrants, and provenance.
* **jobs-template.json**: Standardized quest/job format with constrained menus, min/desired/max score thresholds, time representation weights (%), and importance ratings (1-5).

### 3. Cyber Quests & Cyber Match
* **Cyber Quests**: Proposal editor with bidirectional synchronization (autofillNiceFromEcsf and autofillEcsfFromNice), preset templates, equipment checklists, compensation packages across all currencies, and export capabilities.
* **Cyber Match**: Automated differential analysis comparing candidate scores against quest requirements with color-coded status badges (Exceeds, Meets Min, Gap), visual delta comparison bars, deficit remediation recommendations, and complementary bonus proficiencies.

---

## How to Pause / Shutdown and Resume Work

If you need to turn off your computer or pause your work:
1. **On your host machine (terminal in your Vagrant directory)**:
   * To suspend (faster resume, saves VM memory state):
     ```bash
     vagrant suspend
     ```
   * Or to perform a clean graceful shutdown:
     ```bash
     vagrant halt
     ```
2. **To resume work later**:
   * Bring the VM back up:
     ```bash
     vagrant up
     ```
   * SSH back into the environment:
     ```bash
     vagrant ssh
     cd /vagrant/cyberprofile
     ```
   * All files, templates, scripts, and recordings are safely persisted in the shared `/vagrant` directory.
