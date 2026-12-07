/**
 * CyberProfile - Hybrid Dual-Framework Engine (ENISA ECSF & NIST NICE)
 * Deterministic semantic and fuzzy matcher between GIAC certifications, Academic Degrees,
 * and European Cybersecurity Skills Framework (ECSF) & NIST NICE Cybersecurity Workforce Framework.
 */

(function (global) {
  'use strict';

  // --- 1. STOPWORDS & CYBERSECURITY-AWARE FILTER ---
  const STOPWORDS = new Set([
    'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren',
    'arent', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but',
    'by', 'can', 'cannot', 'could', 'couldnt', 'did', 'didnt', 'do', 'does', 'doesnt', 'doing', 'dont',
    'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadnt', 'has', 'hasnt', 'have',
    'havent', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'i',
    'if', 'in', 'into', 'is', 'isnt', 'it', 'its', 'itself', 'just', 'me', 'more', 'most', 'mustnt',
    'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought',
    'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'she', 'should', 'shouldnt', 'so', 'some',
    'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these',
    'they', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasnt',
    'we', 'were', 'werent', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'with',
    'wont', 'would', 'wouldnt', 'you', 'your', 'yours', 'yourself', 'yourselves',
    // Domain generic filler words
    'candidate', 'demonstrate', 'ability', 'able', 'knowledge', 'understanding', 'relate', 'related',
    'relates', 'relating', 'provide', 'provides', 'providing', 'provided', 'support', 'supports',
    'supporting', 'supported', 'use', 'uses', 'using', 'used', 'based', 'include', 'includes',
    'including', 'included', 'such', 'across', 'within', 'well', 'also', 'per', 'various', 'manner',
    'ensure', 'ensures', 'ensuring', 'ensured', 'manage', 'manages', 'managing', 'managed',
    'apply', 'applies', 'applying', 'applied', 'perform', 'performs', 'performing', 'performed',
    'aspect', 'aspects', 'level', 'levels', 'high', 'general', 'overall', 'following', 'outcome',
    'statement', 'statements', 'topics', 'topic'
  ]);

  // Generic cybersecurity words that appear everywhere; they alone do not constitute a specific match
  const DOMAIN_GENERIC = new Set([
    'data', 'information', 'organisation', 'organization', 'system', 'systems', 'activities',
    'activity', 'document', 'documents', 'documentation', 'process', 'processes', 'processing',
    'conduct', 'conducting', 'assist', 'assisting', 'contribute', 'contributing', 'cooperate',
    'cooperating', 'develop', 'developing', 'development', 'maintain', 'maintaining', 'propose',
    'proposing', 'monitor', 'monitoring', 'implement', 'implementing', 'identify', 'identifying',
    'manage', 'managing', 'ensure', 'ensuring', 'enforce', 'enforcing', 'review', 'reviewing',
    'report', 'reporting', 'present', 'presenting', 'share', 'sharing', 'cybersecurity', 'security',
    'cyber', 'action', 'actions', 'point', 'points', 'stakeholder', 'stakeholders', 'handle', 'handling',
    'field', 'fields', 'item', 'items', 'part', 'parts', 'matter', 'matters', 'state', 'states'
  ]);

  // British / American normalizations
  const SPELLING_MAP = {
    'organisation': 'organization',
    'organisations': 'organizations',
    'organisational': 'organizational',
    'analyse': 'analyze',
    'analyses': 'analyzes',
    'analysed': 'analyzed',
    'analysing': 'analyzing',
    'defence': 'defense',
    'defences': 'defenses',
    'defencing': 'defending',
    'behaviour': 'behavior',
    'behaviours': 'behaviors',
    'practise': 'practice',
    'practises': 'practices',
    'programme': 'program',
    'programmes': 'programs',
    'authorisation': 'authorization',
    'authorisations': 'authorizations',
    'prioritise': 'prioritize',
    'prioritises': 'prioritizes',
    'prioritised': 'prioritized',
    'categorise': 'categorize',
    'categorises': 'categorizes',
    'specialise': 'specialize',
    'specialised': 'specialized',
    'licence': 'license',
    'licences': 'licenses'
  };

  // --- 2. PORTER STEMMER ALGORITHM (Clean pure JS) ---
  const step2list = {
    'ational': 'ate', 'tional': 'tion', 'enci': 'ence', 'anci': 'ance',
    'izer': 'ize', 'bli': 'ble', 'alli': 'al', 'entli': 'ent', 'eli': 'e',
    'ousli': 'ous', 'ization': 'ize', 'ation': 'ate', 'ator': 'ate',
    'alism': 'al', 'iveness': 'ive', 'fulness': 'ful', 'ousness': 'ous',
    'aliti': 'al', 'iviti': 'ive', 'biliti': 'ble', 'logi': 'log'
  };

  const step3list = {
    'icate': 'ic', 'ative': '', 'alize': 'al', 'iciti': 'ic',
    'ical': 'ic', 'ful': '', 'ness': ''
  };

  const c = '[^aeiou]';          // consonant
  const v = '[aeiouy]';          // vowel
  const C = c + '[^aeiouy]*';    // consonant sequence
  const V = v + '[aeiou]*';      // vowel sequence

  const mgr0 = '^(' + C + ')?' + V + C;               // [C]VC... is m>0
  const meq1 = '^(' + C + ')?' + V + C + '(' + V + ')?$';  // [C]VC[V] is m=1
  const mgr1 = '^(' + C + ')?' + V + C + V + C;       // [C]VCVC... is m>1
  const s_v = '^(' + C + ')?' + v;                   // vowel in stem

  function stemWord(w) {
    let stem;
    let suffix;
    let firstch;

    if (w.length < 3) return w;

    firstch = w.substr(0, 1);
    if (firstch === 'y') {
      w = firstch.toUpperCase() + w.substr(1);
    }

    // Step 1a
    let re = /^(.+?)(ss|i)es$/;
    let re2 = /^(.+?)([^s])s$/;

    if (re.test(w)) {
      w = w.replace(re, '$1$2');
    } else if (re2.test(w)) {
      w = w.replace(re2, '$1$2');
    }

    // Step 1b
    re = /^(.+?)eed$/;
    re2 = /^(.+?)(ed|ing)$/;
    if (re.test(w)) {
      let fp = re.exec(w);
      re = new RegExp(mgr0);
      if (re.test(fp[1])) {
        re = /.$/;
        w = w.replace(re, '');
      }
    } else if (re2.test(w)) {
      let fp = re2.exec(w);
      stem = fp[1];
      re2 = new RegExp(s_v);
      if (re2.test(stem)) {
        w = stem;
        re2 = /(at|bl|iz)$/;
        if (re2.test(w)) {
          w = w + 'e';
        } else {
          re2 = new RegExp('([^aeiouylsz])\\1$');
          if (re2.test(w)) {
            re = /.$/;
            w = w.replace(re, '');
          } else {
            re2 = new RegExp('^' + C + v + '[^aeiouwxy]$');
            if (re2.test(w)) {
              w = w + 'e';
            }
          }
        }
      }
    }

    // Step 1c
    re = /^(.+?)y$/;
    if (re.test(w)) {
      let fp = re.exec(w);
      stem = fp[1];
      re = new RegExp(s_v);
      if (re.test(stem)) {
        w = stem + 'i';
      }
    }

    // Step 2
    re = /^(.+?)(ational|tional|enci|anci|izer|bli|alli|entli|eli|ousli|ization|ation|ator|alism|iveness|fulness|ousness|aliti|iviti|biliti|logi)$/;
    if (re.test(w)) {
      let fp = re.exec(w);
      stem = fp[1];
      suffix = fp[2];
      re = new RegExp(mgr0);
      if (re.test(stem)) {
        w = stem + step2list[suffix];
      }
    }

    // Step 3
    re = /^(.+?)(icate|ative|alize|iciti|ical|ful|ness)$/;
    if (re.test(w)) {
      let fp = re.exec(w);
      stem = fp[1];
      suffix = fp[2];
      re = new RegExp(mgr0);
      if (re.test(stem)) {
        w = stem + step3list[suffix];
      }
    }

    // Step 4
    re = /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/;
    re2 = /^(.+?)(s|t)(ion)$/;
    if (re.test(w)) {
      let fp = re.exec(w);
      stem = fp[1];
      re = new RegExp(mgr1);
      if (re.test(stem)) {
        w = stem;
      }
    } else if (re2.test(w)) {
      let fp = re2.exec(w);
      stem = fp[1] + fp[2];
      re2 = new RegExp(mgr1);
      if (re2.test(stem)) {
        w = stem;
      }
    }

    // Step 5
    re = /^(.+?)e$/;
    if (re.test(w)) {
      let fp = re.exec(w);
      stem = fp[1];
      re = new RegExp(mgr1);
      re2 = new RegExp(meq1);
      let re3 = new RegExp('^' + C + v + '[^aeiouwxy]$');
      if (re.test(stem) || (re2.test(stem) && !(re3.test(stem)))) {
        w = stem;
      }
    }

    re = /ll$/;
    re2 = new RegExp(mgr1);
    if (re.test(w) && re2.test(w)) {
      re = /.$/;
      w = w.replace(re, '');
    }

    if (firstch === 'y') {
      w = firstch.toLowerCase() + w.substr(1);
    }

    return w;
  }

  // --- 3. LEVENSHTEIN DISTANCE FOR FUZZY MATCHING ---
  function levenshteinDistance(s1, s2) {
    if (s1 === s2) return 0;
    if (s1.length === 0) return s2.length;
    if (s2.length === 0) return s1.length;

    let v0 = new Array(s2.length + 1);
    let v1 = new Array(s2.length + 1);

    for (let i = 0; i <= s2.length; i++) v0[i] = i;

    for (let i = 0; i < s1.length; i++) {
      v1[0] = i + 1;
      for (let j = 0; j < s2.length; j++) {
        const cost = (s1[i] === s2[j]) ? 0 : 1;
        v1[j + 1] = Math.min(v1[j] + 1, v0[j + 1] + 1, v0[j] + cost);
      }
      for (let j = 0; j <= s2.length; j++) v0[j] = v1[j];
    }
    return v1[s2.length];
  }

  // --- 4. DOMAIN-SPECIFIC CYBERSECURITY THESAURUS ---
  const DEFAULT_THESAURUS = {
    ciso: ['ciso', 'chief information security officer', 'security director', 'head of security', 'information security manager', 'infosec manager', 'security leader'],
    governance: ['governance', 'grc', 'isms', 'iso 27001', 'iso27001', 'nist csf', 'policy', 'policies', 'strategy', 'strategic', 'compliance', 'standards'],
    audit: ['audit', 'auditing', 'auditor', 'inspection', 'assessment', 'review', 'compliance assessment', 'controls assessment'],
    risk: ['risk', 'risks', 'risk management', 'risk assessment', 'risk analysis', 'threat modeling', 'risk treatment', 'risk mitigation', 'appetite', 'impact analysis', 'bia'],
    pentest: ['penetration testing', 'penetration test', 'penetration tester', 'pentest', 'pentesting', 'pentester', 'ethical hacking', 'ethical hacker', 'red team', 'red teaming', 'offensive operations', 'exploit', 'exploitation'],
    exploit: ['exploit', 'exploits', 'exploitation', 'payload', 'payloads', 'proof of concept', 'poc', 'zero day', 'vulnerability exploitation', 'shellcode'],
    vulnerability: ['vulnerability', 'vulnerabilities', 'flaw', 'flaws', 'weakness', 'weaknesses', 'cve', 'bug', 'misconfiguration', 'exposure'],
    redteam: ['red team', 'red teaming', 'adversary simulation', 'adversary emulation', 'purple team', 'offensive security', 'attack simulation'],
    webapp: ['web application', 'web app', 'owasp', 'injection', 'xss', 'sql injection', 'sqli', 'csrf', 'ssrf', 'api security', 'rest api', 'web security'],
    privilege: ['privilege escalation', 'privesc', 'privilege', 'privileges', 'credential access', 'lateral movement', 'pass the hash', 'kerberoasting', 'token manipulation'],
    recon: ['reconnaissance', 'recon', 'scanning', 'osint', 'open source intelligence', 'footprinting', 'enumeration', 'discovery', 'nmap'],
    ir: ['incident response', 'incident responder', 'incident handling', 'incident handler', 'ir', 'dfir', 'csirt', 'cert', 'soc', 'incident management', 'containment', 'eradication', 'triage', 'incident lifecycle'],
    incident: ['incident', 'incidents', 'breach', 'breaches', 'compromise', 'intrusion', 'intrusions', 'security event', 'security incident'],
    forensics: ['forensic', 'forensics', 'digital forensics', 'forensics investigator', 'dfir', 'artifact', 'artifacts', 'evidence acquisition', 'chain of custody', 'disk forensics', 'memory forensics', 'timeline analysis', 'triage'],
    evidence: ['evidence', 'chain of custody', 'acquisition', 'disk image', 'pcap', 'packet capture', 'memory dump', 'log analysis', 'artifact'],
    malware: ['malware', 'ransomware', 'trojan', 'rootkit', 'spyware', 'worm', 'virus', 'reverse engineering', 'disassembly', 'malicious code', 'payload'],
    threatintel: ['threat intelligence', 'cyber threat intelligence', 'cti', 'threat intel', 'threat actor', 'threat actors', 'apt', 'advanced persistent threat', 'ttps', 'tactics techniques and procedures', 'kill chain', 'mitre att ck', 'mitre att&ck', 'indicators of compromise', 'ioc', 'iocs', 'threat hunting', 'campaign analysis'],
    architecture: ['architecture', 'architect', 'architectural', 'design', 'security architecture', 'secure design', 'blueprinting', 'defense in depth', 'system design'],
    engineering: ['engineering', 'engineer', 'implementer', 'implementation', 'deployment', 'hardening', 'configuration', 'integration', 'build'],
    defense: ['defense', 'defending', 'defensive', 'protection', 'protective', 'blue team', 'countermeasure', 'countermeasures', 'mitigation'],
    network: ['network', 'networks', 'networking', 'tcp ip', 'firewall', 'firewalls', 'ids', 'ips', 'router', 'switch', 'vpn', 'segmentation', 'packet analysis', 'wireshark'],
    monitoring: ['monitoring', 'detection', 'siem', 'soc', 'telemetry', 'logging', 'log analysis', 'edr', 'xdr', 'alerting', 'threat detection', 'continuous monitoring'],
    identity: ['identity', 'iam', 'access control', 'authentication', 'authorization', 'mfa', 'multi factor', 'sso', 'least privilege', 'rbac', 'active directory', 'kerberos', 'ldap'],
    cloud: ['cloud', 'aws', 'azure', 'gcp', 'saas', 'paas', 'iaas', 'serverless', 'container', 'containers', 'docker', 'kubernetes', 'k8s', 'cloud security'],
    devsecops: ['devsecops', 'devops', 'ci cd', 'pipeline', 'secure coding', 'code review', 'sast', 'dast', 'software development lifecycle', 'sdlc', 'automation', 'scripting'],
    cryptography: ['cryptography', 'cryptographic', 'encryption', 'decryption', 'tls', 'ssl', 'pki', 'public key infrastructure', 'certificates', 'hash', 'hashing', 'cipher'],
    legal: ['legal', 'law', 'laws', 'legislation', 'legislative', 'statutory', 'regulatory', 'jurisdiction', 'liability', 'court'],
    privacy: ['privacy', 'data protection', 'gdpr', 'dpo', 'data protection officer', 'personally identifiable information', 'pii', 'consent', 'data subject', 'processing'],
    training: ['training', 'trainer', 'education', 'educator', 'awareness', 'curriculum', 'learning', 'instruction', 'pedagogy', 'mentoring', 'workshops', 'skills development'],
    research: ['research', 'researcher', 'scientific', 'investigation', 'experimentation', 'innovation', 'academic', 'publications', 'state of the art'],
    ai: ['ai', 'artificial intelligence', 'machine learning', 'ml', 'deep learning', 'neural network', 'llm', 'large language model', 'genai', 'adversarial machine learning', 'model evasion', 'data poisoning'],
    ot: ['operational technology', 'ot', 'scada', 'plc', 'ics', 'industrial control', 'modbus', 'opc ua', 'iec 62443', 'purdue model', 'critical infrastructure']
  };

  // Build inverted index for fast synonyms expansion
  const SYN_CACHE = new WeakMap();
  function buildSynonymLookup(thesaurus) {
    if (thesaurus && typeof thesaurus === 'object') {
      if (!SYN_CACHE.has(thesaurus)) SYN_CACHE.set(thesaurus, buildSynonymLookupUncached(thesaurus));
      return SYN_CACHE.get(thesaurus);
    }
    return buildSynonymLookupUncached(thesaurus);
  }

  function buildSynonymLookupUncached(thesaurus) {
    const lookup = {};
    for (const [canonical, terms] of Object.entries(thesaurus)) {
      for (const term of terms) {
        const clean = term.toLowerCase().trim();
        if (!lookup[clean]) lookup[clean] = new Set();
        for (const t of terms) {
          lookup[clean].add(t.toLowerCase().trim());
        }
      }
    }
    return lookup;
  }

  // --- 5. TOKENIZER & PHRASE EXTRACTOR ---
  function normalizeWord(rawWord) {
    let w = rawWord.toLowerCase().trim();
    if (SPELLING_MAP[w]) w = SPELLING_MAP[w];
    return w;
  }

  function extractTokensAndPhrases(text, ignoredKeywordsSet) {
    if (!text || typeof text !== 'string') return { tokens: [], phrases: [], stems: [] };

    const clean = text.toLowerCase()
      .replace(/[\/\-_]/g, ' ')
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const rawWords = clean.split(' ').filter(w => w.length >= 2);
    const tokens = [];
    const stems = [];

    for (const raw of rawWords) {
      const norm = normalizeWord(raw);
      const isIgnored = ignoredKeywordsSet && ignoredKeywordsSet.has(norm);
      if (!STOPWORDS.has(norm) && !isIgnored && isNaN(norm) && norm.length >= 3) {
        tokens.push(norm);
        stems.push(stemWord(norm));
      }
    }

    // Extract bigrams & trigrams
    const phrases = [];
    for (let i = 0; i < rawWords.length - 1; i++) {
      const w1 = normalizeWord(rawWords[i]);
      const w2 = normalizeWord(rawWords[i + 1]);
      if (ignoredKeywordsSet && (ignoredKeywordsSet.has(w1) || ignoredKeywordsSet.has(w2))) continue;
      const bi = `${w1} ${w2}`;
      phrases.push(bi);
      if (i < rawWords.length - 2) {
        const w3 = normalizeWord(rawWords[i + 2]);
        if (ignoredKeywordsSet && ignoredKeywordsSet.has(w3)) continue;
        phrases.push(`${w1} ${w2} ${w3}`);
      }
    }

    return { tokens, phrases, stems, rawText: clean };
  }

  // --- 6. INDEX PRACTITIONER CORPUS (CERTS + DEGREES) ---
  // V2: indexed documents are reused across evaluations (same text + same ignored words)
  const INDEX_CACHE = new Map();
  function indexCorpus(activeCerts, activeDegreeIds, giacCatalog, academicDegreesData, ignoredKeywordsSet) {
    const ignoredSig = Array.from(ignoredKeywordsSet || []).sort().join(',');
    const reuse = [];
    const certsToIndex = [];
    for (const cert of (activeCerts || [])) {
      const code = (cert.code || '').toUpperCase();
      const title = cert.title || ((giacCatalog && giacCatalog[code]) || {}).title || code;
      const hit = INDEX_CACHE.get(ignoredSig + '|cert:' + code + ':' + title);
      if (hit) reuse.push(hit); else certsToIndex.push(cert);
    }
    const degsToIndex = [];
    for (const id of (activeDegreeIds || [])) {
      const deg = academicDegreesData && academicDegreesData[id];
      const hit = deg && INDEX_CACHE.get(ignoredSig + '|deg:' + deg.code);
      if (hit) reuse.push(hit); else degsToIndex.push(id);
    }
    const fresh = indexCorpusUncached(certsToIndex, degsToIndex, giacCatalog, academicDegreesData, ignoredKeywordsSet);
    for (const d of fresh) INDEX_CACHE.set(ignoredSig + '|' + d.key, d);
    // keep the caller's order: certifications first, then degrees
    const all = reuse.concat(fresh);
    return all.filter(d => d.type !== 'academic_degree').concat(all.filter(d => d.type === 'academic_degree'));
  }

  function indexCorpusUncached(activeCerts, activeDegreeIds, giacCatalog, academicDegreesData, ignoredKeywordsSet) {
    const indexed = [];

    // 1. Index GIAC Certifications
    if (Array.isArray(activeCerts)) {
      for (const cert of activeCerts) {
        const code = (cert.code || '').toUpperCase();
        const fullCert = (giacCatalog && giacCatalog[code]) || {};
        const title = cert.title || fullCert.title || code;

        const sections = [];
        if (fullCert.intro) sections.push({ name: 'Overview', text: fullCert.intro });
        if (Array.isArray(fullCert.areas)) {
          sections.push({ name: 'Areas Covered', text: fullCert.areas.join('. ') });
        }
        if (Array.isArray(fullCert.objectives)) {
          for (const obj of fullCert.objectives) {
            sections.push({ name: obj.topic || 'Objective', text: `${obj.topic}: ${obj.outcome}` });
          }
        }
        if (sections.length === 0) {
          sections.push({ name: 'Title', text: title });
        }

        const combinedText = [title, sections.map(s => s.text).join(' ')].join(' ');
        const parsed = extractTokensAndPhrases(combinedText, ignoredKeywordsSet);

        const tokenSet = new Set(parsed.tokens);
        const stemSet = new Set(parsed.stems);
        const phraseSet = new Set(parsed.phrases);

        const tokensByFirstChar = {};
        for (const tok of tokenSet) {
          const fc = tok[0];
          if (!tokensByFirstChar[fc]) tokensByFirstChar[fc] = [];
          tokensByFirstChar[fc].push(tok);
        }

        indexed.push({
          key: 'cert:' + code + ':' + title,
          type: 'certification',
          code,
          title,
          slug: fullCert.slug || cert.slug || '',
          badgeUrl: cert.badge_url || fullCert.badge_url || '',
          obtained: cert.obtained || '',
          expiry: cert.expiry || '',
          analystNumber: cert.analyst_number || '',
          courseUrl: fullCert.course_url || '',
          tokenSet,
          stemSet,
          phraseSet,
          tokensByFirstChar,
          rawText: parsed.rawText,
          sections
        });
      }
    }

    // 2. Index Academic Degrees
    if (Array.isArray(activeDegreeIds) && academicDegreesData) {
      for (const degId of activeDegreeIds) {
        const deg = academicDegreesData[degId];
        if (!deg) continue;

        const sections = [];
        sections.push({ name: 'Degree Summary', text: deg.summary || '' });
        if (Array.isArray(deg.courses)) {
          for (const c of deg.courses) {
            sections.push({ name: 'Coursework', text: c });
          }
        }
        if (Array.isArray(deg.keywords)) {
          sections.push({ name: 'Core Focus Areas', text: deg.keywords.join(', ') });
        }

        const combinedText = [deg.title, deg.summary || '', (deg.courses || []).join(' '), (deg.keywords || []).join(' ')].join(' ');
        const parsed = extractTokensAndPhrases(combinedText, ignoredKeywordsSet);

        const tokenSet = new Set(parsed.tokens);
        const stemSet = new Set(parsed.stems);
        const phraseSet = new Set(parsed.phrases);

        const tokensByFirstChar = {};
        for (const tok of tokenSet) {
          const fc = tok[0];
          if (!tokensByFirstChar[fc]) tokensByFirstChar[fc] = [];
          tokensByFirstChar[fc].push(tok);
        }

        indexed.push({
          key: 'deg:' + deg.code,
          type: 'academic_degree',
          code: deg.code,
          title: deg.title,
          badgeUrl: deg.badge || '🎓 Degree',
          institution: deg.institution,
          level: deg.level,
          courseUrl: deg.url,
          tokenSet,
          stemSet,
          phraseSet,
          tokensByFirstChar,
          rawText: parsed.rawText,
          sections
        });
      }
    }

    return indexed;
  }

  // Legacy alias
  function indexCertifications(activeCerts, giacCatalog) {
    return indexCorpus(activeCerts, [], giacCatalog, null, null);
  }

  // V2: substring lookups in a document's full text were the main cost of an
  // evaluation (same phrases searched thousands of times) -> memoised per doc.
  function docIncludes(doc, needle) {
    // Up to 3 words: the document's bigram/trigram index is exact and avoids
    // false hits inside words ("data" in "metadata"). Longer: memoised scan.
    const s1 = needle.indexOf(' ');
    const s3 = s1 === -1 ? -1 : needle.indexOf(' ', needle.indexOf(' ', s1 + 1) + 1);
    if (s3 === -1 && doc.phraseSet) return doc.phraseSet.has(needle);
    if (!doc.includesCache) doc.includesCache = new Map();
    let r = doc.includesCache.get(needle);
    if (r === undefined) {
      r = doc.rawText.includes(needle);
      doc.includesCache.set(needle, r);
    }
    return r;
  }

  // --- 7. MATCH SINGLE ITEM AGAINST CORPUS ---
  // V2 PERFORMANCE: "statement X against document D" never changes for a given
  // set of matching options, so it is memoised. Re-evaluating after ticking a
  // degree only computes the new document; revisiting a candidate, simulating a
  // certification or recomputing the ranking reuses previous work.
  // The key includes every option that changes matching (cacheSig).
  // MATCH_CACHE: sig -> { items: Map(text -> prepared), docs: Map(docKey -> Map(text -> result|null)) }
  const MATCH_CACHE = new Map();
  const CACHE_LIMIT = 400000;
  let cachedEntries = 0;
  function cacheFor(sig) {
    let c = MATCH_CACHE.get(sig);
    if (!c) { c = { items: new Map(), docs: new Map() }; MATCH_CACHE.set(sig, c); }
    return c;
  }
  const thesaurusIds = new WeakMap();
  let nextThesaurusId = 1;

  function matchCacheSig(o, thesaurus, ignoredSet) {
    let tid = 'none';
    if (thesaurus && typeof thesaurus === 'object') {
      if (!thesaurusIds.has(thesaurus)) thesaurusIds.set(thesaurus, nextThesaurusId++);
      tid = thesaurusIds.get(thesaurus);
    }
    return [o.enableSynonyms ? 1 : 0, o.enableStemming ? 1 : 0, o.enableFuzzy ? 1 : 0, tid,
      Array.from(ignoredSet || []).sort().join(',')].join('|');
  }

  function prepareItem(itemText, synonymLookup, opts) {
    const cache = opts.cacheSig ? cacheFor(opts.cacheSig).items : null;
    if (cache && cache.has(itemText)) return cache.get(itemText);
    const parsedItem = extractTokensAndPhrases(itemText, opts.ignoredKeywordsSet);
    // Same construction as V1: an exact token overrides a synonym entry for the same word
    const termMap = new Map();
    for (let i = 0; i < parsedItem.tokens.length; i++) {
      const tok = parsedItem.tokens[i];
      termMap.set(tok, { type: 'exact', stem: parsedItem.stems[i], weight: 1.0 });
      if (opts.enableSynonyms && synonymLookup && synonymLookup[tok]) {
        for (const syn of synonymLookup[tok]) {
          if (!termMap.has(syn)) termMap.set(syn, { type: 'synonym', source: tok, stem: stemWord(syn), weight: 0.85 });
        }
      }
    }
    const prepared = { itemTokens: parsedItem.tokens, itemPhrases: parsedItem.phrases, searchTerms: Array.from(termMap.entries()) };
    if (cache) cache.set(itemText, prepared);
    return prepared;
  }

  function docMatch(doc, prepared, itemText, opts) {
    let perDoc = null;
    if (opts.cacheSig && doc.key) {
      const docs = cacheFor(opts.cacheSig).docs;
      perDoc = docs.get(doc.key);
      if (!perDoc) { perDoc = new Map(); docs.set(doc.key, perDoc); }
      const hit = perDoc.get(itemText);
      if (hit !== undefined) return hit;
    }

    let docHits = 0;
    const docMatchedWords = [];
    const docSources = new Set();
    const phrases = [];

    // 1. Multi-word phrases (higher fidelity)
    for (const phrase of prepared.itemPhrases) {
      if (phrase.length >= 6 && docIncludes(doc, phrase)) {
        phrases.push(phrase);
        docHits += 3;
        docMatchedWords.push(phrase);
      }
    }

    // 2. Individual tokens and synonyms
    for (const [term, meta] of prepared.searchTerms) {
      let isHit = false;
      if (term.includes(' ')) {
        isHit = docIncludes(doc, term);
      } else if (doc.tokenSet.has(term)) {
        isHit = true;
      } else if (opts.enableStemming && doc.stemSet.has(meta.stem)) {
        isHit = true;
      } else if (opts.enableFuzzy && term.length >= 5 && doc.tokensByFirstChar) {
        const candidates = doc.tokensByFirstChar[term[0]];
        if (candidates) {
          for (let ci = 0; ci < candidates.length; ci++) {
            const ctok = candidates[ci];
            if (Math.abs(ctok.length - term.length) <= 1 && levenshteinDistance(term, ctok) <= 1) { isHit = true; break; }
          }
        }
      }
      if (isHit) {
        docHits += (meta.weight || 1.0);
        docSources.add(meta.source || term);
        docMatchedWords.push(term);
      }
    }

    let result = null;
    if (docHits > 0) {
      let bestSnippet = null;
      for (const sec of doc.sections) {
        const lowerSec = sec.lower || (sec.lower = sec.text.toLowerCase());
        for (const w of docMatchedWords) {
          const idx = lowerSec.indexOf(w);
          if (idx !== -1) {
            const start = Math.max(0, idx - 45);
            const end = Math.min(sec.text.length, idx + w.length + 65);
            bestSnippet = {
              section: sec.name,
              snippet: (start > 0 ? '...' : '') + sec.text.substring(start, end).trim() + (end < sec.text.length ? '...' : ''),
              matchedWord: w
            };
            break;
          }
        }
        if (bestSnippet) break;
      }
      // V2: a document "corroborates" a statement when it matches a phrase or
      // at least two distinct statement terms (one generic word is not evidence).
      const corroborates = phrases.length > 0 || docSources.size >= Math.min(2, prepared.itemTokens.length);
      result = {
        docHits,
        phrases,
        sources: Array.from(docSources),
        evidence: {
          type: doc.type,
          code: doc.code,
          title: doc.title,
          hits: Math.round(docHits),
          corroborates,
          bestSnippet: bestSnippet || { section: doc.type === 'academic_degree' ? 'Degree Curriculum' : 'Certification', snippet: doc.title }
        }
      };
    }
    if (perDoc) {
      if (++cachedEntries > CACHE_LIMIT) { MATCH_CACHE.clear(); cachedEntries = 0; }
      else perDoc.set(itemText, result);
    }
    return result;
  }

  function matchItem(itemText, indexedCorpus, synonymLookup, options) {
    const opts = Object.assign({
      enableSynonyms: true,
      enableStemming: true,
      enableFuzzy: true,
      scoringModel: 'hit_count', // 'hit_count' | 'coverage' | 'weighted_tfidf'
      pointsPerMatch: 1,
      pointsPerTenPercent: 5,
      ignoredKeywordsSet: null,
      idfMap: null
    }, options);

    const prepared = prepareItem(itemText, synonymLookup, opts);
    const itemTokens = prepared.itemTokens;

    if (itemTokens.length === 0) {
      return {
        text: itemText,
        positive: false,
        score: 0,
        points: 0,
        hitCount: 0,
        coveragePercent: 0,
        matchedTokens: [],
        matchedPhrases: [],
        matchedCerts: []
      };
    }

    const matchedPhrases = new Set();
    const matchedTokens = new Set();
    const supportingEvidence = [];
    let totalHitOccurrences = 0;
    let corroboratingDocs = 0;

    for (const doc of indexedCorpus) {
      const dm = docMatch(doc, prepared, itemText, opts);
      if (!dm) continue;
      for (const ph of dm.phrases) matchedPhrases.add(ph);
      for (const t of dm.sources) matchedTokens.add(t);
      totalHitOccurrences += dm.docHits;
      if (dm.evidence.corroborates) corroboratingDocs++;
      supportingEvidence.push(dm.evidence);
    }

    const distinctItemMatched = itemTokens.filter(t => matchedTokens.has(t));
    const coveragePercent = Math.min(100, Math.round((distinctItemMatched.length / itemTokens.length) * 100));

    const specificItemTokens = itemTokens.filter(t => !DOMAIN_GENERIC.has(t));
    const specificMatched = specificItemTokens.filter(t => matchedTokens.has(t));

    // V2 "evidence" model: how much of the item's specific vocabulary is
    // covered (breadth) x how many independent documents corroborate it (depth).
    // Each term is weighted by its rarity (IDF over the GIAC catalogue):
    // matching "forensics" is worth more than matching "management".
    const breadthTokens = specificItemTokens.length > 0 ? specificItemTokens : itemTokens;
    let bwTotal = 0, bwMatched = 0;
    for (const t of breadthTokens) {
      const w = (opts.idfMap && opts.idfMap[t]) || (opts.idfMap ? opts.idfMax || 3 : 1);
      bwTotal += w;
      if (matchedTokens.has(t)) bwMatched += w;
    }
    const breadthBase = bwTotal > 0 ? bwMatched / bwTotal : 0;
    const breadth = Math.min(1, breadthBase + (matchedPhrases.size > 0 ? 0.15 : 0));
    const depth = corroboratingDocs === 0 ? 0 : Math.min(1.25, 0.35 + 0.15 * corroboratingDocs);
    const evidenceScore = Math.round(100 * breadth * depth);

    let isPositive = false;
    if (opts.scoringModel === 'evidence') {
      isPositive = evidenceScore >= 50;
    } else if (matchedPhrases.size > 0) {
      isPositive = true;
    } else if (specificItemTokens.length === 0) {
      isPositive = distinctItemMatched.length >= 2 || coveragePercent >= 50;
    } else {
      if (specificMatched.length >= 1) {
        if (specificItemTokens.length <= 2) {
          isPositive = true;
        } else {
          isPositive = specificMatched.length >= 2 || coveragePercent >= 35;
        }
      }
    }

    const rawHits = Math.round(totalHitOccurrences);
    const ppm = opts.pointsPerMatch || 1;
    const computedPoints = rawHits * ppm;

    // Thresholds per 10% (allowing scores > 100%)
    const pts10 = opts.pointsPerTenPercent || 5;
    let finalScore = 0;

    if (opts.scoringModel === 'hit_count') {
      if (isPositive) {
        // e.g. If pts10 = 5, then 50 points = 100%, 75 points = 150%
        finalScore = Math.round((computedPoints / (pts10 * 10)) * 100);
      } else {
        finalScore = 0;
      }
    } else if (opts.scoringModel === 'evidence') {
      finalScore = evidenceScore;
    } else if (opts.scoringModel === 'coverage') {
      finalScore = coveragePercent;
    } else if (opts.scoringModel === 'weighted_tfidf' && opts.idfMap) {
      let weightTotal = 0;
      let matchedWeight = 0;
      for (const tok of itemTokens) {
        const w = opts.idfMap[tok] || 1.0;
        weightTotal += w;
        if (matchedTokens.has(tok)) matchedWeight += w;
      }
      finalScore = weightTotal > 0 ? Math.round((matchedWeight / weightTotal) * 100) : 0;
    } else {
      finalScore = coveragePercent;
    }

    return {
      text: itemText,
      positive: isPositive,
      score: finalScore,
      points: computedPoints,
      hitCount: rawHits,
      coveragePercent: coveragePercent,
      breadthPercent: Math.round(breadth * 100),
      corroboratingDocs,
      matchedTokens: Array.from(matchedTokens),
      matchedPhrases: Array.from(matchedPhrases),
      matchedCerts: supportingEvidence.sort((a, b) => b.hits - a.hits)
    };
  }

  // --- 8. PRECOMPUTE IDF MAP ACROSS CORPUS ---
  const IDF_CACHE = new WeakMap();
  function computeIdfMap(giacCatalog) {
    if (!giacCatalog) return {};
    if (IDF_CACHE.has(giacCatalog)) return IDF_CACHE.get(giacCatalog);
    const idf = computeIdfMapUncached(giacCatalog);
    IDF_CACHE.set(giacCatalog, idf);
    return idf;
  }

  function computeIdfMapUncached(giacCatalog) {
    const docCount = Object.keys(giacCatalog).length;
    const df = {};

    for (const [key, cert] of Object.entries(giacCatalog)) {
      if (!cert || typeof cert !== 'object') continue;
      const allText = [
        cert.title || '',
        cert.intro || '',
        ...(cert.areas || []),
        ...(cert.objectives || []).map(o => `${o.topic} ${o.outcome}`)
      ].join(' ');

      const parsed = extractTokensAndPhrases(allText);
      const uniqueTokens = new Set(parsed.tokens);
      for (const t of uniqueTokens) {
        df[t] = (df[t] || 0) + 1;
      }
    }

    const idf = {};
    for (const [term, count] of Object.entries(df)) {
      idf[term] = Math.log(1 + (docCount / (count + 1)));
    }
    return idf;
  }

  // --- 9. EVALUATE ENISA ECSF ---
  function evaluatePractitionerECSF(practitionerProfile, ecsfData, indexedCorpus, synonymLookup, options) {
    let globalTotalItems = 0;
    let globalMatchedItems = 0;
    let globalHitSum = 0;
    let globalPointsSum = 0;

    const globalCategoryStats = {
      skills: { total: 0, matched: 0, hits: 0, points: 0 },
      tasks: { total: 0, matched: 0, hits: 0, points: 0 },
      knowledge: { total: 0, matched: 0, hits: 0, points: 0 },
      deliverables: { total: 0, matched: 0, hits: 0, points: 0 },
      titles: { total: 0, matched: 0, hits: 0, points: 0 },
      ecompetences: { total: 0, matched: 0, hits: 0, points: 0 },
      missions: { total: 0, matched: 0, hits: 0, points: 0 },
      summaries: { total: 0, matched: 0, hits: 0, points: 0 }
    };

    const evaluatedRoles = [];

    for (const role of (ecsfData.roles || [])) {
      const evalTitles = (role.alternative_titles || []).map(t => matchItem(t, indexedCorpus, synonymLookup, options));
      const evalSummary = role.summary_statement ? matchItem(role.summary_statement, indexedCorpus, synonymLookup, options) : null;
      const evalMission = role.mission ? matchItem(role.mission, indexedCorpus, synonymLookup, options) : null;
      const evalDeliverables = (role.deliverables || []).map(d => matchItem(d, indexedCorpus, synonymLookup, options));
      const evalTasks = (role.main_tasks || []).map(t => matchItem(t, indexedCorpus, synonymLookup, options));
      const evalSkills = (role.key_skills || []).map(s => matchItem(s, indexedCorpus, synonymLookup, options));
      const evalKnowledge = (role.key_knowledge || []).map(k => matchItem(k, indexedCorpus, synonymLookup, options));
      const evalECompetences = (role.ecompetences || role.e_competences || []).map(e => matchItem(typeof e === 'string' ? e : (e.text || e.title || e.code || e.id), indexedCorpus, synonymLookup, options));

      function aggregateList(list) {
        if (!list || list.length === 0) return { total: 0, matched: 0, coveragePercent: 0, avgScore: 0, totalHits: 0, totalPoints: 0 };
        const total = list.length;
        const matched = list.filter(i => i && i.positive).length;
        const coveragePercent = Math.round((matched / total) * 100);
        const avgScore = Math.round(list.reduce((acc, i) => acc + (i ? i.score : 0), 0) / total);
        const totalHits = list.reduce((acc, i) => acc + (i ? i.hitCount : 0), 0);
        const totalPoints = list.reduce((acc, i) => acc + (i ? i.points : 0), 0);
        return { total, matched, coveragePercent, avgScore, totalHits, totalPoints };
      }

      function aggregateSingle(item) {
        if (!item) return { total: 0, matched: 0, coveragePercent: 0, avgScore: 0, totalHits: 0, totalPoints: 0 };
        return {
          total: 1,
          matched: item.positive ? 1 : 0,
          coveragePercent: item.positive ? 100 : 0,
          avgScore: item.score,
          totalHits: item.hitCount,
          totalPoints: item.points
        };
      }

      const titlesAgg = aggregateList(evalTitles);
      const summaryAgg = aggregateSingle(evalSummary);
      const missionAgg = aggregateSingle(evalMission);
      const deliverablesAgg = aggregateList(evalDeliverables);
      const tasksAgg = aggregateList(evalTasks);
      const skillsAgg = aggregateList(evalSkills);
      const knowledgeAgg = aggregateList(evalKnowledge);
      const ecompAgg = aggregateList(evalECompetences);

      function updateGlobalCat(catKey, agg) {
        globalCategoryStats[catKey].total += agg.total;
        globalCategoryStats[catKey].matched += agg.matched;
        globalCategoryStats[catKey].hits += agg.totalHits;
        globalCategoryStats[catKey].points += agg.totalPoints;
      }

      updateGlobalCat('titles', titlesAgg);
      updateGlobalCat('summaries', summaryAgg);
      updateGlobalCat('missions', missionAgg);
      updateGlobalCat('deliverables', deliverablesAgg);
      updateGlobalCat('tasks', tasksAgg);
      updateGlobalCat('skills', skillsAgg);
      updateGlobalCat('knowledge', knowledgeAgg);
      updateGlobalCat('ecompetences', ecompAgg);

      const roleTotalItems = titlesAgg.total + summaryAgg.total + missionAgg.total +
        deliverablesAgg.total + tasksAgg.total + skillsAgg.total +
        knowledgeAgg.total + ecompAgg.total;

      const roleMatchedItems = titlesAgg.matched + summaryAgg.matched + missionAgg.matched +
        deliverablesAgg.matched + tasksAgg.matched + skillsAgg.matched +
        knowledgeAgg.matched + ecompAgg.matched;

      const roleTotalHits = titlesAgg.totalHits + summaryAgg.totalHits + missionAgg.totalHits +
        deliverablesAgg.totalHits + tasksAgg.totalHits + skillsAgg.totalHits +
        knowledgeAgg.totalHits + ecompAgg.totalHits;

      const roleTotalPoints = titlesAgg.totalPoints + summaryAgg.totalPoints + missionAgg.totalPoints +
        deliverablesAgg.totalPoints + tasksAgg.totalPoints + skillsAgg.totalPoints +
        knowledgeAgg.totalPoints + ecompAgg.totalPoints;

      globalTotalItems += roleTotalItems;
      globalMatchedItems += roleMatchedItems;
      globalHitSum += roleTotalHits;
      globalPointsSum += roleTotalPoints;

      const roleCoveragePercent = roleTotalItems > 0 ? Math.round((roleMatchedItems / roleTotalItems) * 100) : 0;

      const w = options.weights || {
        skills: 0.25, tasks: 0.25, knowledge: 0.20, deliverables: 0.10,
        mission: 0.10, summary: 0.05, titles: 0.025, ecompetences: 0.025
      };

      let weightedScore = 0;
      let weightSum = 0;

      function getCatMetric(agg) {
        if (options.scoringModel === 'hit_count') return agg.coveragePercent;
        return agg.avgScore;
      }

      if (skillsAgg.total > 0) { weightedScore += getCatMetric(skillsAgg) * w.skills; weightSum += w.skills; }
      if (tasksAgg.total > 0) { weightedScore += getCatMetric(tasksAgg) * w.tasks; weightSum += w.tasks; }
      if (knowledgeAgg.total > 0) { weightedScore += getCatMetric(knowledgeAgg) * w.knowledge; weightSum += w.knowledge; }
      if (deliverablesAgg.total > 0) { weightedScore += getCatMetric(deliverablesAgg) * w.deliverables; weightSum += w.deliverables; }
      if (missionAgg.total > 0) { weightedScore += getCatMetric(missionAgg) * w.mission; weightSum += w.mission; }
      if (summaryAgg.total > 0) { weightedScore += getCatMetric(summaryAgg) * w.summary; weightSum += w.summary; }
      if (titlesAgg.total > 0) { weightedScore += getCatMetric(titlesAgg) * w.titles; weightSum += w.titles; }
      if (ecompAgg.total > 0) { weightedScore += getCatMetric(ecompAgg) * w.ecompetences; weightSum += w.ecompetences; }

      const finalRoleScore = weightSum > 0 ? Math.round(weightedScore / weightSum) : roleCoveragePercent;

      let matchLevel = 'Low / Minimal Match';
      let matchBadgeClass = 'badge-danger';
      if (finalRoleScore >= 100) {
        matchLevel = 'Mastery / Exceptional Match (>100%)';
        matchBadgeClass = 'badge-gold';
      } else if (finalRoleScore >= 75) {
        matchLevel = 'Expert / High Match';
        matchBadgeClass = 'badge-success';
      } else if (finalRoleScore >= 50) {
        matchLevel = 'Proficient / Strong Match';
        matchBadgeClass = 'badge-info';
      } else if (finalRoleScore >= 25) {
        matchLevel = 'Developing / Basic Match';
        matchBadgeClass = 'badge-warning';
      }

      evaluatedRoles.push({
        id: role.id,
        slug: role.slug,
        title: role.title,
        color: role.color || '#004F9F',
        icon: role.icon || '',
        score: finalRoleScore,
        coveragePercent: roleCoveragePercent,
        totalItems: roleTotalItems,
        matchedItems: roleMatchedItems,
        totalHits: roleTotalHits,
        totalPoints: roleTotalPoints,
        matchLevel,
        matchBadgeClass,
        categories: {
          titles: { items: evalTitles, agg: titlesAgg },
          summary: { item: evalSummary, agg: summaryAgg },
          mission: { item: evalMission, agg: missionAgg },
          deliverables: { items: evalDeliverables, agg: deliverablesAgg },
          tasks: { items: evalTasks, agg: tasksAgg },
          skills: { items: evalSkills, agg: skillsAgg },
          knowledge: { items: evalKnowledge, agg: knowledgeAgg },
          ecompetences: { items: evalECompetences, agg: ecompAgg }
        }
      });
    }

    evaluatedRoles.sort((a, b) => b.score - a.score || b.totalHits - a.totalHits);
    evaluatedRoles.forEach((role, idx) => {
      role.rank = idx + 1;
    });

    const globalCoveragePercent = globalTotalItems > 0 ? Math.round((globalMatchedItems / globalTotalItems) * 100) : 0;
    const avgRoleScore = evaluatedRoles.length > 0 ? Math.round(evaluatedRoles.reduce((acc, r) => acc + r.score, 0) / evaluatedRoles.length) : 0;

    for (const [key, stats] of Object.entries(globalCategoryStats)) {
      stats.coveragePercent = stats.total > 0 ? Math.round((stats.matched / stats.total) * 100) : 0;
    }

    return {
      score: avgRoleScore,
      coveragePercent: globalCoveragePercent,
      totalItems: globalTotalItems,
      matchedItems: globalMatchedItems,
      totalHits: globalHitSum,
      totalPoints: globalPointsSum,
      categories: globalCategoryStats,
      roles: evaluatedRoles
    };
  }

  // --- 10. EVALUATE NIST NICE FRAMEWORK ---
  function evaluatePractitionerNICE(practitionerProfile, niceData, indexedCorpus, synonymLookup, options) {
    if (!niceData || !niceData.work_roles) {
      return { score: 0, coveragePercent: 0, totalItems: 0, matchedItems: 0, totalHits: 0, categories: [], work_roles: [], competencies: [] };
    }

    // Memoization caches for item texts
    const memoTasks = new Map();
    const memoKnowledge = new Map();
    const memoSkills = new Map();

    function evaluateTask(tid) {
      if (memoTasks.has(tid)) return memoTasks.get(tid);
      const text = (niceData.tasks && niceData.tasks[tid] && niceData.tasks[tid].text) || tid;
      const res = matchItem(text, indexedCorpus, synonymLookup, options);
      res.id = tid;
      memoTasks.set(tid, res);
      return res;
    }

    function evaluateKnowledge(kid) {
      if (memoKnowledge.has(kid)) return memoKnowledge.get(kid);
      const text = (niceData.knowledge && niceData.knowledge[kid] && niceData.knowledge[kid].text) || kid;
      const res = matchItem(text, indexedCorpus, synonymLookup, options);
      res.id = kid;
      memoKnowledge.set(kid, res);
      return res;
    }

    function evaluateSkill(sid) {
      if (memoSkills.has(sid)) return memoSkills.get(sid);
      const text = (niceData.skills && niceData.skills[sid] && niceData.skills[sid].text) || sid;
      const res = matchItem(text, indexedCorpus, synonymLookup, options);
      res.id = sid;
      memoSkills.set(sid, res);
      return res;
    }

    // Evaluate 42 Work Roles
    const evaluatedWorkRoles = [];
    let niceTotalItems = 0;
    let niceMatchedItems = 0;
    let niceTotalHits = 0;
    let niceTotalPoints = 0;

    for (const wr of niceData.work_roles) {
      const evalTasks = (wr.tasks || []).map(tid => evaluateTask(tid));
      const evalKnow = (wr.knowledge || []).map(kid => evaluateKnowledge(kid));
      const evalSkills = (wr.skills || []).map(sid => evaluateSkill(sid));

      function aggNiceList(list) {
        if (!list || list.length === 0) return { total: 0, matched: 0, coveragePercent: 0, avgScore: 0, totalHits: 0, totalPoints: 0 };
        const total = list.length;
        const matched = list.filter(i => i.positive).length;
        const coveragePercent = Math.round((matched / total) * 100);
        const avgScore = Math.round(list.reduce((acc, i) => acc + i.score, 0) / total);
        const totalHits = list.reduce((acc, i) => acc + i.hitCount, 0);
        const totalPoints = list.reduce((acc, i) => acc + i.points, 0);
        return { total, matched, coveragePercent, avgScore, totalHits, totalPoints };
      }

      const tasksAgg = aggNiceList(evalTasks);
      const knowAgg = aggNiceList(evalKnow);
      const skillsAgg = aggNiceList(evalSkills);

      const totalItems = tasksAgg.total + knowAgg.total + skillsAgg.total;
      const matchedItems = tasksAgg.matched + knowAgg.matched + skillsAgg.matched;
      const totalHits = tasksAgg.totalHits + knowAgg.totalHits + skillsAgg.totalHits;
      const totalPoints = tasksAgg.totalPoints + knowAgg.totalPoints + skillsAgg.totalPoints;

      niceTotalItems += totalItems;
      niceMatchedItems += matchedItems;
      niceTotalHits += totalHits;
      niceTotalPoints += totalPoints;

      const coveragePercent = totalItems > 0 ? Math.round((matchedItems / totalItems) * 100) : 0;

      // Weighted score: 35% Tasks, 35% Skills, 30% Knowledge
      let weighted = 0;
      let wSum = 0;
      if (tasksAgg.total > 0) { weighted += tasksAgg.coveragePercent * 0.35; wSum += 0.35; }
      if (skillsAgg.total > 0) { weighted += skillsAgg.coveragePercent * 0.35; wSum += 0.35; }
      if (knowAgg.total > 0) { weighted += knowAgg.coveragePercent * 0.30; wSum += 0.30; }
      const finalScore = wSum > 0 ? Math.round(weighted / wSum) : coveragePercent;

      let matchLevel = 'Low / Minimal Match';
      let matchBadgeClass = 'badge-danger';
      if (finalScore >= 100) {
        matchLevel = 'Mastery / Exceptional Match (>100%)';
        matchBadgeClass = 'badge-gold';
      } else if (finalScore >= 75) {
        matchLevel = 'Expert / High Match';
        matchBadgeClass = 'badge-success';
      } else if (finalScore >= 50) {
        matchLevel = 'Proficient / Strong Match';
        matchBadgeClass = 'badge-info';
      } else if (finalScore >= 25) {
        matchLevel = 'Developing / Basic Match';
        matchBadgeClass = 'badge-warning';
      }

      evaluatedWorkRoles.push({
        id: wr.id,
        title: wr.title,
        text: wr.text,
        category_id: wr.category_id,
        category_title: wr.category_title,
        color: wr.color || '#2563eb',
        icon: wr.icon || '💼',
        score: finalScore,
        coveragePercent,
        totalItems,
        matchedItems,
        totalHits,
        totalPoints,
        matchLevel,
        matchBadgeClass,
        categories: {
          tasks: { items: evalTasks, agg: tasksAgg },
          knowledge: { items: evalKnow, agg: knowAgg },
          skills: { items: evalSkills, agg: skillsAgg }
        }
      });
    }

    evaluatedWorkRoles.sort((a, b) => b.score - a.score || b.totalHits - a.totalHits);
    evaluatedWorkRoles.forEach((role, idx) => {
      role.rank = idx + 1;
    });

    // Evaluate 5 Categories
    const evaluatedCategories = (niceData.categories || []).map(cat => {
      const rolesInCat = evaluatedWorkRoles.filter(r => r.category_id === cat.id);
      const catTotalItems = rolesInCat.reduce((acc, r) => acc + r.totalItems, 0);
      const catMatchedItems = rolesInCat.reduce((acc, r) => acc + r.matchedItems, 0);
      const catTotalHits = rolesInCat.reduce((acc, r) => acc + r.totalHits, 0);
      const catTotalPoints = rolesInCat.reduce((acc, r) => acc + r.totalPoints, 0);
      const catCoveragePercent = catTotalItems > 0 ? Math.round((catMatchedItems / catTotalItems) * 100) : 0;
      const catAvgScore = rolesInCat.length > 0 ? Math.round(rolesInCat.reduce((acc, r) => acc + r.score, 0) / rolesInCat.length) : 0;

      return {
        id: cat.id,
        title: cat.title,
        text: cat.text,
        color: cat.color,
        icon: cat.icon,
        rolesCount: rolesInCat.length,
        score: catAvgScore,
        coveragePercent: catCoveragePercent,
        totalHits: catTotalHits,
        totalPoints: catTotalPoints,
        workRoles: rolesInCat
      };
    });

    // Evaluate 11 Competency Areas
    const evaluatedCompetencies = (niceData.competencies || []).map(comp => {
      const evalKnow = (comp.knowledge || []).map(kid => evaluateKnowledge(kid));
      const evalSkills = (comp.skills || []).map(sid => evaluateSkill(sid));

      const total = evalKnow.length + evalSkills.length;
      const matched = evalKnow.filter(i => i.positive).length + evalSkills.filter(i => i.positive).length;
      const hits = evalKnow.reduce((acc, i) => acc + i.hitCount, 0) + evalSkills.reduce((acc, i) => acc + i.hitCount, 0);
      const points = evalKnow.reduce((acc, i) => acc + i.points, 0) + evalSkills.reduce((acc, i) => acc + i.points, 0);
      const coveragePercent = total > 0 ? Math.round((matched / total) * 100) : 0;

      return {
        id: comp.id,
        title: comp.title,
        text: comp.text,
        total,
        matched,
        hits,
        points,
        coveragePercent,
        score: coveragePercent,
        knowledge: evalKnow,
        skills: evalSkills
      };
    });

    const niceGlobalCoveragePercent = niceTotalItems > 0 ? Math.round((niceMatchedItems / niceTotalItems) * 100) : 0;
    const niceAvgScore = evaluatedWorkRoles.length > 0 ? Math.round(evaluatedWorkRoles.reduce((acc, r) => acc + r.score, 0) / evaluatedWorkRoles.length) : 0;

    return {
      score: niceAvgScore,
      coveragePercent: niceGlobalCoveragePercent,
      totalItems: niceTotalItems,
      matchedItems: niceMatchedItems,
      totalHits: niceTotalHits,
      totalPoints: niceTotalPoints,
      categories: evaluatedCategories,
      work_roles: evaluatedWorkRoles,
      competencies: evaluatedCompetencies
    };
  }

  // --- 11. UNIFIED EVALUATE PRACTITIONER ---
  function evaluatePractitioner(practitionerProfile, ecsfData, giacCatalog, niceData, academicDegreesData, userOptions) {
    const options = Object.assign({
      enableSynonyms: true,
      enableStemming: true,
      enableFuzzy: true,
      scoringModel: 'hit_count',
      pointsPerMatch: 1,
      pointsPerTenPercent: 5,
      ignoredKeywords: [],
      thesaurus: DEFAULT_THESAURUS,
      weights: {
        skills: 0.25,
        tasks: 0.25,
        knowledge: 0.20,
        deliverables: 0.10,
        mission: 0.10,
        summary: 0.05,
        titles: 0.025,
        ecompetences: 0.025
      }
    }, userOptions);

    const ignoredKeywordsSet = new Set((options.ignoredKeywords || []).map(k => k.toLowerCase().trim()));
    const synonymLookup = options.enableSynonyms ? buildSynonymLookup(options.thesaurus) : null;
    const idfMap = (options.scoringModel === 'weighted_tfidf' || options.scoringModel === 'evidence') ? computeIdfMap(giacCatalog) : null;
    const idfMax = idfMap ? Math.max(...Object.values(idfMap)) : 0;

    const activeCerts = (practitionerProfile.certifications || []).filter(c => c.active !== false);
    const activeDegreeIds = practitionerProfile.academic_degrees || [];

    const indexedCorpus = indexCorpus(activeCerts, activeDegreeIds, giacCatalog, academicDegreesData, ignoredKeywordsSet);

    const matchOpts = {
      enableSynonyms: options.enableSynonyms,
      enableStemming: options.enableStemming,
      enableFuzzy: options.enableFuzzy,
      scoringModel: options.scoringModel,
      pointsPerMatch: options.pointsPerMatch,
      pointsPerTenPercent: options.pointsPerTenPercent,
      ignoredKeywordsSet,
      idfMap,
      idfMax,
      cacheSig: matchCacheSig(options, options.enableSynonyms ? options.thesaurus : null, ignoredKeywordsSet)
    };

    // 1. Evaluate ECSF
    const ecsfEval = evaluatePractitionerECSF(practitionerProfile, ecsfData, indexedCorpus, synonymLookup, matchOpts);

    // 2. Evaluate NICE (V2: can be skipped for a fast first render; ~3/4 of the cost)
    const niceEval = options.skipNice
      ? { pending: true, score: 0, coveragePercent: 0, totalItems: 0, matchedItems: 0, totalHits: 0, totalPoints: 0, categories: [], work_roles: [], competencies: [] }
      : evaluatePractitionerNICE(practitionerProfile, niceData, indexedCorpus, synonymLookup, matchOpts);

    return {
      practitioner: {
        number: practitionerProfile.giac_number || practitionerProfile.number || '',
        name: practitionerProfile.name || 'Practitioner',
        description: practitionerProfile.description || '',
        totalCerts: (practitionerProfile.certifications || []).length,
        activeCertsCount: activeCerts.length,
        academicDegrees: activeDegreeIds,
        certifications: practitionerProfile.certifications || []
      },
      ecsf: ecsfEval,
      nice: niceEval,
      // Backward compatibility aliases for existing UI and tests
      global: ecsfEval,
      roles: ecsfEval.roles,
      options
    };
  }

  // --- 12. CYBER MATCH: DIFFERENTIAL ANALYSIS ENGINE ---
  function evaluateCyberMatch(profileEval, questProposal) {
    if (!profileEval || !questProposal) {
      return { matchScore: 0, minMetPercent: 0, desiredMetPercent: 0, differentialItems: [], gaps: [], bonuses: [] };
    }

    const differentialItems = [];
    const gaps = [];
    const bonuses = [];

    let totalWeight = 0;
    let earnedWeight = 0;
    let minItemsTotal = 0;
    let minItemsMet = 0;
    let desiredItemsTotal = 0;
    let desiredItemsMet = 0;

    // 1. Compare ECSF Elements
    if (questProposal.ecsf && Array.isArray(questProposal.ecsf.elements) && profileEval.ecsf) {
      const targetRole = profileEval.ecsf.roles.find(r => r.id === questProposal.ecsf.role_id) || profileEval.ecsf.roles[0];

      for (const req of questProposal.ecsf.elements) {
        let candidateScore = 0;
        let candidatePoints = 0;
        let matchedEvidence = [];

        // Locate corresponding item in role evaluation
        if (targetRole && targetRole.categories[req.dimension]) {
          const cat = targetRole.categories[req.dimension];
          if (Array.isArray(cat.items)) {
            const found = cat.items.find(i => i.text.toLowerCase().includes(req.item_title.toLowerCase().substring(0, 20))) || cat.items[0];
            if (found) {
              candidateScore = found.score;
              candidatePoints = found.points;
              matchedEvidence = found.matchedCerts;
            }
          }
        }

        const scoreMin = req.min || 50;
        const scoreDesired = req.desired || 80;
        const impWeight = req.importance || 5;
        totalWeight += impWeight;

        let status = 'gap';
        if (candidateScore >= scoreDesired) {
          status = 'exceeds';
          earnedWeight += impWeight;
          desiredItemsMet++;
          minItemsMet++;
        } else if (candidateScore >= scoreMin) {
          status = 'meets_min';
          const ratio = (candidateScore - scoreMin) / (scoreDesired - scoreMin || 1);
          earnedWeight += impWeight * (0.6 + 0.4 * ratio);
          minItemsMet++;
        } else {
          status = 'gap';
          const ratio = scoreMin > 0 ? (candidateScore / scoreMin) : 0;
          earnedWeight += impWeight * 0.3 * ratio;
          gaps.push({
            framework: 'ECSF',
            dimension: req.dimension,
            title: req.item_title,
            required: scoreMin,
            actual: candidateScore,
            deficit: scoreMin - candidateScore
          });
        }

        minItemsTotal++;
        desiredItemsTotal++;

        differentialItems.push({
          framework: 'ECSF',
          dimension: req.dimension,
          id: req.item_id,
          title: req.item_title,
          scoreMin,
          scoreDesired,
          actualScore: candidateScore,
          actualPoints: candidatePoints,
          importance: impWeight,
          timePct: req.time_pct || 20,
          status,
          matchedEvidence
        });
      }
    }

    // 2. Compare NIST NICE Elements
    if (questProposal.nice && Array.isArray(questProposal.nice.elements) && profileEval.nice) {
      const targetWr = profileEval.nice.work_roles.find(wr => wr.id === questProposal.nice.work_role_id) || profileEval.nice.work_roles[0];

      for (const req of questProposal.nice.elements) {
        let candidateScore = 0;
        let candidatePoints = 0;
        let matchedEvidence = [];

        if (targetWr) {
          const typeKey = req.type === 'task' ? 'tasks' : (req.type === 'skill' ? 'skills' : 'knowledge');
          const cat = targetWr.categories[typeKey];
          if (cat && Array.isArray(cat.items)) {
            const found = cat.items.find(i => i.id === req.id || i.text.toLowerCase().includes(req.text.toLowerCase().substring(0, 20)));
            if (found) {
              candidateScore = found.score;
              candidatePoints = found.points;
              matchedEvidence = found.matchedCerts;
            }
          }
        }

        const scoreMin = req.min || 50;
        const scoreDesired = req.desired || 80;
        const impWeight = req.importance || 5;
        totalWeight += impWeight;

        let status = 'gap';
        if (candidateScore >= scoreDesired) {
          status = 'exceeds';
          earnedWeight += impWeight;
          desiredItemsMet++;
          minItemsMet++;
        } else if (candidateScore >= scoreMin) {
          status = 'meets_min';
          const ratio = (candidateScore - scoreMin) / (scoreDesired - scoreMin || 1);
          earnedWeight += impWeight * (0.6 + 0.4 * ratio);
          minItemsMet++;
        } else {
          status = 'gap';
          const ratio = scoreMin > 0 ? (candidateScore / scoreMin) : 0;
          earnedWeight += impWeight * 0.3 * ratio;
          gaps.push({
            framework: 'NIST NICE',
            dimension: req.type,
            title: req.text,
            required: scoreMin,
            actual: candidateScore,
            deficit: scoreMin - candidateScore
          });
        }

        minItemsTotal++;
        desiredItemsTotal++;

        differentialItems.push({
          framework: 'NIST NICE',
          dimension: req.type,
          id: req.id,
          title: req.text,
          scoreMin,
          scoreDesired,
          actualScore: candidateScore,
          actualPoints: candidatePoints,
          importance: impWeight,
          timePct: req.time_pct || 20,
          status,
          matchedEvidence
        });
      }
    }

    // Detect Candidate Bonus Areas (skills where candidate has high scores not explicitly demanded)
    if (profileEval.ecsf && profileEval.ecsf.roles) {
      for (const role of profileEval.ecsf.roles.slice(0, 4)) {
        if (role.score >= 85 && (!questProposal.ecsf || role.id !== questProposal.ecsf.role_id)) {
          bonuses.push({
            framework: 'ECSF',
            category: 'Complementary Role Proficiency',
            title: role.title,
            score: role.score,
            points: role.totalPoints
          });
        }
      }
    }

    const matchScore = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
    const minMetPercent = minItemsTotal > 0 ? Math.round((minItemsMet / minItemsTotal) * 100) : 0;
    const desiredMetPercent = desiredItemsTotal > 0 ? Math.round((desiredItemsMet / desiredItemsTotal) * 100) : 0;

    return {
      matchScore,
      minMetPercent,
      desiredMetPercent,
      minItemsTotal,
      minItemsMet,
      desiredItemsTotal,
      desiredItemsMet,
      differentialItems,
      gaps,
      bonuses
    };
  }

  // --- 13. CROSS-FRAMEWORK AUTOFILL ---
  function autofillNiceFromEcsf(ecsfRoleId, frameworkMapping, niceData) {
    if (!frameworkMapping || !frameworkMapping.ecsf_to_nice) return null;
    const niceRoleIds = frameworkMapping.ecsf_to_nice[ecsfRoleId] || [];
    if (niceRoleIds.length === 0) return null;

    const primaryWrId = niceRoleIds[0];
    const wr = (niceData && niceData.work_roles) ? niceData.work_roles.find(r => r.id === primaryWrId) : null;
    return {
      work_role_id: primaryWrId,
      work_role_title: wr ? wr.title : primaryWrId,
      category_id: wr ? wr.category_id : 'PD',
      alternative_nice_roles: niceRoleIds
    };
  }

  function autofillEcsfFromNice(niceRoleId, frameworkMapping, ecsfData) {
    if (!frameworkMapping || !frameworkMapping.nice_to_ecsf) return null;
    const ecsfRoleIds = frameworkMapping.nice_to_ecsf[niceRoleId] || [];
    if (ecsfRoleIds.length === 0) return null;

    const primaryEcsfId = ecsfRoleIds[0];
    const role = (ecsfData && ecsfData.roles) ? ecsfData.roles.find(r => r.id === primaryEcsfId) : null;
    return {
      role_id: primaryEcsfId,
      role_title: role ? role.title : primaryEcsfId,
      alternative_ecsf_roles: ecsfRoleIds
    };
  }

  // =====================================================================
  // V2 ADDITIONS: direct quest matching, knock-out conditions, training
  // plan (what-if), candidate ranking. All deterministic, no randomness.
  // =====================================================================

  const V2_DEFAULTS = {
    enableSynonyms: true,
    enableStemming: true,
    enableFuzzy: true,
    scoringModel: 'evidence',
    pointsPerMatch: 1,
    pointsPerTenPercent: 5,
    ignoredKeywords: [],
    thesaurus: DEFAULT_THESAURUS
  };

  // Shared, reusable matching context (synonyms, IDF, caches).
  function buildMatchOptions(refs, userOptions) {
    const options = Object.assign({}, V2_DEFAULTS, userOptions || {});
    const ignoredKeywordsSet = new Set((options.ignoredKeywords || []).map(k => k.toLowerCase().trim()));
    const synonymLookup = options.enableSynonyms ? buildSynonymLookup(options.thesaurus || DEFAULT_THESAURUS) : null;
    const needsIdf = options.scoringModel === 'weighted_tfidf' || options.scoringModel === 'evidence';
    const idfMap = needsIdf ? computeIdfMap(refs.giac) : null;
    const idfMax = idfMap ? Math.max(...Object.values(idfMap)) : 0;
    return {
      options,
      synonymLookup,
      matchOpts: {
        enableSynonyms: options.enableSynonyms,
        enableStemming: options.enableStemming,
        enableFuzzy: options.enableFuzzy,
        scoringModel: options.scoringModel,
        pointsPerMatch: options.pointsPerMatch,
        pointsPerTenPercent: options.pointsPerTenPercent,
        ignoredKeywordsSet,
        idfMap,
        idfMax,
        cacheSig: matchCacheSig(options, options.enableSynonyms ? (options.thesaurus || DEFAULT_THESAURUS) : null, ignoredKeywordsSet)
      }
    };
  }

  function indexProfile(profile, refs, ctx) {
    const activeCerts = (profile.certifications || []).filter(c => c.active !== false);
    return indexCorpus(activeCerts, profile.academic_degrees || [], refs.giac, refs.degrees, ctx.matchOpts.ignoredKeywordsSet);
  }

  // Flatten a quest (ECSF + NICE elements) into one list of requirements.
  function questRequirements(quest) {
    const reqs = [];
    if (quest && quest.ecsf && Array.isArray(quest.ecsf.elements)) {
      quest.ecsf.elements.forEach((r, idx) => reqs.push({
        framework: 'ECSF', dimension: r.dimension, id: r.item_id || ('ECSF-' + idx), text: r.item_title,
        min: num(r.min, 50), desired: num(r.desired, 80), max: num(r.max, 100),
        timePct: num(r.time_pct, 0), importance: num(r.importance, 3), ref: { fw: 'ecsf', idx }
      }));
    }
    if (quest && quest.nice && Array.isArray(quest.nice.elements)) {
      quest.nice.elements.forEach((r, idx) => reqs.push({
        framework: 'NICE', dimension: r.type, id: r.id, text: r.text,
        min: num(r.min, 50), desired: num(r.desired, 80), max: num(r.max, 100),
        timePct: num(r.time_pct, 0), importance: num(r.importance, 3), ref: { fw: 'nice', idx }
      }));
    }
    return reqs;
  }

  function num(v, d) { const n = Number(v); return Number.isFinite(n) ? n : d; }

  // Contribution rule (unchanged from V1 so results stay comparable):
  // >= desired: full weight; between min and desired: 60-100 %; below min:
  // at most 30 % of the weight, proportional to how close it is to the min.
  function scoreRequirement(req, actual) {
    const w = req.importance;
    let status, earned;
    if (actual >= req.desired) { status = 'exceeds'; earned = w; }
    else if (actual >= req.min) {
      status = 'meets_min';
      const ratio = (actual - req.min) / ((req.desired - req.min) || 1);
      earned = w * (0.6 + 0.4 * ratio);
    } else {
      status = 'gap';
      earned = w * 0.3 * (req.min > 0 ? actual / req.min : 0);
    }
    return { status, earned, weight: w, overMax: actual > req.max };
  }

  // --- Knock-out conditions (not part of the skills score) ---
  const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  function clearanceRank(label) {
    const l = String(label || '').toLowerCase();
    if (!l || l === 'none' || l.includes('none')) return 0;
    if (l.includes('top') || l.includes('très secret') || l.includes('tres secret') || l.includes('défense') || l.includes('defense')) return 3;
    if (l.includes('secret')) return 2;
    if (l.includes('confiden') || l.includes('restricted')) return 1;
    return 1;
  }
  const CLEARANCE_LABELS = ['None', 'Confidential', 'Secret (NATO / EU)', 'Top Secret'];

  function parseLanguage(entry) {
    const m = String(entry).match(/^\s*([^(]+?)\s*(?:\(([ABC][12])\))?\s*$/i);
    return m ? { lang: m[1].trim().toLowerCase(), level: (m[2] || 'B1').toUpperCase() } : null;
  }

  function checkConditions(profile, quest) {
    const req = (quest && quest.extra_requirements) || {};
    const cand = (profile && profile.conditions) || {};
    const out = [];

    const licenceNeeded = req.driving_license === true || req.driving_license_required === true;
    if (licenceNeeded) {
      out.push({ key: 'licence', label: 'Driving licence ' + (req.driving_license_category || 'B'),
        required: 'Yes', candidate: cand.driving_license ? 'Yes' : 'No', ok: !!cand.driving_license });
    }

    const needRank = req.security_clearance ? clearanceRank(req.security_clearance_level) : 0;
    if (needRank > 0) {
      const have = num(cand.clearance_rank, 0);
      out.push({ key: 'clearance', label: 'Security clearance', required: req.security_clearance_level,
        candidate: CLEARANCE_LABELS[have] || 'None', ok: have >= needRank });
    }

    const minYears = num(req.min_experience_years, 0);
    if (minYears > 0) {
      const have = num(cand.experience_years, 0);
      out.push({ key: 'experience', label: 'Experience', required: minYears + ' yrs', candidate: have + ' yrs', ok: have >= minYears });
    }

    for (const entry of (req.languages || [])) {
      const need = parseLanguage(entry);
      if (!need) continue;
      const haveLevel = (cand.languages || {})[need.lang];
      const ok = !!haveLevel && CEFR.indexOf(haveLevel) >= CEFR.indexOf(need.level);
      out.push({ key: 'lang-' + need.lang, label: need.lang.charAt(0).toUpperCase() + need.lang.slice(1),
        required: need.level, candidate: haveLevel || '—', ok });
    }

    return { items: out, met: out.filter(c => c.ok).length, total: out.length, knockout: out.some(c => !c.ok) };
  }

  // --- Direct quest evaluation: each requirement text is matched against
  // the candidate's evidence (fixes V1, which looked items up by a 20-char
  // prefix inside one role and silently fell back to the role's first item).
  function evaluateQuestDirect(profile, quest, refs, ctx, corpusOverride) {
    const corpus = corpusOverride || indexProfile(profile, refs, ctx);
    const reqs = questRequirements(quest);
    let totalWeight = 0, earnedWeight = 0, minMet = 0, desiredMet = 0;
    const items = reqs.map(req => {
      const m = matchItem(req.text, corpus, ctx.synonymLookup, ctx.matchOpts);
      const sc = scoreRequirement(req, m.score);
      totalWeight += sc.weight;
      earnedWeight += sc.earned;
      if (sc.status !== 'gap') minMet++;
      if (sc.status === 'exceeds') desiredMet++;
      return Object.assign({}, req, {
        actual: m.score, status: sc.status, earned: sc.earned, weight: sc.weight, overMax: sc.overMax,
        breadth: m.breadthPercent, docs: m.corroboratingDocs,
        matchedTokens: m.matchedTokens, matchedPhrases: m.matchedPhrases, evidence: m.matchedCerts
      });
    });
    const matchScore = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
    const conditions = checkConditions(profile, quest);
    return {
      matchScore,
      totalWeight, earnedWeight,
      minMet, desiredMet, total: items.length,
      items,
      gaps: items.filter(i => i.status === 'gap'),
      conditions,
      verdict: verdictFor(matchScore, conditions)
    };
  }

  function verdictFor(score, conditions) {
    let level, label;
    if (score >= 85) { level = 'strong'; label = 'Strong fit'; }
    else if (score >= 65) { level = 'good'; label = 'Good fit'; }
    else if (score >= 45) { level = 'partial'; label = 'Partial fit'; }
    else { level = 'weak'; label = 'Weak fit'; }
    if (conditions && conditions.knockout) label += ' (blocking condition)';
    return { level, label };
  }

  // --- What-if training plan: greedily pick the GIAC certifications that
  // raise the match score the most, one at a time (deterministic tie-break
  // on the certification code).
  function uniqueCatalog(giac) {
    const seen = new Map();
    for (const [k, c] of Object.entries(giac || {})) {
      if (c && c.code && k === c.code && !seen.has(c.code)) seen.set(c.code, c);
    }
    return Array.from(seen.values());
  }

  function recommendCertifications(profile, quest, refs, ctx, opts) {
    const o = Object.assign({ steps: 3, shortlist: 5 }, opts || {});
    const held = new Set((profile.certifications || []).filter(c => c.active !== false).map(c => String(c.code).toUpperCase()));
    let corpus = indexProfile(profile, refs, ctx);
    let current = evaluateQuestDirect(profile, quest, refs, ctx, corpus);
    const baseline = current.matchScore;
    const catalog = uniqueCatalog(refs.giac).filter(c => !held.has(c.code));
    const docFor = new Map();
    const docOf = c => {
      if (!docFor.has(c.code)) docFor.set(c.code, indexCorpus([{ code: c.code, title: c.title }], [], refs.giac, null, ctx.matchOpts.ignoredKeywordsSet)[0]);
      return docFor.get(c.code);
    };

    // Single-cert impact list (used for the "alternatives" table)
    const singles = catalog.map(c => {
      const r = evaluateQuestDirect(profile, quest, refs, ctx, corpus.concat([docOf(c)]));
      return { code: c.code, title: c.title, slug: c.slug, score: r.matchScore, gain: r.matchScore - baseline,
        closes: current.gaps.filter(g => (r.items.find(i => i.id === g.id && i.framework === g.framework) || {}).status !== 'gap').map(g => g.text) };
    }).filter(x => x.gain > 0).sort((a, b) => b.gain - a.gain || a.code.localeCompare(b.code));

    // Greedy path
    const path = [];
    const remaining = singles.slice(0, Math.max(o.shortlist * 3, 12)).map(s => catalog.find(c => c.code === s.code));
    for (let step = 0; step < o.steps && remaining.length; step++) {
      let best = null;
      for (const c of remaining) {
        const r = evaluateQuestDirect(profile, quest, refs, ctx, corpus.concat([docOf(c)]));
        if (!best || r.matchScore > best.res.matchScore || (r.matchScore === best.res.matchScore && c.code < best.cert.code)) best = { cert: c, res: r };
      }
      if (!best || best.res.matchScore <= current.matchScore) break;
      path.push({ code: best.cert.code, title: best.cert.title, slug: best.cert.slug,
        from: current.matchScore, to: best.res.matchScore, gapsLeft: best.res.gaps.length });
      corpus = corpus.concat([docOf(best.cert)]);
      current = best.res;
      remaining.splice(remaining.indexOf(best.cert), 1);
    }

    return { baseline, final: current.matchScore, path, singles: singles.slice(0, o.shortlist) };
  }

  // --- Ranking: every profile against every quest (one corpus index per profile).
  function rankMatrix(profiles, quests, refs, ctx) {
    const rows = profiles.map(p => {
      const corpus = indexProfile(p, refs, ctx);
      const cells = quests.map(q => {
        const r = evaluateQuestDirect(p, q, refs, ctx, corpus);
        return { questId: q.id, score: r.matchScore, gaps: r.gaps.length, knockout: r.conditions.knockout };
      });
      return { profileId: p.id, name: p.name, cells };
    });
    return rows;
  }

  // --- Evidence contribution: how many ECSF items each document corroborates.
  // V2: which documents corroborate the statements of the given roles
  // (ECSF or NICE role objects), most statements first.
  function countCorroboration(roles) {
    const counts = new Map();
    for (const role of (roles || [])) {
      for (const cat of Object.values(role.categories || {})) {
        const list = cat.items || (cat.item ? [cat.item] : []);
        for (const it of list) {
          if (!it || !it.matchedCerts) continue;
          for (const ev of it.matchedCerts) {
            if (!ev.corroborates) continue;
            const cur = counts.get(ev.code) || { code: ev.code, title: ev.title, type: ev.type, items: 0 };
            cur.items++;
            counts.set(ev.code, cur);
          }
        }
      }
    }
    return Array.from(counts.values()).sort((a, b) => b.items - a.items || String(a.code).localeCompare(String(b.code)));
  }

  function evidenceContribution(evaluation) {
    return countCorroboration(evaluation.ecsf.roles);
  }

  // The single document that carries a role's score (null when none).
  function roleTopEvidence(role) {
    return countCorroboration([role])[0] || null;
  }

  // V2: LinkedIn-style skills (data/skills.js), proven by documents.
  // A document proves a skill when its normalised text contains one of the
  // skill's patterns as whole words (same rule as tools/build_skills.js).
  // Results are memoised on the indexed document, which the corpus cache reuses.
  function hasPattern(raw, pat) {
    const s = ' ' + raw + ' ';
    return s.includes(' ' + pat + ' ') || s.includes(' ' + pat + 's ');
  }
  function skillExcerpt(doc, pat) {
    for (const sec of (doc.sections || [])) {
      const t = extractTokensAndPhrases(sec.text).rawText;
      if (!hasPattern(t, pat)) continue;
      const text = sec.text.replace(/\s+/g, ' ').trim();
      return { section: sec.name, text: text.length > 220 ? text.slice(0, 217) + '…' : text };
    }
    return { section: 'Title', text: doc.title };
  }
  function computeSkills(corpus, skills) {
    const out = [];
    for (const skill of (skills || [])) {
      const docs = [];
      for (const doc of (corpus || [])) {
        if (!doc.skillCache) doc.skillCache = new Map();
        let hit = doc.skillCache.get(skill.id);
        if (hit === undefined) {
          const pat = skill.patterns.find(p => hasPattern(doc.rawText, p));
          hit = pat ? Object.assign({ code: doc.code, title: doc.title, type: doc.type, pattern: pat }, skillExcerpt(doc, pat)) : null;
          doc.skillCache.set(skill.id, hit);
        }
        if (hit) docs.push(hit);
      }
      if (docs.length) out.push({ id: skill.id, label: skill.label, category: skill.category, docs });
    }
    return out; // same order as the skills list (most specific first)
  }

  // V2: the official ENISA file uses ids that differ from the ones used in the
  // sample quests and in framework_mapping (incl. ENISA's own "reponder" typo).
  // Without this, ECSF<->NICE autofill and the offer's target role were broken
  // for 4 of the 12 roles.
  const ECSF_ID_ALIASES = {
    '@incident-responder': '@incident-reponder',
    '@legal-compliance': '@dpo',
    '@threat-intel': '@cti-specialist',
    '@forensics': '@forensics-analyst'
  };
  function normalizeEcsfId(id) { return ECSF_ID_ALIASES[id] || id; }

  function normalizeFrameworkMapping(mapping) {
    if (!mapping) return mapping;
    const e2n = {};
    for (const [k, v] of Object.entries(mapping.ecsf_to_nice || {})) e2n[normalizeEcsfId(k)] = v;
    const n2e = {};
    for (const [k, v] of Object.entries(mapping.nice_to_ecsf || {})) n2e[k] = (v || []).map(normalizeEcsfId);
    mapping.ecsf_to_nice = e2n;
    mapping.nice_to_ecsf = n2e;
    return mapping;
  }

  function normalizeQuest(quest) {
    if (quest && quest.ecsf && quest.ecsf.role_id) quest.ecsf.role_id = normalizeEcsfId(quest.ecsf.role_id);
    return quest;
  }

  // --- 14. EXPOSE API ---
  const CyberEngine = {
    STOPWORDS,
    DOMAIN_GENERIC,
    SPELLING_MAP,
    DEFAULT_THESAURUS,
    stemWord,
    levenshteinDistance,
    extractTokensAndPhrases,
    buildSynonymLookup,
    indexCorpus,
    indexCertifications,
    matchItem,
    computeIdfMap,
    evaluatePractitionerECSF,
    evaluatePractitionerNICE,
    evaluatePractitioner,
    evaluateCyberMatch,
    autofillNiceFromEcsf,
    autofillEcsfFromNice,
    // V2
    buildMatchOptions,
    indexProfile,
    questRequirements,
    scoreRequirement,
    checkConditions,
    clearanceRank,
    CLEARANCE_LABELS,
    evaluateQuestDirect,
    recommendCertifications,
    rankMatrix,
    evidenceContribution,
    roleTopEvidence,
    computeSkills,
    uniqueCatalog,
    normalizeEcsfId,
    normalizeFrameworkMapping,
    normalizeQuest
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CyberEngine;
  }
  if (typeof window !== 'undefined') {
    global.CyberEngine = CyberEngine;
  }
})(typeof window !== 'undefined' ? window : this);
