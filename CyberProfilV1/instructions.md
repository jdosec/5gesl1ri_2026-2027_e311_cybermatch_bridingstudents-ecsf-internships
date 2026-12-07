# Your role
Assume you are an expert HTML5/CSS/JS developper.

Modify the current project. Currently it only implements section "### Cyber profile tab ENISA ECSF framework". You made that one. It is great, keep it. I only want adjustement on it and for you to develop other sections in that page.
You'll find below the whole description of the project including the section you have already worked on.
If the job is too long, allow me and tell me how to shutdown my machine and continue the job a week later.
        
# Context and description

Display on the page a nice ribbon like a gift wrap that says "BETA, use at your own risk. 100% Gemini Vibe Coded."

## References
### Certifications
#### GIAC
You'll be working with the cybersecurity certifications from GIAC.
- You have GIAC certification profiles for cybersecurity practitioners available on https://www.giac.org/certified-professional/ .
  - Example: with just the name or the GIAC number, you can obtain the list of certification such as https://www.giac.org/certified-professional/J%C3%A9r%C3%B4me-Dossogne/163934 for practionner 163934)
    - To get a practionner's page you have to make a search for his name or number https://www.giac.org/certified-professional?certified_holder%5Bquery%5D=163934 and then follow the link such as https://www.giac.org/certified-professional/J%C3%A9r%C3%B4me-Dossogne/163934
    - On those pages, you have the list of certification such as "GIAC Defending Advanced Threats (GDAT)" and a link to the certification details for each such as "https://www.giac.org/certifications/defending-advanced-threats-gdat" with a section explaining the certification's objective https://www.giac.org/certifications/defending-advanced-threats-gdat#objectives
#### Master in CyberSecurity (ULB, UCL, UNamur, HE2B/ESI, HELB, RMA)
The program of the Master in cybersecurity is available here: https://www.ulb.be/en/programme/m-secuc#programme
#### HE2B ESI Bachelor in IT Software Development
The program of the bachelor in IT software development is here: https://he2b.be/formations/developpeur-dapplications/
#### HE2B ESI Bachelor in IT Networks
The program of the bachelor in IT Networks is here: https://he2b.be/formations/bachelier-en-informatique/
#### HE2B ESI Bachelor in IT Industrial (Operational Technology (OT))
The program of the bachelor in IT Industrial is available here https://he2b.be/formations/informaticien-industriel/

### CyberSecurity roles and skills framework
You'll be working with two cybersecurity roles and skills frameworks, the ENISA ECSF and the NIST NICE.

#### ENISA ECSF
- In the JSON file https://github.com/enisaeu/ECSF/blob/main/src/framework/ecsf-v1.json from the ENISA European Cybersecurity Skills Framework (ECSF)'s github repository https://github.com/enisaeu/ECSF/ (also available in the "ECSF" directory)
  - You have a list of 12 roles such as Chief information security officer (CISO) (see also the pdf: https://www.enisa.europa.eu/sites/default/files/publications/European%20Cybersecurity%20Skills%20Framework%20Role%20Profiles.pdf the json https://www.enisa.europa.eu/sites/default/files/2024-12/ECSF_v1.json and the xslx files https://www.enisa.europa.eu/sites/default/files/2024-12/ECSF.xlsx if you need)
    - For each role you have list of sub-elements that are themselves lists
      - Alternative titles
      - Summary statement
      - Mission
      - Deliverable(s)
      - Main task(s)
      - Key skill(s)
      - Key knowledge
      - e-Competence (from e-CF)

#### NIST NICE framework
- In the JSON file https://csrc.nist.gov/csrc/media/Projects/cprt/documents/nice/v2-2-0_nf_components.json
  - You will find the NIST NICE framework (also available in the "NICE" directory)
    - Work Role Categories
      - Work Role Categories provide a higher level structure for organizing Work Roles in the NICE Framework according to shared major functions and objectives.
    - Tasks
      - Tasks are work activities that are directed toward the achievement of organizational objectives.
    - Knowledge
      - Knowledge statements describe retrievable sets of concepts within memory.
    - Skills
      - Skill statements describe the capacity to perform an observable action.
    - Competency Area
      - Competency Areas are clusters of related Knowledge and Skill statements that correlate with one's capability to perform Tasks in a particular domain. Used for career discovery and planning, assessment, and knowledge and skill development.

## Create Template Format JSON files
### Profiles JSON Template Format
Create a profile-template.json that would allow to express a profile or a job in both the ENISA ECSF framework as well as the NIST NICE framework.
With the exception of the free form description field, nothing else should be free form. All the fields will be used in a webapp with menus to select from to prevent free form expression and ensure deterministic evaluation.
Once a profile for a person is created based on that template, it will contain the information for both framework.
This should remove any need to convert from one to another later on and to use the same interface to load, export and edit any profile or a job as well as to match all profiles to any jobs whether they were initially expressed in the ECSF framework or the NICE framework.

- profile-template.json allowing to describe a person's profile using the ENISA ECSF and the NIST NICE. 
    - to have a total score made of an addition of of the scores in a list of claims
      - a claim is made of:
        - a score
        - a support made of:
          - a references:
            - with a name of a certification or job title: the name of the certification or degree that grants that score
            - a URL
          - a warrant:
            - the keywords that contribute to that score
            - the years of experience
          - a description
          - a field allowing to say if it is a certification or a professional experience
    - free form description

### Jobs / Quests (jobs, internships, missions) JSON Template Format
Fundamentally, this describes a job proposal looking for a specific profile described above with:
- the profile they are looking for (min, desired, max)
- the extra requirements (that are not specific to a cyber profile)
- what they offer for that profile

We want this to support two frameworks: the ENISA ECSF and  the NIST NICE.

- jobs-template.json allowing to describe a job expressed using the ENISA ECSF and  the NIST NICE. With the exception of the free form description field, nothing else should be free form. It will be used in a webapp with menus to select from.
  - each element of the ecsf should have the possibility to have optionnaly
    - a minimum, desired, maximum score indicated
    - a weight in term of its representation in the job (such as a percentage of time spend in meetings for activities, the amount of reports that are typically delivered for deliverables, etc.)
    - a weight in term of its importance in the job for the organization (maybe there are lots of meetings, but what matters most is the quality of the pentests)
  - add all the fields you should find is typical job description and proposals such as    
    - period of time
    - location including days working remote
    - extra requirements such as driving licence or NATO accreditation
    - amount of remote working
    - equipment required
    - equipment provided (laptop, car, phone, Internet)
    - salary package
      - minimum and maximum wage (hourly, daily, monthly, yearly) allowing for all the currencies
  - free form description

## Cyber profile

- Can you make a single HTML5 page in which I would input a practionner's GIAC number and it would compute in Javascript in the browser a "matching" score with each item in the list of list of the ENISA ECSF and, separately of the NIST NICE, and then aggregate that score on the levels above allowing me to have a global ECSF score, a score per role, a score per title, per mission, per deliverable, per task, per skill, per key knowledge, per e-competence?
  - I could do that 'easily' in an exell spreadsheet, the difficulty would be
    - 1. to fuzzy match words from the ENISA ECSF and NIST NICE to the each of the page details of the certifications in a skill accepting synonyms
    - 2. find the best formula to aggregate each match.
      - But we could start with a first version where you just count any positive match found; like a search engine would do to find the most relevant page for a search "term" and its synonyms.  
  - Display the scores in "points" (matches) as well as in percentages    
    - Allow going beyond 100%
  - Allow participants with checkboxes to specify if they have one of the following degrees in addition to any certifications you found or not and perform matching against their description too.
    - The four degrees / diplomas
      - Master in CyberSecurity (ULB, UCL, UNamur, HE2B/ESI, HELB, RMA)
      - Bachelor in IT Software Development (HE2B ESI)
      - Bachelor in IT Networks (HE2B ESI)
      - Bachelor in IT Operational Technology (OT) (HE2B ESI)
- Import/Export function
  - JSON for both: Allow the profile to be loaded and exported JSON using profile-template.json format.
  - Export in HTML and PDF
    - Profile should also be possible to export in a good looking html and pdf format
      - HTML to share online (such as a gitlab.io repository)
      - PDF printed or via email
### Scoring parameters
- Provide a cogwheel interface that allows to modify the scoring parameters that would allow in real time to recompute all the score to fine tune the scoring mechanism and find the perfect balance.
  - How many points per match with a text box and arrows to increase or decrease.
  - Allow the user to define thresholds on the amount of points for each 10%
    - The thresholds of points per 10%  with a text box and arrows to increase or decrease.
  - A list of keywords to ignore in matching because they are too common and not specific to the role (such as "cybersecurity")
- One should be able to create and share a link with those parameters.

## Cyber Quests (jobs, internships, missions)
- Make a tab that allows someone to load, edit or start from scratch a job description / proposal using either the NIST NICE or the ENISA ECSF following the logic of jobs-template.json
  - If one is selected, autofill the other.
- Import/Export function
  - JSON for both: Allow the profile to be loaded and exported JSON using jobs-template.json format.
  - Export in HTML and PDF
    - Profile should also be possible to export in a good looking html and pdf format
      - HTML to share online (such as a gitlab.io repository)
      - PDF printed or via email


## Cyber Match
Make a tab that allows to:
- Load profile using profile-template.json format.
- Load Job using jobs-template.json format.
- Evaluate if there is a match
  - provide a differential analysis
  - use color and layout to indicate where there is a match, something that does not, etc.
  - make a total match score

## About
On the about tab
- Put a nice description text.
  - It's an editor to produce jobs
- Remind them
  - the webapp is 100% Gemini vibe coded
    - Include a link to this instructions.md prompt file for those interested.
  - Beta (that scoring needs adjustment)
  - that the purpose of the webapp is to have a deterministic and clearly explainable approach to profile to job matching (contrary to GenAI LLM based evaluation).
    - While the webapp is vibecoded, no AI is being used for the evaluation itself.
