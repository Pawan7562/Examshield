/**
 * Nexify Examina — Indian Legal, Privacy & Compliance Center Data
 * Strictly grounded in verified platform architecture & current Indian statutes
 * (checked Dec 2026):
 *  - DPDP Act, 2023 & DPDP Rules, 2025 (notified 13–14 Nov 2025; staggered rollout:
 *    Rules 1/2/17–21 immediate, Rule 4 Nov 2026, core Rules 3/5–16/22–23 May 13, 2027)
 *  - Information Technology Act, 2000 & SPDI Rules, 2011 (Rule 5(9) Grievance Officer)
 *  - CERT-In Cyber Security Directions (28 Apr 2022, u/s 70B(6) IT Act)
 *  - Consumer Protection Act, 2019 & E-Commerce Rules, 2020
 *  - RBI Payment Aggregator Guidelines & Tokenization norms (hosted Razorpay checkout)
 *  - RPwD Act, 2016 (Sections 42 & 46) & IS 17802 / WCAG 2.1 AA reference standards
 *
 * IMPORTANT: No fabricated certifications, ISO claims, or government approvals.
 */

export const LEGAL_META = {
  brandName: 'Nexify Examina',
  operatorName: 'Nexify Forge',
  location: 'Mohali, Punjab, India',
  address: 'Phase 8B / Sector 74, Industrial Area, Mohali, Punjab — 160055, India',
  email: 'support@nexifyforge.in',
  phone: '+91 9934290491',
  effectiveDate: 'December 19, 2026',
  lastUpdated: 'December 19, 2026',
  jurisdiction: 'Mohali, Punjab, India',
  dpdpRulesNotified: 'November 13–14, 2025 (staggered core effective date: May 13, 2027)',
};

export const COMPLIANCE_MATRIX = [
  {
    law: 'DPDP Act, 2023 & DPDP Rules, 2025',
    type: 'Mandatory (Staggered)',
    effective: 'Rules 1, 2, 17–21: Nov 2025 · Rule 4: Nov 2026 · Core Rules 3, 5–16, 22–23: May 13, 2027',
    notes: 'Requires clear privacy notice, explicit consent, Data Principal rights, security safeguards, breach reporting, grievance cap (90 days max), and verifiable parental consent (Sec. 9 & Rule 10) for users under 18.',
  },
  {
    law: 'IT Act, 2000 & SPDI Rules, 2011',
    type: 'Mandatory',
    effective: 'In force (until superseded upon full DPDP rollout)',
    notes: 'Sec. 43A reasonable security practices, Sec. 72A wrongful disclosure penalty, and Rule 5(9) Grievance Officer resolution within 30 days.',
  },
  {
    law: 'CERT-In Directions (28 Apr 2022, u/s 70B(6))',
    type: 'Mandatory',
    effective: 'In force',
    notes: '6-hour cyber incident reporting to CERT-In, 180-day rolling ICT log retention within India, NTP clock sync (NIC/NPL), and 5-year subscriber record retention where applicable.',
  },
  {
    law: 'Consumer Protection Act, 2019 & E-Commerce Rules, 2020',
    type: 'Mandatory (where applicable)',
    effective: 'In force',
    notes: 'Entity disclosures, Grievance Officer details, 48-hour acknowledgment & 1-month resolution SLA, no pre-ticked consent checkboxes, and transparent refund terms.',
  },
  {
    law: 'RBI Payment Aggregator & Tokenization Norms',
    type: 'Mandatory (via Razorpay)',
    effective: 'In force',
    notes: 'Hosted checkout via Razorpay; zero storage of raw card numbers or CVV on Nexify servers; refunds processed back to the original payment source.',
  },
  {
    law: 'RPwD Act, 2016 (Sec. 42 & 46) · IS 17802 / WCAG 2.1 AA',
    type: 'Mandatory principle / Best-practice benchmark',
    effective: 'Ongoing alignment (GIGW 3.0 & WCAG 2.1 AA as technical reference)',
    notes: 'Accessibility commitment for electronic platforms; independent IAAP audit & formal ACR/VPAT documentation recommended before large university/public tenders.',
  },
];

export const LEGAL_DOCUMENTS = [
  {
    slug: 'legal',
    route: '/legal',
    shortLabel: 'Trust & Legal Hub',
    navGroup: 'Overview',
    seoTitle: 'Legal, Privacy & Indian Regulatory Compliance Center | Nexify Examina',
    seoDesc: 'Central index of Nexify Examina privacy policy, terms, DPDP Act disclosures, CERT-In security notes, refund policy, grievance redressal, and accessibility statement.',
    title: 'Trust, Privacy & Indian Regulatory Compliance Center',
    badge: 'LEGAL & COMPLIANCE OVERVIEW',
    summary: 'Transparent policies explaining how Nexify Examina (operated by Nexify Forge) collects, processes, protects, and governs institutional and candidate data under applicable Indian laws.',
    statusNote: 'Prepared for transparent disclosure and pre-launch review by qualified Indian legal counsel. Publishing policy pages does not by itself constitute a legal compliance certification.',
    sections: [
      {
        heading: 'How to Read Our Compliance Posture',
        body: [
          'Nexify Examina is an online examination, coding assessment, and browser-based proctoring SaaS platform operated by Nexify Forge from Mohali, Punjab, India. We strictly distinguish between mandatory Indian legal obligations, staggered statutory commencement dates, recommended engineering best practices, and operational items requiring formal legal/audit sign-off.',
          'We do not display false ISO 27001, SOC 2, STQC, government approval, or "DPDP Certified" badges. Every technical statement in these documents matches our live platform architecture as audited on December 19, 2026.',
        ],
      },
      {
        heading: 'Pre-Launch Operational Items for Legal & Ops Sign-Off',
        bullets: [
          'Confirm registered legal entity status (Sole Proprietorship / LLP / Pvt. Ltd.), CIN/GSTIN (if registered), and complete registered office address with legal counsel.',
          'Formally appoint and publish a named Grievance Officer / Data Protection Contact (currently routed to the Nexify Forge Grievance Desk) and confirm escalation workflows.',
          'Implement verifiable parental/guardian consent workflows (e.g., institutional attestation or DigiLocker-compatible verification under DPDP Rule 10) for K-12 schools enrolling candidates under 18 prior to May 13, 2027.',
          'Verify automated 180-day India-resident ICT log retention, NIC/NPL NTP synchronization, and 6-hour CERT-In incident reporting runbooks on the production VPS.',
          'Complete an independent WCAG 2.1 AA / IS 17802 accessibility audit and prepare an Accessibility Conformance Report (ACR) prior to public-sector or university RFP submissions.',
          'Confirm GST invoicing format and tax registration status before switching Razorpay from Test Mode to live commercial billing.',
        ],
      },
    ],
  },
  {
    slug: 'privacy',
    route: '/privacy',
    shortLabel: 'Privacy Policy',
    navGroup: 'Core Policies',
    seoTitle: 'Privacy Policy (DPDP Act & IT Act) | Nexify Examina',
    seoDesc: 'How Nexify Examina collects, processes, protects, and deletes personal data for institutions, administrators, and students under India’s DPDP Act 2023 and IT Act 2000.',
    title: 'Privacy Policy',
    badge: 'DPDP ACT 2023 · IT ACT 2000',
    summary: 'This Privacy Policy explains how Nexify Forge ("we", "our", "us"), operator of Nexify Examina, collects, uses, stores, shares, and protects personal data.',
    statusNote: 'Aligned with the Information Technology Act, 2000, SPDI Rules, 2011, and readiness provisions of the Digital Personal Data Protection Act, 2023 & DPDP Rules, 2025 (core obligations effective May 13, 2027).',
    sections: [
      {
        heading: '1. Our Role: Data Fiduciary vs. Institutional Processor',
        bullets: [
          'For Website Visitors, Demo Enquiries & Institutional Admin Accounts: Nexify Forge acts as the Data Fiduciary determining why and how business contact and billing onboarding data are processed.',
          'For Student & Candidate Examination Data: The enrolling School, College, University, or Coaching Institute acts as the primary Data Fiduciary (controlling rosters, exam schedules, proctoring rules, and result publication), while Nexify Forge processes candidate data strictly on the institution’s documented instructions.',
        ],
      },
      {
        heading: '2. Categories of Personal Data Collected',
        bullets: [
          'Institutional & Admin Accounts: Name, designation, official email, phone number, institution name/type, hashed account password (bcrypt), subscription plan metadata, and Razorpay payment reference IDs (never raw card numbers or CVV).',
          'Demo & Support Enquiries: Institution name, type, contact person, official email, phone number, estimated cohort size, exam frequency, requirements, and source landing page attribution.',
          'Student / Candidate Records (provided by Institution or login): Full name, email, Student ID / Roll Number, department/batch metadata, hashed credentials, exam responses, code submissions, scores, timestamps, and exam access keys.',
          'Proctoring & Integrity Telemetry (only during proctored exams): On-device webcam presence indicators, multiple-face/no-face alerts, authorized invigilator live stream snapshots, microphone ambient sound-level indicators, screen-share permission state, fullscreen/tab-switch/focus events, and timestamped violation logs.',
          'Technical & Security Logs: IP address, browser/OS user agent, request timestamps, authentication events, and error diagnostics needed to prevent abuse and secure examinations.',
        ],
      },
      {
        heading: '3. Purposes of Processing & Zero Data Selling',
        body: [
          'Personal data is processed solely to: (a) create and administer authorized institutional and student accounts, (b) deliver timed MCQ, descriptive, and coding examinations, (c) enforce academic integrity rules configured by the institution, (d) dispatch login credentials, exam keys, and transactional notices via email, (e) verify subscription payments and process approved refunds, and (f) secure platform infrastructure against fraud or cyber incidents.',
          'We do NOT sell personal data, do NOT run third-party behavioral advertising, and do NOT use student exam or webcam data to train external public AI models.',
        ],
      },
      {
        heading: '4. Children’s Personal Data (Under 18 Years of Age)',
        body: [
          'Under Section 2(f) of India’s DPDP Act, 2023, any individual under 18 years of age is classified as a child. Schools, coaching institutes, and colleges enrolling minors must ensure lawful, verifiable parental or guardian consent is obtained prior to processing a minor’s personal data (Section 9 & Rule 10 of DPDP Rules, 2025, effective May 13, 2027).',
          'We do not engage in tracking for advertising, behavioral marketing, or targeted ads directed at minors.',
        ],
      },
      {
        heading: '5. Your Rights (Data Principal Rights)',
        bullets: [
          'Right to access a summary of personal data processed and associated processing activities.',
          'Right to correction, completion, updating, and erasure of inaccurate or no-longer-needed personal data (subject to mandatory exam audit or statutory retention).',
          'Right to withdraw consent given for optional communications or direct enquiries (note: withdrawal of mandatory exam-monitoring permissions during an active proctored test may prevent exam continuation per institutional rules).',
          'Right to grievance redressal through our Grievance Desk, and post-exhaustion escalation to the Data Protection Board of India (DPBI) once fully operational.',
          'Note for Students: Requests to modify academic records, exam scores, or official rosters should first be submitted to your College/School Administrator, who controls institutional records.',
        ],
      },
      {
        heading: '6. Sharing & Third-Party Service Providers',
        body: [
          'We share personal data only with necessary technical processors under contractual confidentiality: Razorpay (hosted payment processing), Brevo (transactional email delivery), infrastructure hosting providers running our dedicated PostgreSQL 18 and Redis environment, and browser-fetched static libraries (Google Fonts; MediaPipe WASM/model CDN during active proctored exams). Full details appear in our Data Collection & Processing Disclosure.',
        ],
      },
    ],
  },
  {
    slug: 'terms',
    route: '/terms',
    shortLabel: 'Terms & Conditions',
    navGroup: 'Core Policies',
    seoTitle: 'Terms and Conditions | Nexify Examina',
    seoDesc: 'Terms governing institutional subscriptions, Super Admin approval, acceptable exam use, intellectual property, liability, and governing law for Nexify Examina.',
    title: 'Terms and Conditions',
    badge: 'INSTITUTIONAL & USER TERMS',
    summary: 'These Terms and Conditions govern access to and use of the Nexify Examina website, institutional admin console, invigilation room, coding sandbox, and student exam portal.',
    statusNote: 'Mandatory commercial and user-agreement framework under the Indian Contract Act, 1872 and Consumer Protection Act, 2019 where applicable.',
    sections: [
      {
        heading: '1. Account Eligibility & Mandatory Super Admin Approval',
        body: [
          'Institutional accounts may be created only by authorized representatives of schools, colleges, universities, coaching institutes, or assessment organizations. Every newly registered institution — whether on a pilot/trial or a paid plan — remains in a "Pending Approval" state with zero dashboard access until reviewed and explicitly approved by a Nexify Examina Super Administrator.',
          'For paid registrations, subscription duration begins on the date of Super Admin approval rather than the date of checkout. If an institutional registration is rejected, any captured subscription payment is refunded to the original payment source per our Refund & Cancellation Policy.',
        ],
      },
      {
        heading: '2. Institutional & Candidate Responsibilities',
        bullets: [
          'Institutions are responsible for accurate student rosters, valid exam rules, informing students of proctoring requirements beforehand, obtaining required consents (including parental consent for minors under 18), and reviewing automated flags before taking disciplinary action.',
          'Candidates must use genuine credentials, respect exam rules, refrain from unauthorized devices/assistance, and avoid tampering with browser lockdown mechanisms or coding sandboxes.',
        ],
      },
      {
        heading: '3. Acceptable Use & Prohibited Conduct',
        bullets: [
          'No attempts to reverse-engineer, exploit, overload, scrape, or bypass tenant isolation, authentication, rate limits, or sandboxed code execution containers.',
          'No uploading unlawful, defamatory, malicious, or copyright-infringing examination materials.',
          'No submitting malicious payloads (fork bombs, network probes, credential theft scripts) inside the multi-language coding IDE.',
        ],
      },
      {
        heading: '4. Billing, Quotas & Service Modifications',
        body: [
          'Plans are billed in Indian Rupees (INR) according to published seat and monthly assessment quotas. Applicable taxes (such as GST, if applicable and registered) are disclosed before checkout or itemized on invoices. Accounts that exceed fair-use concurrency limits or breach acceptable use may be temporarily throttled or suspended with notice where feasible.',
        ],
      },
      {
        heading: '5. Intellectual Property',
        body: [
          'Nexify Examina software, interface design, documentation, and brand assets remain the property of Nexify Forge. Institutions retain full ownership of their uploaded question banks, syllabi, student rosters, and official academic results.',
        ],
      },
      {
        heading: '6. Disclaimers, Liability & Governing Law',
        body: [
          'While we engineer for high concurrency and auto-save resilience, uninterrupted exam execution also depends on candidate hardware, local internet connectivity, and browser permissions. To the maximum extent permitted by Indian law, Nexify Forge is not liable for indirect or consequential losses resulting from campus network failures or unilateral institutional grading decisions.',
          'These Terms are governed by the laws of India. Disputes are subject to the competent courts at Mohali, Punjab, India, after exhausting our internal Grievance Redressal process.',
        ],
      },
    ],
  },
  {
    slug: 'cookie-policy',
    route: '/cookie-policy',
    shortLabel: 'Cookie & Storage Policy',
    navGroup: 'Core Policies',
    seoTitle: 'Cookie & Browser Storage Policy | Nexify Examina',
    seoDesc: 'Transparent inventory of cookies, localStorage, sessionStorage, and third-party requests used by Nexify Examina. Zero third-party advertising trackers.',
    title: 'Cookie & Browser Storage Policy',
    badge: 'TRANSPARENT STORAGE AUDIT',
    summary: 'Verified directly against our production frontend codebase: Nexify Examina does NOT use third-party advertising cookies, Google Analytics pixels, or behavioral cross-site trackers.',
    statusNote: 'Best-practice transparency aligned with DPDP notice requirements and IT Act disclosure standards. If analytics scripts are added later, this policy and a consent banner must be updated prior to activation.',
    sections: [
      {
        heading: '1. Strictly Necessary Browser Storage We Actually Use',
        table: {
          headers: ['Storage Mechanism', 'Key / Purpose', 'Category', 'Duration'],
          rows: [
            ['localStorage', 'accessToken, refreshToken, user — keeps signed-in admins/students authenticated', 'Strictly Necessary', 'Until logout or token expiry'],
            ['localStorage', 'theme / nx-theme-v7 — remembers light/dark dashboard preference', 'Functional', 'Persistent until cleared'],
            ['localStorage', 'Remembered login identifier (optional convenience on Sign In)', 'Functional', 'Until cleared by user'],
            ['sessionStorage', 'pendingExamKey, temporary dashboard/exam caches, last_exam_error', 'Strictly Necessary', 'Cleared when browser tab closes'],
            ['localStorage (Exam backup)', 'Local resilient backup of active exam answers during momentary Wi-Fi drops', 'Strictly Necessary', 'Cleared upon submission / reset'],
          ],
        },
      },
      {
        heading: '2. External Network Requests (No Ad Cookies)',
        bullets: [
          'Google Fonts (fonts.googleapis.com / fonts.gstatic.com): Loads Inter, Plus Jakarta Sans, and JetBrains Mono typography.',
          'MediaPipe Vision CDN (cdn.jsdelivr.net & storage.googleapis.com): Loaded only inside active proctored exams so face detection runs locally on the candidate’s browser instead of sending continuous raw video to third parties.',
          'Razorpay Checkout (checkout.razorpay.com): Loaded dynamically only when an institutional administrator opens plan checkout or billing upgrades.',
        ],
      },
      {
        heading: '3. Managing Browser Storage',
        body: [
          'You can clear localStorage, sessionStorage, or cookies at any time via your browser settings. Note that clearing strictly necessary authentication keys during an active session will sign you out and may interrupt an in-progress exam.',
        ],
      },
    ],
  },
  {
    slug: 'data-processing',
    route: '/data-processing',
    shortLabel: 'Data Processing Disclosure',
    navGroup: 'Data & Consent',
    seoTitle: 'Data Collection & Processing Disclosure | Nexify Examina',
    seoDesc: 'Detailed technical inventory of data collected, storage locations, Redis buffering, PostgreSQL 18 persistence, and third-party processors used by Nexify Examina.',
    title: 'Data Collection & Processing Disclosure',
    badge: 'SUB-PROCESSOR & DATA FLOW DISCLOSURE',
    summary: 'A technical breakdown of what data enters Nexify Examina, how it moves across our infrastructure, and which external sub-processors are involved.',
    statusNote: 'Prepared to assist Colleges, Universities, and Data Protection Officers conducting vendor due diligence under DPDP Act, 2023 & IT Act, 2000.',
    sections: [
      {
        heading: '1. End-to-End Platform Data Flows',
        table: {
          headers: ['Workflow', 'Data Processed', 'Processing System', 'Storage / Protection'],
          rows: [
            ['Authentication', 'Email/ID/Roll No, password hash, role & tenant ID', 'Node.js API + Redis Fast-Auth Cache', 'bcrypt hashed; signed JWT; tenant-scoped queries'],
            ['Exam Delivery & Auto-Save', 'Question IDs, selected options, descriptive text, code snippets', 'Redis Write-Behind Queue → PostgreSQL 18', 'Buffered every few seconds; persisted to primary DB'],
            ['Coding Evaluation', 'Candidate source code, stdin, stdout, test-case results', 'Sandboxed code execution runtime', 'Time/memory bounded execution; results stored in DB'],
            ['AI Proctoring', 'Local webcam frames (on-device MediaPipe), audio dB level, tab/focus events', 'Candidate Browser → Socket.IO → Admin Console', 'Violation metadata & timestamps stored in audit logs'],
            ['Enquiries & Credentials', 'Contact details, exam access keys, status notifications', 'Brevo transactional email API', 'Sent over TLS; stored in enquiries/audit tables'],
            ['Subscription Billing', 'Plan tier, order ID, payment ID, signature verification', 'Razorpay hosted checkout', 'HMAC signature verified; zero card/CVV stored'],
          ],
        },
      },
      {
        heading: '2. Infrastructure & Sub-Processor Transparency',
        bullets: [
          'Primary Database & Cache: Dedicated self-hosted VPS environment running PostgreSQL 18, Redis, and a 16-node load-balanced Node.js cluster behind TLS/HTTPS Nginx.',
          'Payment Processor: Razorpay Software Private Limited (India) — PCI-DSS compliant hosted checkout & signature verification.',
          'Transactional Email Service: Brevo (formerly Sendinblue) — used strictly for login credentials, Exam Access Keys, password resets, and enquiry confirmations.',
          'Client-Side Vision Models: MediaPipe WASM/TFLite assets fetched from jsDelivr / Google Storage CDN directly to the candidate’s browser during proctored exams.',
        ],
      },
    ],
  },
  {
    slug: 'data-notice',
    route: '/data-notice',
    shortLabel: 'Consent & Data Usage Notice',
    navGroup: 'Data & Consent',
    seoTitle: 'User Consent & Data Usage Notice | Nexify Examina',
    seoDesc: 'Plain-language notice explaining what personal data Nexify Examina collects, why consent is requested, how to withdraw consent, and minor consent rules.',
    title: 'User Consent & Data Usage Notice',
    badge: 'DPDP RULE 3 READINESS NOTICE',
    summary: 'Plain-language itemized notice provided prior to submitting enquiries, registering institutions, or starting proctored examinations.',
    statusNote: 'Structured to align with DPDP Act Sec. 5–6 & Rule 3 itemized notice principles (mandatory commencement May 13, 2027) and Consumer Protection (E-Commerce) Rules 2020 (no pre-ticked checkboxes).',
    sections: [
      {
        heading: 'Itemized Purpose & Consent Summary',
        bullets: [
          'Demo & Contact Forms: When you tick the unchecked consent box and submit an enquiry, we use your name, institution, email, phone, and requirements strictly to respond, schedule your walkthrough, and maintain internal lead-tracking records.',
          'Institution Registration: Submitted institution and administrator details are processed to verify eligibility, process any selected Razorpay plan checkout, and await Super Admin approval prior to portal activation.',
          'Student Login & Exam Taking: Student identity details and exam answers are processed under the authority of the conducting educational institution to deliver, proctor, evaluate, and preserve official examination records.',
          'Webcam, Microphone & Screen Permissions: Requested explicitly through standard browser permission prompts before starting a proctored exam. No camera or microphone access occurs silently outside an authorized exam flow.',
        ],
      },
      {
        heading: 'Affirmative Consent & How to Withdraw',
        body: [
          'Nexify Examina does not use pre-ticked checkboxes for marketing, enquiries, or legal agreements. To withdraw consent for direct marketing/enquiry processing or request deletion of your contact lead, email support@nexifyforge.in with the subject "Consent Withdrawal Request".',
          'For institutional student records or minors under 18, withdrawal requests are coordinated with the conducting School or College Administrator (the primary Data Fiduciary).',
        ],
      },
    ],
  },
  {
    slug: 'refund-policy',
    route: '/refund-policy',
    shortLabel: 'Refund & Cancellation Policy',
    navGroup: 'Billing & Consumer',
    seoTitle: 'Refund and Cancellation Policy | Nexify Examina',
    seoDesc: 'Transparent INR subscription cancellation, unapproved-account refunds, refund-to-source execution, and 5–7 business day processing timelines for Nexify Examina.',
    title: 'Refund & Cancellation Policy',
    badge: 'RAZORPAY / RBI & E-COMMERCE ALIGNED',
    summary: 'Clear, predictable rules for cancelling Nexify Examina institutional subscriptions and receiving refunds — with explicit timelines and refund-to-source execution.',
    statusNote: 'Aligned with Consumer Protection (E-Commerce) Rules, 2020 and RBI Payment Aggregator guidelines (no vague "at management discretion" clauses).',
    sections: [
      {
        heading: '1. Registration Rejected or Cancelled Before Approval',
        body: [
          'Every new institution registration undergoes Super Admin review prior to dashboard activation. If a paid institutional registration is rejected by our review team — or if the applicant requests cancellation before approval — 100% of the captured subscription amount is initiated for refund to the original payment source within 2 business days of rejection/cancellation.',
        ],
      },
      {
        heading: '2. Subscription Cancellations After Activation',
        bullets: [
          'Monthly Subscriptions: You may cancel before the next billing cycle by emailing support@nexifyforge.in or submitting a request from your institutional contact email. Access remains active until the end of the paid period; no partial-month refunds apply once active exam slots have been consumed.',
          'Annual Subscriptions: Cancellation within 7 calendar days of initial activation with zero live exams conducted qualifies for a 100% refund. After 7 days or once live examinations are conducted, unused remaining full months may be cancelled without further renewal charges; pro-rata adjustments are evaluated transparently on documented written request.',
          'Duplicate / Failed Debits: Any duplicate charge or debited-but-unrecorded payment confirmed via Razorpay reconciliation is refunded automatically to the original source within 5–7 business days.',
        ],
      },
      {
        heading: '3. Refund Method, Timeline & Gateway Fees',
        bullets: [
          'Refund-to-Source Mandate: All approved refunds are credited strictly back to the original payment instrument (card, UPI ID, net banking account, or wallet) via Razorpay, in compliance with RBI Payment Aggregator guidelines.',
          'Processing Timeline: Refunds typically settle in the customer’s bank/card statement within 5–7 business days after initiation (subject to issuing bank clearing times).',
          'No Raw Card Storage: Nexify Examina never collects, transmits directly, or stores raw card numbers, CVV, or UPI PINs.',
          'Taxes & Billing Note: Pricing is listed in INR. Final tax treatment (including GST where applicable and registered) is disclosed at checkout/invoicing.',
        ],
      },
    ],
  },
  {
    slug: 'grievance',
    route: '/grievance',
    shortLabel: 'Grievance Redressal',
    navGroup: 'Billing & Consumer',
    seoTitle: 'Grievance Redressal & Contact Officer | Nexify Examina',
    seoDesc: 'Official Grievance Redressal Desk contact details, 48-hour acknowledgment SLA, 30-day resolution timeline, and escalation path under Indian law.',
    title: 'Grievance Redressal & Contact Information',
    badge: 'E-COMMERCE RULES 2020 · SPDI · DPDP',
    summary: 'Official mechanism for resolving consumer, billing, privacy, proctoring-flag, accessibility, or data-rights complaints in accordance with Indian statutory timelines.',
    statusNote: 'Notice for pre-launch legal review: Verify and formally record the named individual Grievance Officer designation before live commercial rollout.',
    sections: [
      {
        heading: '1. Entity & Grievance Desk Contact Details',
        table: {
          headers: ['Field', 'Published Information'],
          rows: [
            ['Platform / Brand', 'Nexify Examina'],
            ['Operating Entity', 'Nexify Forge (Legal registration details verified on institutional agreements)'],
            ['Designated Desk', 'Grievance & Compliance Redressal Desk, Nexify Forge (named officer designation finalized prior to commercial filing)'],
            ['Headquarters Address', 'Phase 8B / Sector 74, Industrial Area, Mohali, Punjab — 160055, India'],
            ['Official Grievance Email', 'support@nexifyforge.in (Subject line: "GRIEVANCE — [Category]")'],
            ['Phone / Escalation Line', '+91 9934290491 (Mon–Sat, 9:00 AM – 7:00 PM IST)'],
          ],
        },
      },
      {
        heading: '2. Statutory Resolution Timelines',
        bullets: [
          'Acknowledgment: Within 48 hours of receiving a written grievance (Consumer Protection (E-Commerce) Rules, 2020).',
          'Standard Resolution Target: Within 30 calendar days (1 month) from receipt (IT SPDI Rules, 2011 Rule 5(9) & E-Commerce Rules, 2020).',
          'DPDP Act Statutory Cap: Under Rule 14(3) of the DPDP Rules, 2025 (effective May 13, 2027), our internal privacy grievance closure timeline shall never exceed 90 days.',
        ],
      },
      {
        heading: '3. Escalation Path',
        body: [
          'Students contesting an exam warning, flag, or score should first contact their College/School Exam Controller, because academic decisions are controlled solely by the institution. If a privacy or data-protection grievance remains unresolved after exhausting our internal desk, Data Principals may escalate to the Data Protection Board of India (DPBI) once notified procedures are live, or seek appropriate relief under the Consumer Protection Act, 2019.',
        ],
      },
    ],
  },
  {
    slug: 'data-retention',
    route: '/data-retention',
    shortLabel: 'Data Retention & Deletion',
    navGroup: 'Data & Consent',
    seoTitle: 'Data Retention and Deletion Policy | Nexify Examina',
    seoDesc: 'Retention schedules for student exam logs, ICT security logs (CERT-In 180-day requirement), billing records, enquiries, and deletion request workflows.',
    title: 'Data Retention & Deletion Policy',
    badge: 'CERT-IN 180-DAY · DPDP ERASURE',
    summary: 'How long different categories of personal, examination, payment, and security data are retained, and how institutions or individuals request erasure.',
    statusNote: 'Aligns policy targets with CERT-In April 2022 log retention directions and DPDP purpose-limitation principles; verify automated purge schedules during VPS operations review.',
    sections: [
      {
        heading: '1. Retention Schedule by Data Category',
        table: {
          headers: ['Data Category', 'Target Retention Period', 'Basis / Governing Standard'],
          rows: [
            ['Active Redis Exam & Auth Buffers', 'Short-lived (session expiry / exam completion + buffer)', 'Operational auto-save resilience'],
            ['Student Exam Submissions & Violation Audit Logs', 'Active institutional contract term, or as requested by the College/University (deleted within 30 days of verified closure request)', 'Academic governance & dispute review'],
            ['ICT / Security / Access Logs', 'Rolling minimum of 180 days (within India jurisdiction target)', 'CERT-In Directions (28 Apr 2022) u/s 70B(6) IT Act'],
            ['Institutional Subscriber & Billing Records', '5 years after account closure (or up to 8 years if required under applicable Indian tax/accounting law)', 'CERT-In subscriber rule / Indian accounting laws'],
            ['Demo & Sales Enquiry Leads', 'Up to 24 months from last interaction, or earlier on deletion request', 'Business communication & lead tracking'],
          ],
        },
      },
      {
        heading: '2. Deletion Requests & Exceptions',
        body: [
          'Institutions may request deletion of completed batch rosters, retired exams, or an entire tenant workspace by emailing support@nexifyforge.in from the registered administrator address. Verified erasure requests are processed within 30 days on active databases, with encrypted backup archives cycling out according to backup retention schedules.',
          'Retention may be extended only where strictly required by Indian law, court order, active academic malpractice dispute, or tax/security audit obligations.',
        ],
      },
    ],
  },
  {
    slug: 'proctoring-disclosure',
    route: '/proctoring-disclosure',
    shortLabel: 'Proctoring Disclosure',
    navGroup: 'Proctoring & Security',
    seoTitle: 'Examination Monitoring & Proctoring Disclosure | Nexify Examina',
    seoDesc: 'Clear explanation of webcam face tracking via on-device MediaPipe, microphone ambient monitoring, screen sharing, kiosk lockdown, and human review safeguards.',
    title: 'Examination Monitoring & Proctoring Disclosure',
    badge: 'CANDIDATE TRANSPARENCY NOTICE',
    summary: 'Plain-language disclosure explaining exactly what happens to your webcam, microphone, screen, and browser activity during a Nexify Examina proctored assessment.',
    statusNote: 'Mandatory transparency best practice for high-trust online examinations and fair student notice.',
    sections: [
      {
        heading: '1. What Is Monitored During a Proctored Exam',
        bullets: [
          'Webcam & On-Device MediaPipe Vision: Runs locally inside your browser to detect whether a single face is present, whether the camera is disconnected/blocked, or whether multiple faces appear. Continuous raw video is NOT sent to external AI servers.',
          'Authorized Invigilator Feed: When enabled by your institution, live video frames/snapshots stream over encrypted WebSocket connections solely to authorized faculty invigilators supervising your exam.',
          'Microphone Audio Thresholds: Monitors ambient decibel levels to alert proctors of background speech or microphone muting. We do not perform hidden voice biometric identification or emotion profiling.',
          'Entire-Screen Share Preflight: Requested explicitly before the timer begins so your institution can verify single-screen compliance.',
          'Browser Kiosk & Activity Signals: Tracks fullscreen exits, tab switches / window blurs (configurable 3-strike policy), blocked copy/paste/right-click events, and restricted shortcuts.',
        ],
      },
      {
        heading: '2. Zero Invasive Downloads & Zero Background Spying',
        body: [
          'Nexify Examina requires zero desktop `.exe`/`.pkg` installers, zero kernel drivers, and zero browser extensions. Monitoring activates strictly inside the exam tab after you grant browser permissions, and stops completely the moment your exam is submitted or the tab is closed.',
        ],
      },
      {
        heading: '3. Human-in-the-Loop Fairness & Accommodations',
        body: [
          'Automated alerts are decision-support signals only. Nexify Examina does not permanently fail, expel, or grade-penalize any candidate purely by algorithm — College Administrators retain final review authority over every violation timeline. Candidates needing medical, assistive-technology, or disability accommodations should notify their institution before exam day.',
        ],
      },
    ],
  },
  {
    slug: 'security-disclosure',
    route: '/security-disclosure',
    shortLabel: 'Security & CERT-In',
    navGroup: 'Proctoring & Security',
    seoTitle: 'Security, CERT-In & Responsible Data Handling | Nexify Examina',
    seoDesc: 'Technical security architecture, tenant isolation, TLS/JWT protections, CERT-In 6-hour incident response readiness, and responsible vulnerability disclosure.',
    title: 'Security & Responsible Data Handling',
    badge: 'TECHNICAL SAFEGUARDS & CERT-IN',
    summary: 'Factual overview of our live technical security controls, CERT-In readiness objectives, and responsible vulnerability disclosure process.',
    statusNote: 'Transparency statement: Nexify Examina does not currently claim ISO 27001, SOC 2 Type II, or STQC certification. Independent third-party penetration testing is recommended before high-stakes public tenders.',
    sections: [
      {
        heading: '1. Live Platform Security Controls',
        bullets: [
          'Transport Encryption: All public and application traffic runs over HTTPS/TLS via Nginx reverse proxy.',
          'Authentication & Access Control: Passwords hashed with bcrypt; signed JWT access/refresh tokens; strict role-based separation (`student`, `college_admin`, `super_admin`) and database-level tenant scoping.',
          'Approval Gate: New institutional registrations remain locked until Super Admin review and approval — preventing unauthorized self-service dashboard access.',
          'Result Locking: Exam scores remain blocked at the backend query layer until explicitly published by the College Administrator.',
          'Payment Safety: Hosted Razorpay checkout with server-side HMAC signature verification; zero cardholder PAN/CVV storage.',
          'Abuse Protection: Dedicated API rate-limit buckets protect authentication, enquiry forms, and payment endpoints.',
        ],
      },
      {
        heading: '2. CERT-In Directions (28 Apr 2022) Readiness',
        bullets: [
          '6-Hour Incident Reporting: Security incidents covered by the CERT-In Annexure are triaged immediately via internal escalation toward statutory notification within 6 hours of detection.',
          '180-Day India-Resident ICT Logs: Target architecture retains firewall, proxy, authentication, and application audit logs for a rolling 180-day window synced to Indian Standard Time (NIC/NPL NTP reference).',
          'Operational Verification Note: Ongoing infrastructure audits should confirm automated log rotation, encrypted off-box backup storage in India, and formally registered CERT-In Point-of-Contact filings.',
        ],
      },
      {
        heading: '3. Responsible Vulnerability Disclosure',
        body: [
          'If you discover a security vulnerability affecting Nexify Examina, please report it responsibly to support@nexifyforge.in with the subject "SECURITY DISCLOSURE", steps to reproduce, and impact summary. Do not access, modify, or exfiltrate other tenants’ or students’ data while testing.',
        ],
      },
    ],
  },
  {
    slug: 'accessibility',
    route: '/accessibility',
    shortLabel: 'Accessibility Statement',
    navGroup: 'Proctoring & Security',
    seoTitle: 'Accessibility Statement (RPwD Act & WCAG 2.1 AA) | Nexify Examina',
    seoDesc: 'Nexify Examina accessibility commitment referencing India’s RPwD Act 2016, IS 17802, WCAG 2.1 AA, and candidate exam accommodation support.',
    title: 'Accessibility Statement',
    badge: 'RPWD ACT 2016 · WCAG 2.1 AA REFERENCE',
    summary: 'Our commitment to inclusive digital examination access in alignment with the principles of India’s Rights of Persons with Disabilities (RPwD) Act, 2016 and WCAG 2.1 AA.',
    statusNote: 'Best-practice alignment statement. We do not claim formal IAAP / STQC / GIGW 3.0 certification at this stage; independent accessibility auditing is on our institutional roadmap.',
    sections: [
      {
        heading: '1. Current Technical Practices',
        bullets: [
          'Semantic HTML landmarks (`header`, `nav`, `main`, `footer`), labeled form controls, and visible keyboard focus indicators across public navigation and modal dialogs.',
          'Support for `prefers-reduced-motion` across landing page animations and visual transitions.',
          'Closed-caption `<track>` support on the platform overview walkthrough video.',
          'High-contrast Navy/White/Royal Blue typography on public and dashboard pages designed for legibility across desktop and mobile screens.',
        ],
      },
      {
        heading: '2. Candidate Accommodations & Ongoing Improvements',
        body: [
          'Online examination environments (such as strict fullscreen timers, coding editors, or webcam proctoring prompts) can present barriers for screen-reader users or candidates requiring extended time or assistive tools. Institutions should contact support@nexifyforge.in prior to scheduled exams for guidance on relaxed settings or alternate delivery.',
          'To report an accessibility barrier on any Nexify Examina page, email support@nexifyforge.in with the subject "ACCESSIBILITY FEEDBACK". We acknowledge feedback within 48 hours and prioritize verified usability fixes.',
        ],
      },
    ],
  },
];

export const LEGAL_DOC_BY_SLUG = LEGAL_DOCUMENTS.reduce((acc, doc) => {
  acc[doc.slug] = doc;
  return acc;
}, {});
