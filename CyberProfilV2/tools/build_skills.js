#!/usr/bin/env node
/*
 * Builds the skills vocabulary used to give every candidate up to 100
 * LinkedIn skills (LinkedIn's own limit per profile), ready to copy-paste.
 *
 *   node tools/build_skills.js            write data/skills.json, data/skills.js, ../docs/skills.md
 *   node tools/build_skills.js --check    print the report only
 *
 * Method
 * 1. VOCAB below: LinkedIn skill names (spelled as LinkedIn shows them), chosen
 *    from the terms found in the GIAC exam objectives and the degree programmes.
 *    Each one lists its patterns: the variants that mean it in those texts.
 * 2. A skill is kept only if at least one document (63 GIAC certifications,
 *    4 degrees) contains one of its patterns: otherwise nobody can prove it.
 * 3. The vocabulary is sorted from the rarest to the most common skill with the
 *    engine's IDF formula, log(1 + N / (documents + 1)): the same principle as
 *    the scoring, where a rare word weighs more than a common one.
 * 4. In the app, a candidate's skills = the skills proven by his active
 *    certifications and ticked degrees, in that order, cut at 100. Specific
 *    skills come first; generic ones ("Cybersecurity", "Information Security")
 *    close the list, since every candidate has them.
 * Ties are broken by label, so two runs give the same file.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../js/engine.js');

const ROOT = path.join(__dirname, '..');
const giac = require(path.join(ROOT, 'data/giac_certifications.json'));
const degrees = require(path.join(ROOT, 'data/academic_degrees.json'));
const samples = require(path.join(ROOT, 'data/sample_practitioners.json'));

const MAX_PER_CANDIDATE = 100; // LinkedIn allows 100 skills per profile

// Category -> entries. An entry is 'Label' (pattern = the label itself) or
// ['Label', 'pattern', 'pattern', ...].
const VOCAB = {
  'Offensive': [
    ['Penetration Testing', 'penetration testing', 'penetration test', 'penetration tester', 'pen testing', 'pentest', 'pentesting', 'pentester'],
    ['Ethical Hacking', 'ethical hacking', 'ethical hacker', 'hacker', 'hacking'],
    ['Red Teaming', 'red team', 'red teaming', 'red teamer'],
    ['Adversary Emulation', 'adversary emulation', 'adversary simulation', 'attack simulation'],
    ['Exploit Development', 'exploit development', 'exploit writing', 'writing exploits', 'exploit researcher'],
    'Shellcode',
    ['Post-Exploitation', 'post exploitation'],
    ['Privilege Escalation', 'privilege escalation', 'escalate privileges', 'escalation'],
    'Lateral Movement',
    'Pivoting',
    ['Password Cracking', 'password cracking', 'password attacks', 'attacking passwords', 'password guessing'],
    ['Reconnaissance', 'reconnaissance', 'recon'],
    ['Vulnerability Scanning', 'vulnerability scanning', 'vulnerability scanner', 'vulnerability scanners', 'vulnerability scans'],
    ['Nmap', 'nmap', 'port scanning'],
    ['Network Scanning', 'network scanning', 'scanning'],
    'Metasploit',
    'Cobalt Strike',
    ['Burp Suite', 'burp'],
    ['Command and Control (C2)', 'command and control', 'c2'],
    ['Defense Evasion', 'evasion', 'bypass', 'bypassing'],
    ['Fuzzing', 'fuzzing', 'fuzz', 'fuzzer'],
    'Social Engineering',
    'Phishing',
    ['Web Application Penetration Testing', 'web application penetration', 'web app pen', 'web application testing'],
    ['Cloud Penetration Testing', 'cloud penetration'],
    ['Wireless Penetration Testing', 'wireless penetration', 'wireless attacks', 'attacking wireless'],
    ['Offensive Security', 'offensive security', 'offensive operations', 'offensive'],
    ['Buffer Overflows', 'buffer overflow', 'stack overflow', 'heap overflow'],
    ['Capture The Flag (CTF)', 'capture the flag', 'ctf'],
    ['Vulnerability Research', 'vulnerability research', 'vulnerability discovery', 'discover vulnerabilities', 'exploit research'],
    'Security Testing',
    ['Purple Teaming', 'purple team', 'purple teaming'],
    ['Data Exfiltration', 'exfiltration', 'data exfiltration'],
    ['Enumeration', 'enumeration', 'enumerate'],
    ['Persistence Mechanisms', 'persistence'],
    ['Rules of Engagement', 'scoping', 'rules of engagement']
  ],
  'Defensive & SOC': [
    ['Security Operations', 'security operations'],
    ['Security Operations Center (SOC)', 'soc', 'security operations center'],
    ['Security Information and Event Management (SIEM)', 'siem', 'security information and event management'],
    'Splunk',
    'Continuous Monitoring',
    'Security Monitoring',
    ['Detection Engineering', 'detection engineering', 'detection rules', 'detection analytics', 'detection analyst', 'sigma'],
    ['Threat Detection', 'threat detection', 'detecting threats', 'detect threats'],
    ['Anomaly Detection', 'anomaly detection', 'anomalies', 'anomalous'],
    ['Log Analysis', 'log analysis', 'log analytics', 'analyzing logs', 'logs'],
    ['Log Management', 'log management', 'log collection', 'logging', 'log aggregation'],
    ['Endpoint Security', 'endpoint security', 'endpoint protection', 'endpoints', 'endpoint'],
    ['Endpoint Detection and Response (EDR)', 'edr', 'endpoint detection'],
    ['System Hardening', 'hardening', 'harden', 'secure configuration', 'secure configurations'],
    ['Intrusion Detection', 'intrusion detection', 'ids', 'nids'],
    ['Intrusion Prevention', 'intrusion prevention', 'ips', 'nips'],
    ['Intrusion Analysis', 'intrusion analysis', 'intrusion analyst'],
    'Snort', 'Suricata', 'Zeek',
    ['Windows Security', 'windows security', 'securing windows', 'windows hardening'],
    ['Linux Security', 'linux security', 'securing linux', 'linux hardening'],
    ['Active Directory', 'active directory', 'ad ds'],
    ['Group Policy', 'group policy', 'gpo'],
    ['AppLocker', 'applocker', 'application control', 'application whitelisting', 'allowlisting'],
    ['Vulnerability Management', 'vulnerability management'],
    ['Vulnerability Assessment', 'vulnerability assessment', 'vulnerability assessments', 'vulnerability assessor'],
    ['Patch Management', 'patch management', 'patching'],
    ['Security Automation', 'security automation', 'automation workflows', 'automated response'],
    ['Security Orchestration, Automation and Response (SOAR)', 'soar'],
    ['Data Loss Prevention (DLP)', 'data loss prevention', 'dlp'],
    ['Honeypots', 'honeypot', 'honeypots', 'deception'],
    ['Cyber Defense', 'cyber defense', 'cyber defence', 'defensive security', 'blue team'],
    ['Defense in Depth', 'defense in depth', 'layered defense'],
    ['Antivirus', 'antivirus', 'anti virus', 'anti malware'],
    'Email Security',
    'Ransomware',
    'Threat Management',
    ['Advanced Persistent Threat (APT)', 'advanced persistent', 'apt', 'apts'],
    ['Insider Threat', 'insider threat', 'insider threats']
  ],
  'Forensics & IR': [
    ['Incident Response', 'incident response', 'incident responder', 'responding to incidents'],
    ['Incident Handling', 'incident handling', 'incident handler'],
    ['Incident Management', 'incident management', 'incident leader', 'incident commander', 'crisis management'],
    ['Digital Forensics', 'digital forensics', 'digital forensic'],
    ['Computer Forensics', 'computer forensics', 'computer forensic', 'forensic analysis', 'forensic examiner', 'forensic analyst', 'forensic examination'],
    ['Digital Forensics and Incident Response (DFIR)', 'dfir'],
    ['Memory Forensics', 'memory forensics', 'memory analysis', 'volatile memory', 'memory acquisition', 'ram'],
    ['Volatility', 'volatility framework', 'volatility'],
    ['File Systems', 'file system', 'file systems'],
    'NTFS',
    ['Windows Forensics', 'windows forensics', 'windows artifacts', 'windows forensic'],
    ['Windows Registry', 'registry'],
    ['Mobile Forensics', 'smartphone forensics', 'mobile forensics', 'mobile device forensics', 'smartphone', 'smartphones'],
    ['Linux Forensics', 'linux forensics', 'linux incident'],
    ['Network Forensics', 'network forensics', 'network forensic'],
    ['Cloud Forensics', 'cloud forensics', 'cloud forensic', 'cloud dfir'],
    ['Browser Forensics', 'browser forensic', 'browser forensics', 'browser activity', 'web browser'],
    ['Timeline Analysis', 'timeline analysis', 'timeline', 'timelines', 'super timeline'],
    ['Evidence Collection', 'evidence collection', 'evidence acquisition', 'forensic acquisition', 'data acquisition', 'acquisition'],
    'Chain of Custody',
    ['Forensic Imaging', 'imaging', 'disk image', 'disk images'],
    ['Malware Analysis', 'malware analysis', 'analyzing malware', 'analyze malware', 'malicious code'],
    ['Malware', 'malware'],
    ['Reverse Engineering', 'reverse engineering', 'reverse engineer', 'disassembly', 'disassembler'],
    ['Assembly Language', 'assembly'],
    ['Static Analysis', 'static analysis', 'static code'],
    ['Dynamic Analysis', 'dynamic analysis', 'behavioral analysis'],
    ['Obfuscation', 'obfuscation', 'obfuscated', 'deobfuscation'],
    ['Threat Hunting', 'threat hunting', 'threat hunter', 'hunting'],
    'Triage',
    ['Anti-Forensics', 'anti forensics'],
    ['Data Recovery', 'deleted files', 'file recovery', 'data recovery'],
    ['File Carving', 'carving', 'file carving'],
    ['eDiscovery', 'ediscovery', 'e discovery', 'electronic discovery'],
    ['Cyber Investigations', 'investigation', 'investigations', 'cyber investigation', 'computer crime'],
    ['Digital Evidence', 'evidence'],
    ['Root Cause Analysis', 'root cause'],
    ['Incident Reporting', 'incident reporting', 'incident reports']
  ],
  'Threat Intelligence': [
    ['Cyber Threat Intelligence (CTI)', 'cyber threat intelligence', 'threat intelligence', 'cti', 'threat intel'],
    ['Open Source Intelligence (OSINT)', 'open source intelligence', 'osint'],
    ['MITRE ATT&CK', 'mitre', 'att ck'],
    'Diamond Model',
    ['Cyber Kill Chain', 'kill chain'],
    ['Threat Modeling', 'threat modeling', 'threat model', 'threat modelling', 'threat models'],
    ['Indicators of Compromise (IOCs)', 'indicators of compromise', 'ioc', 'iocs'],
    ['Threat Analysis', 'threat analysis', 'threat actors', 'threat actor'],
    ['Intelligence Analysis', 'intelligence analysis', 'analysis of intelligence', 'intelligence fundamentals', 'intelligence analyst'],
    ['Intelligence Gathering', 'intelligence gathering', 'collection source', 'data collection', 'collecting data'],
    ['Operations Security (OPSEC)', 'operational security', 'operations security', 'opsec'],
    ['Dark Web', 'dark web', 'darknet'],
    ['Cryptocurrency', 'cryptocurrency', 'cryptocurrencies', 'blockchain'],
    ['Disinformation', 'disinformation', 'misinformation'],
    ['Social Media Investigations', 'social media', 'social platforms'],
    ['Strategic Intelligence', 'strategic intelligence', 'strategic osint'],
    ['Threat Informed Defense', 'threat informed'],
    ['Security Research', 'security research', 'researcher']
  ],
  'Cloud': [
    ['Cloud Security', 'cloud security', 'securing cloud'],
    ['Cloud Computing', 'cloud computing', 'cloud services', 'cloud service', 'cloud environments', 'cloud environment'],
    ['Amazon Web Services (AWS)', 'aws', 'amazon web services'],
    ['AWS Lambda', 'aws lambda', 'lambda'],
    ['Microsoft Azure', 'azure'],
    ['Microsoft Entra ID', 'entra', 'azure ad', 'azure active directory'],
    ['Google Cloud Platform (GCP)', 'google cloud', 'gcp'],
    ['Kubernetes', 'kubernetes', 'k8s'],
    'Docker',
    ['Containerization', 'container', 'containers', 'containerized'],
    ['Container Security', 'container security', 'securing containers'],
    ['Cloud Architecture', 'cloud architecture', 'cloud security architecture'],
    ['Infrastructure as Code (IaC)', 'infrastructure as code', 'iac'],
    'Terraform',
    ['Serverless Computing', 'serverless', 'functions as a service', 'azure functions'],
    'Cloud Native',
    ['Multi-Cloud', 'multicloud', 'multi cloud', 'cross cloud'],
    ['Cloud Storage', 'cloud storage', 's3', 'blob storage'],
    ['Virtual Private Cloud (VPC)', 'vpc'],
    ['Key Management', 'key management', 'kms'],
    ['Cloud Monitoring', 'cloud monitoring', 'cloud logging', 'cloud logs', 'flow logs'],
    'Cloud Compliance',
    ['Microservices', 'microservices', 'microservice'],
    'DevOps',
    ['CI/CD', 'ci cd', 'continuous integration', 'pipeline', 'pipelines'],
    'DevSecOps',
    ['Command-Line Interface (CLI)', 'cli', 'command line']
  ],
  'Network & Systems': [
    'Network Security',
    ['Computer Networking', 'networking', 'computer networks', 'networks'],
    'Network Administration',
    ['Network Traffic Analysis', 'traffic analysis', 'network traffic analysis', 'network traffic'],
    ['Packet Analysis', 'packet analysis', 'packet capture', 'pcap', 'packet', 'packets'],
    'Wireshark', 'tcpdump', 'Scapy',
    ['Network Monitoring', 'network monitoring', 'network security monitoring', 'nsm'],
    ['Firewalls', 'firewall', 'firewalls'],
    ['Network Architecture', 'network architecture', 'network design'],
    ['Network Segmentation', 'network segmentation', 'segmentation'],
    ['Security Architecture', 'security architecture', 'defensible security', 'security architect'],
    ['Zero Trust Architecture', 'zero trust'],
    ['Wireless Security', 'wireless security', 'securing wireless', 'wireless networks'],
    ['Wireless Networking', 'wireless', 'wi fi', 'wifi', '802 11', 'wlan'],
    'Bluetooth',
    ['TCP/IP', 'tcp ip', 'tcp'],
    'UDP', 'IPv4', 'IPv6',
    ['Network Protocols', 'network protocols', 'networking protocols', 'protocols', 'protocol'],
    'HTTP',
    ['Domain Name System (DNS)', 'dns'],
    'DHCP',
    ['Border Gateway Protocol (BGP)', 'bgp'],
    'SNMP',
    ['VLAN', 'vlan', 'vlans'],
    ['Routing', 'routing', 'routers'],
    ['Network Switches', 'switches', 'switching'],
    'Cisco',
    ['Virtual Private Network (VPN)', 'vpn', 'vpns'],
    'IPsec',
    ['Proxy Servers', 'proxy', 'proxies'],
    ['Virtualization', 'virtualization', 'hypervisor', 'virtual machines'],
    'VMware',
    ['Cryptography', 'cryptography', 'cryptographic', 'cryptanalysis'],
    ['Encryption', 'encryption', 'encrypted', 'encrypt'],
    ['Public Key Infrastructure (PKI)', 'pki', 'public key'],
    ['Transport Layer Security (TLS)', 'tls', 'ssl'],
    ['Hashing', 'hash', 'hashing', 'hashes'],
    ['Identity and Access Management (IAM)', 'identity and access management', 'iam', 'access management', 'identity management', 'cloud identity'],
    ['Access Control', 'access control', 'access controls', 'acl', 'acls'],
    'Authentication',
    ['Multi-Factor Authentication', 'multi factor', 'mfa', 'multifactor', 'two factor'],
    ['Single Sign-On (SSO)', 'single sign on', 'sso'],
    ['Security Assertion Markup Language (SAML)', 'saml'],
    'OAuth',
    ['JSON Web Token (JWT)', 'jwt'],
    'Kerberos',
    'Biometrics',
    ['Federated Identity Management', 'federation', 'federated'],
    'LDAP',
    ['Privileged Access Management (PAM)', 'privileged access'],
    ['System Administration', 'system administration', 'sysadmin', 'administrators'],
    'Linux', 'Unix',
    ['Microsoft Windows', 'windows'],
    'Windows Server',
    ['macOS', 'macos', 'mac os'],
    ['iOS', 'ios'],
    'Android',
    ['Operating Systems', 'operating systems', 'operating system'],
    ['Configuration Management', 'configuration management', 'configuration change'],
    'Change Management',
    ['Asset Management', 'asset management', 'asset inventory', 'asset identification', 'asset discovery'],
    'Physical Security',
    ['Attack Surface Management', 'attack surface', 'attack surfaces'],
    ['Protocol Analysis', 'protocol analysis', 'protocol analyzer'],
    'Remote Access',
    ['Server Message Block (SMB)', 'smb'],
    ['Computer Hardware', 'hardware']
  ],
  'OT/ICS': [
    ['Industrial Control Systems', 'ics', 'industrial control system', 'industrial control systems', 'industrial control'],
    'SCADA',
    ['Operational Technology (OT)', 'operational technology', 'ot security', 'ot'],
    ['Critical Infrastructure Protection', 'critical infrastructure'],
    ['IEC 62443', 'iec 62443', '62443'],
    ['Programmable Logic Controller (PLC)', 'plc', 'plcs', 'programmable logic controller'],
    'Modbus', 'DNP3',
    ['NERC CIP', 'nerc cip', 'nerc'],
    ['Embedded Systems', 'embedded'],
    'Firmware',
    ['Microcontrollers', 'microcontroller', 'microcontrollers'],
    'Arduino',
    ['Industrial Automation', 'industrial automation'],
    ['Industrial Cybersecurity', 'industrial cybersecurity', 'industrial cyber security', 'industrial security']
  ],
  'GRC & Leadership': [
    'Risk Management',
    ['Risk Assessment', 'risk assessment', 'risk assessments'],
    'Risk Analysis',
    ['Governance, Risk Management, and Compliance (GRC)', 'grc', 'governance risk'],
    ['IT Governance', 'governance'],
    ['IT Audit', 'audit', 'audits'],
    ['Security Audits', 'security audit', 'security audits', 'auditing'],
    ['Regulatory Compliance', 'compliance', 'regulatory'],
    ['Security Policy', 'security policy', 'security policies'],
    ['Policy Development', 'policy development', 'policies'],
    ['ISO 27001', 'iso 27001', 'iso iec 27001', '27001'],
    ['Information Security Management System (ISMS)', 'isms'],
    ['NIST Cybersecurity Framework', 'nist csf', 'cybersecurity framework', 'nist'],
    ['NIST 800-53', '800 53'],
    ['CIS Controls', 'critical controls', 'cis controls', 'critical security controls', 'cis'],
    ['General Data Protection Regulation (GDPR)', 'gdpr', 'general data protection regulation'],
    'NIS2',
    'HIPAA',
    ['PCI DSS', 'pci'],
    ['Data Privacy', 'privacy'],
    'Data Protection',
    ['Cyber Law', 'law', 'legal', 'legislation', 'cyber law', 'laws'],
    ['Project Management', 'project management', 'project manager', 'pmbok', 'projects'],
    ['Program Management', 'program management', 'security program', 'security programme', 'security programs'],
    ['Information Security Management', 'security management', 'security manager', 'security leadership'],
    'Strategic Planning',
    ['Security Strategy', 'security strategy', 'strategy', 'strategies'],
    ['Leadership', 'leadership', 'leaders', 'leading'],
    ['Stakeholder Management', 'stakeholder management', 'stakeholders', 'stakeholder'],
    ['Budgeting', 'budget', 'budgeting'],
    ['Vendor Management', 'vendor', 'vendors', 'procurement'],
    ['Third-Party Risk Management', 'third party', 'vendor risk', 'third parties'],
    ['Supply Chain Security', 'supply chain'],
    ['Business Continuity Planning', 'business continuity', 'bcp', 'bia'],
    ['Disaster Recovery', 'disaster recovery', 'recovery plans', 'recovery planning'],
    ['Cyber Resilience', 'resilience', 'resiliency'],
    ['Security Awareness', 'security awareness', 'awareness'],
    ['Security Awareness Training', 'awareness training', 'awareness program'],
    ['Technical Training', 'training'],
    ['Curriculum Development', 'curriculum'],
    ['Teaching', 'teaching', 'education'],
    ['Mentoring', 'mentoring', 'mentor'],
    ['Tabletop Exercises', 'tabletop', 'tabletop exercises'],
    ['Cyber Range', 'cyber range', 'cyber ranges'],
    ['Security Metrics', 'metrics'],
    ['Key Performance Indicators', 'kpi', 'kpis'],
    ['Reporting', 'reporting', 'reports'],
    ['Technical Writing', 'report writing', 'technical writing', 'write reports', 'documentation'],
    ['Communication', 'communication', 'communicate', 'communications'],
    ['Quality Management', 'quality management', 'quality'],
    'Time Management',
    'Cost Management',
    ['Security Controls', 'security controls', 'controls'],
    ['Personnel Security', 'personnel security', 'personnel'],
    ['Certified Information Systems Security Professional (CISSP)', 'cissp'],
    ['Data Classification', 'classification', 'data classification'],
    ['Data Retention', 'retention', 'data retention'],
    ['Business Requirements', 'business needs', 'business requirements', 'requirements'],
    ['Enterprise Security', 'enterprise'],
    ['Security Program Development', 'building security program', 'security program development', 'building a security program']
  ],
  'Secure Development': [
    'Secure Coding',
    ['Application Security', 'application security', 'appsec'],
    'Web Application Security',
    ['OWASP', 'owasp'],
    ['OWASP Top 10', 'owasp top'],
    'API Security',
    ['Application Programming Interfaces (API)', 'api', 'apis'],
    ['REST APIs', 'rest api', 'restful'],
    ['SQL Injection', 'sql injection', 'injection attacks', 'injection', 'sqli'],
    ['Cross-site Scripting (XSS)', 'cross site scripting', 'xss'],
    ['Cross-Site Request Forgery (CSRF)', 'csrf', 'cross site request forgery'],
    'Session Management',
    'Input Validation',
    ['Secure Software Development Life Cycle (SSDLC)', 'sdlc', 'software development life cycle', 'secure development lifecycle', 'secure development'],
    ['Python (Programming Language)', 'python'],
    'PowerShell',
    ['Bash', 'bash'],
    ['Scripting', 'scripting', 'scripts'],
    'JavaScript', 'Java',
    ['SQL', 'sql'],
    'PostgreSQL', 'Git',
    'Angular', 'AJAX', 'HTML', 'JSON',
    ['Regular Expressions', 'regex', 'regular expressions'],
    ['Object-Oriented Programming (OOP)', 'object oriented'],
    'Algorithms',
    'Data Structures',
    'Design Patterns',
    'Unit Testing',
    'Software Architecture',
    ['Software Development', 'software development', 'programming'],
    'Software Engineering',
    ['Code Review', 'code review', 'source code'],
    ['Static Application Security Testing (SAST)', 'sast'],
    ['Dynamic Application Security Testing (DAST)', 'dast'],
    'Database Security',
    ['Databases', 'database', 'databases'],
    ['Mobile Application Security', 'mobile application security', 'mobile device security'],
    ['Mobile Applications', 'mobile application', 'mobile applications', 'mobile apps', 'mobile app'],
    'Web Development',
    ['Web Applications', 'web application', 'web applications'],
    'Browser Security',
    ['Apache', 'apache'],
    ['Automation', 'automation', 'automating', 'automate', 'automated'],
    ['Debugging', 'debugger', 'debugging']
  ],
  'AI Security': [
    ['AI Security', 'ai security', 'securing ai', 'ai platform', 'ai platforms', 'ai systems'],
    ['Machine Learning', 'machine learning', 'ml'],
    ['Deep Learning', 'deep learning', 'neural network', 'neural networks'],
    ['Large Language Models (LLM)', 'llm', 'llms', 'large language model', 'large language models'],
    ['Generative AI', 'generative ai', 'genai'],
    ['Artificial Intelligence (AI)', 'artificial intelligence', 'ai'],
    ['Adversarial Machine Learning', 'adversarial machine learning', 'adversarial ml', 'model evasion', 'data poisoning', 'poisoning', 'adversarial'],
    ['Prompt Engineering', 'prompt engineering', 'prompts', 'prompt'],
    ['Agentic AI', 'agentic'],
    ['AI Agents', 'ai agents', 'ai agent', 'agents'],
    ['Retrieval-Augmented Generation (RAG)', 'rag', 'retrieval augmented'],
    ['Model Context Protocol (MCP)', 'mcp', 'model context protocol'],
    ['MLOps', 'mlops', 'model deployment', 'ml pipelines'],
    'Data Science',
    ['Data Analysis', 'data analysis', 'analyze data', 'data analytics'],
    ['pandas', 'pandas'],
    ['NumPy', 'numpy'],
    ['Jupyter', 'jupyter'],
    ['Natural Language Processing (NLP)', 'nlp', 'natural language processing'],
    ['Clustering', 'clustering'],
    ['AI Risk Management', 'ai risk']
  ],
  // Generic skills: proven by almost every document, so they close every list
  'General': [
    ['Cybersecurity', 'cybersecurity', 'cyber security', 'security', 'cyber'],
    ['Information Security', 'information security', 'infosec', 'security'],
    ['Computer Security', 'computer security', 'security'],
    ['Security Analysis', 'security analysis', 'analysis'],
    ['Analytical Skills', 'analysis', 'analyze', 'analyzing', 'analytical'],
    ['Problem Solving', 'problem solving', 'solve', 'problems'],
    ['Troubleshooting', 'troubleshooting', 'troubleshoot'],
    ['Technical Documentation', 'documentation', 'document', 'documenting'],
    ['Research', 'research'],
    ['Information Technology', 'information technology', 'technology', 'technologies'],
    ['Computer Science', 'computer science', 'computer', 'computers'],
    ['Security Best Practices', 'best practices'],
    ['Threat & Vulnerability Management', 'threats', 'vulnerabilities', 'vulnerability'],
    ['Risk Mitigation', 'mitigation', 'mitigate', 'mitigating'],
    ['Security Assessments', 'security assessment', 'assessment', 'assess', 'assessing'],
    ['Cyber Attacks', 'attacks', 'attack', 'attackers'],
    ['Information Assurance', 'information assurance', 'assurance', 'giac'],
    ['Security Engineering', 'security engineering', 'engineering', 'engineer'],
    ['Data Security', 'data security', 'data'],
    ['Systems Security', 'systems security', 'systems'],
    ['Security Tools', 'security tools', 'tools'],
    ['Host Security', 'host security', 'host', 'hosts'],
    ['IT Operations', 'operations'],
    ['Security Implementation', 'implementation', 'implement', 'implementing']
  ]
};

// ---------------------------------------------------------------------------
const norm = t => E.extractTokensAndPhrases(t).rawText;   // the engine's own text normalisation
const has = (raw, pat) => { const s = ' ' + raw + ' '; return s.includes(' ' + pat + ' ') || s.includes(' ' + pat + 's '); };
const slug = l => l.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Documents: same text as the engine's corpus index
const certs = E.uniqueCatalog(giac);
const docs = certs.map(c => ({
  code: c.code,
  raw: norm([c.title, c.intro || '', (c.areas || []).join('. '), (c.objectives || []).map(o => o.topic + ': ' + o.outcome).join(' ')].join(' '))
})).concat(Object.values(degrees).map(d => ({
  code: d.code,
  raw: norm([d.title, d.summary || '', (d.courses || []).join(' '), (d.keywords || []).join(' , ')].join(' '))
})));

const entries = [];
for (const [category, list] of Object.entries(VOCAB)) {
  for (const e of list) {
    const label = Array.isArray(e) ? e[0] : e;
    const patterns = Array.from(new Set((Array.isArray(e) ? e.slice(1) : [label]).map(norm).filter(Boolean)));
    entries.push({ id: slug(label), label, category, patterns });
  }
}
const dupIds = entries.map(e => e.id).filter((id, i, a) => a.indexOf(id) !== i);
if (dupIds.length) throw new Error('Duplicate labels: ' + dupIds.join(', '));

const unproven = [];
const kept = [];
for (const e of entries) {
  e.sources = docs.filter(d => e.patterns.some(p => has(d.raw, p))).map(d => d.code);
  if (!e.sources.length) { unproven.push(e.label); continue; }
  e.idf = Math.log(1 + docs.length / (e.sources.length + 1));
  kept.push(e);
}
// Rarest (most specific) first
kept.sort((a, b) => b.idf - a.idf || a.label.localeCompare(b.label));
const skills = kept.map(({ id, label, category, patterns, sources }) => ({ id, label, category, patterns, sources }));

// Per demo candidate (certifications only)
const perCandidate = Object.entries(samples).map(([id, p]) => {
  const codes = new Set((p.certifications || []).map(c => c.code));
  const n = skills.filter(s => s.sources.some(c => codes.has(c))).length;
  return [p.name, codes.size, n];
});
const thinCerts = certs.map(c => [c.code, skills.filter(s => s.sources.includes(c.code)).length]).sort((a, b) => a[1] - b[1]).slice(0, 6);

console.log(`Vocabulary ${entries.length} -> ${skills.length} provable skills (${unproven.length} found in no document)`);
console.log('Candidates (certifications only): ' + perCandidate.map(([n, c, k]) => `${n} ${c} certs -> ${k} skills, shows ${Math.min(k, MAX_PER_CANDIDATE)}`).join(' | '));
console.log('Certifications with the fewest skills: ' + thinCerts.map(x => x.join(' ')).join(', '));
console.log('Not found in any document: ' + unproven.join(', '));
console.log('Most specific: ' + skills.slice(0, 8).map(s => s.label).join(', ') + ' ... most generic: ' + skills.slice(-6).map(s => s.label).join(', '));

if (process.argv.includes('--check')) process.exit(0);

fs.writeFileSync(path.join(ROOT, 'data/skills.json'), JSON.stringify(skills, null, 1) + '\n');
fs.writeFileSync(path.join(ROOT, 'data/skills.js'), 'window.SKILLS_DATA = ' + JSON.stringify(skills) + ';\n');

const md = [];
md.push('# Skills (LinkedIn)');
md.push('');
md.push('Generated by `CyberProfilV2/tools/build_skills.js` into `data/skills.json` / `data/skills.js`. The app never rebuilds the vocabulary.');
md.push('');
md.push('## What it is');
md.push('');
md.push(`Every candidate gets **up to ${MAX_PER_CANDIDATE} LinkedIn skills** (LinkedIn's limit per profile), ready to copy-paste. A skill is **proven**, not declared: the candidate has it when one of his active certifications or ticked degrees contains one of its patterns. The number next to it is how many of his documents prove it.`);
md.push('');
md.push('The list goes **from the most specific skill to the most generic one**: rare skills (proven by few documents in the whole catalogue) first, then common ones, and finally generic ones that every candidate has ("Cybersecurity", "Information Security"…). Rarity uses the engine\'s IDF formula, log(1 + N / (documents + 1)): the same principle as the scoring, where a rare word weighs more than a common one. The list is cut at 100.');
md.push('');
md.push('Comparing candidates is the job of ECSF and NICE; the skills are for the candidate\'s LinkedIn profile.');
md.push('');
md.push('## Method');
md.push('');
md.push(`1. **Vocabulary**: ${entries.length} LinkedIn skill names, chosen from the terms found in the GIAC exam objectives and the degree programmes (tools, techniques, domains). Each one lists its patterns, the variants that mean it in those texts.`);
md.push(`2. **Provable only**: a skill found in no document is dropped (${unproven.length}): ${unproven.join(', ') || 'none'}.`);
md.push(`3. **Order**: from the rarest to the most common. ${skills.length} skills remain.`);
md.push('4. **Labels**: spelled as LinkedIn shows them, from our knowledge of LinkedIn\'s list. LinkedIn does not publish its list (its skills API is reserved to partners), so check a label in LinkedIn\'s "Add skill" field if in doubt.');
md.push('');
md.push('## Demo candidates (certifications only)');
md.push('');
md.push('| Candidate | Certifications | Proven skills | Shown |');
md.push('|---|---|---|---|');
for (const [n, c, k] of perCandidate) md.push(`| ${n} | ${c} | ${k} | ${Math.min(k, MAX_PER_CANDIDATE)} |`);
md.push('');
md.push('## Vocabulary, most specific first');
md.push('');
md.push('| # | Skill | Category | Documents |');
md.push('|---|---|---|---|');
skills.forEach((s, i) => md.push(`| ${i + 1} | ${s.label} | ${s.category} | ${s.sources.length} |`));
md.push('');
fs.writeFileSync(path.join(ROOT, '..', 'docs/skills.md'), md.join('\n'));
console.log('\nWrote data/skills.json, data/skills.js, docs/skills.md');
