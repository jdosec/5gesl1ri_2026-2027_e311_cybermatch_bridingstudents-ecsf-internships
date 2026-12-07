/*
 * V2: additional example offers (8), on top of the professor's 4 (sample_quests.js).
 *
 * Provenance:
 *  - Requirements are NOT written here: the app builds them from the official
 *    statements of the chosen ENISA ECSF role (data/ecsf_prepared.js): its first
 *    3 main tasks, 2 key skills, 1 key knowledge and 1 deliverable. Levels depend
 *    on the contract (internship/thesis expect less than a job or a mission).
 *  - The NICE work role is filled from the professor's ECSF<->NICE mapping
 *    (data/framework_mapping.js).
 *  - Titles, employers, places, salaries and conditions are FICTITIOUS but
 *    realistic examples written for testing. No real employer is named.
 */
window.EXTRA_QUEST_SPECS = [
  {
    id: 'quest_cti_analyst',
    title: 'Cyber Threat Intelligence Analyst',
    organization: 'Federal public service (fictitious)',
    contract_type: 'full_time_job',
    role_id: '@cti-specialist',
    city: 'Brussels', remote: 'hybrid',
    compensation: { salary_min: 52000, salary_max: 68000 },
    extra_requirements: { security_clearance_level: 'NATO Secret', languages: ['English (C1)', 'French (B2)'], min_experience_years: 2 },
    description: 'Collect and analyse threat intelligence on actors targeting public institutions; produce reports for the incident response team.'
  },
  {
    id: 'quest_forensics_intern',
    title: 'Digital Forensics Intern',
    organization: 'Forensic consultancy (fictitious)',
    contract_type: 'internship',
    role_id: '@forensics-analyst',
    city: 'Liège', remote: 'onsite', duration_months: 4,
    extra_requirements: { languages: ['French (B2)', 'English (B2)'] },
    description: 'Assist investigators with disk and memory acquisition, timeline analysis and evidence reports.'
  },
  {
    id: 'quest_security_architect',
    title: 'Cybersecurity Architect',
    organization: 'Retail bank (fictitious)',
    contract_type: 'full_time_job',
    role_id: '@architect',
    city: 'Brussels', remote: 'hybrid',
    compensation: { salary_min: 75000, salary_max: 95000 },
    extra_requirements: { languages: ['English (C1)', 'French (B2)'], min_experience_years: 6 },
    description: 'Design the security architecture of the cloud migration programme and review new projects.'
  },
  {
    id: 'quest_iso_auditor',
    title: 'ISO 27001 Auditor',
    organization: 'Audit firm (fictitious)',
    contract_type: 'mission',
    role_id: '@auditor',
    city: 'Antwerp', remote: 'hybrid', duration_months: 6,
    compensation: { frequency: 'daily', salary_min: 650, salary_max: 850 },
    extra_requirements: { driving_license: true, languages: ['English (C1)', 'Dutch (B2)'], min_experience_years: 4 },
    description: 'Run ISO 27001 and NIS2 readiness audits at client sites; write audit reports and follow-up plans.'
  },
  {
    id: 'quest_risk_manager',
    title: 'Cybersecurity Risk Manager',
    organization: 'Hospital network (fictitious)',
    contract_type: 'full_time_job',
    role_id: '@risk-manager',
    city: 'Namur', remote: 'hybrid',
    compensation: { salary_min: 60000, salary_max: 78000 },
    extra_requirements: { driving_license: true, languages: ['French (C1)', 'English (B2)'], min_experience_years: 5 },
    description: 'Run the cyber risk analysis of a hospital network under NIS2 and follow the treatment plans.'
  },
  {
    id: 'quest_dpo',
    title: 'Data Protection & Cyber Compliance Officer',
    organization: 'Insurance company (fictitious)',
    contract_type: 'full_time_job',
    role_id: '@dpo',
    city: 'Brussels', remote: 'hybrid',
    compensation: { salary_min: 58000, salary_max: 74000 },
    extra_requirements: { languages: ['French (C1)', 'Dutch (B2)', 'English (B2)'], min_experience_years: 3 },
    description: 'Ensure GDPR and NIS2 compliance, maintain the records of processing and advise business units.'
  },
  {
    id: 'quest_research_thesis',
    title: 'Master Thesis: Detecting Attacks with Machine Learning',
    organization: 'University research lab (fictitious)',
    contract_type: 'thesis',
    role_id: '@researcher',
    city: 'Brussels', remote: 'hybrid', duration_months: 5,
    extra_requirements: { languages: ['English (B2)'] },
    description: 'Master thesis in a research lab: evaluate machine-learning detectors on public intrusion datasets.'
  },
  {
    id: 'quest_awareness_trainer',
    title: 'Cybersecurity Awareness Trainer',
    organization: 'Training centre (fictitious)',
    contract_type: 'full_time_job',
    role_id: '@educator',
    city: 'Charleroi', remote: 'onsite',
    compensation: { salary_min: 42000, salary_max: 52000 },
    extra_requirements: { driving_license: true, languages: ['French (C2)', 'English (B1)'], min_experience_years: 2 },
    description: 'Design and deliver security awareness sessions and phishing exercises for SMEs.'
  }
];
