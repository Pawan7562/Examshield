/**
 * Nexify Examina — Centralized Landing Page Copy, Metrics & Product Capabilities
 * Strictly aligned with verified platform architecture and live capabilities.
 */

export const BRAND_INFO = {
  name: 'Nexify Examina',
  legalName: 'Nexify Examina (Nexify Forge)',
  tagline: 'Online Examination, Coding Assessment & AI Proctoring Platform',
  foundedDate: 'Feb 2025',
  founder: 'Pawan Kumar Yadav',
  hqLocation: 'Mohali, Punjab, India',
  phone: '+91 9934290491',
  email: 'support@nexifyforge.in',
  website: 'https://exam.nexifyforge.in/',
  statusText: '16-Node Cluster Operational',
};

export const PORTAL_LINKS = {
  studentLogin: '/student/login',
  studentDashboard: '/student/dashboard',
  collegeAdminLogin: '/login',
  superAdminLogin: '/super-admin/login',
  registerInstitution: '/admin/register',
  features: '/features',
  howItWorks: '/how-it-works',
  pricing: '/pricing',
  about: '/about',
  contact: '/contact',
  demoRequest: '/book-demo',
  pilotRequest: '/book-demo',
  blog: '/blog',
  faq: '/faq',
};

export const VERIFIED_METRICS = [
  {
    value: '2,000+',
    label: 'Concurrent Exam Capacity',
    caption: 'Cluster-tested simultaneous student sessions',
  },
  {
    value: '0 MB',
    label: 'Zero Client Installation',
    caption: '100% browser-native on Chrome, Edge & Safari',
  },
  {
    value: '10+',
    label: 'Assessment & Code Engines',
    caption: 'MCQ, Subjective & C++ / Python / Java / JS IDE',
  },
  {
    value: '6-Layer',
    label: 'AI & Browser Integrity',
    caption: 'Face tracking, fullscreen lock & audio monitor',
  },
];

export const INSTITUTION_SEGMENTS = [
  {
    id: 'colleges',
    title: 'Engineering & Degree Colleges',
    description: 'Automate mid-semester tests, coding practicals, and placement drives across all departments.',
    link: '/college-examination-software',
    tag: 'Colleges',
  },
  {
    id: 'universities',
    title: 'State & Private Universities',
    description: 'Coordinate synchronized semester exams for thousands of students across affiliated campuses.',
    link: '/university-examination-software',
    tag: 'Universities',
  },
  {
    id: 'schools',
    title: 'CBSE, ICSE & State Schools',
    description: 'Create syllabus-based periodic tests and mock board papers with automated scorecards.',
    link: '/school-examination-software',
    tag: 'K-12 Schools',
  },
  {
    id: 'coaching',
    title: 'Coaching & Test Series',
    description: 'Deliver JEE, NEET, and aptitude mock series with negative marking and instant rankings.',
    link: '/coaching-institute-examination-software',
    tag: 'Test Series',
  },
];

export const ASSESSMENT_FORMATS = [
  {
    id: 'mcq',
    badge: 'Objective Engine',
    title: 'MCQs & Negative Marking',
    description: 'Conduct timed single-choice and multi-choice tests with question randomization, option shuffling, and configurable +4 / -1 scoring.',
    highlights: ['Per-question randomization', 'Negative marking support', 'Instant automatic scoring'],
    iconName: 'CheckSquare',
  },
  {
    id: 'coding',
    badge: 'Sandboxed Compiler',
    title: 'Multi-Language Coding IDE',
    description: 'Built-in code editor with automated public and hidden test-case evaluation across C++, Python 3, Java, JavaScript, Go, Rust, and TypeScript.',
    highlights: ['Hidden test-case grading', 'Custom input dry runs', 'Execution time & memory limits'],
    iconName: 'Code2',
  },
  {
    id: 'subjective',
    badge: 'Faculty Grading',
    title: 'Descriptive & Practical Exams',
    description: 'Collect structured long-form responses for university theory papers and evaluate answer scripts cleanly through the faculty moderation dashboard.',
    highlights: ['Dedicated faculty review queue', 'Per-question marks moderation', 'Controlled result publishing'],
    iconName: 'FileText',
  },
  {
    id: 'ai-gen',
    badge: 'Instructor Productivity',
    title: 'AI Question Paper Studio',
    description: 'Generate topic-wise MCQ sets and algorithmic coding challenges by difficulty level in seconds, or upload existing question banks.',
    highlights: ['Topic & difficulty controls', 'Coding signature templates', 'Direct exam assignment'],
    iconName: 'Sparkles',
  },
];

export const PROCTORING_LAYERS = [
  {
    id: 'face-ai',
    badge: 'On-Device Computer Vision',
    title: 'MediaPipe Biometric Face Tracking',
    description: 'Continuously verifies candidate presence via client-side neural face detection, flagging empty frames, multiple people in camera, and interrupted webcams.',
    tags: ['Single-Person Check', 'No-Face Alerts', 'Camera Disconnect Lock'],
    iconName: 'ScanFace',
  },
  {
    id: 'kiosk-lock',
    badge: 'Browser Quarantine',
    title: 'Fullscreen Kiosk & Tab Enforcement',
    description: 'Locks the active exam window into browser fullscreen, tracks window blur and tab switches in real time, and auto-submits sessions on 3-strike policy breaches.',
    tags: ['Fullscreen Guard', 'Tab-Switch Strikes', 'Instant Violation Logs'],
    iconName: 'LockKeyhole',
  },
  {
    id: 'clipboard-guard',
    badge: 'Content Protection',
    title: 'Copy-Paste, Right-Click & Hotkey Block',
    description: 'Prevents unauthorized copying of exam questions, disables right-click context inspection, and blocks restricted developer shortcuts during active sessions.',
    tags: ['Clipboard Disabled', 'Context Menu Lock', 'Question Leakage Guard'],
    iconName: 'ShieldAlert',
  },
  {
    id: 'acoustic-monitor',
    badge: 'Audio Telemetry',
    title: 'Real-Time Ambient Voice Detection',
    description: 'Analyzes microphone decibel thresholds continuously during the exam to flag background speech, whispered assistance, and microphone muting attempts.',
    tags: ['Decibel Thresholds', 'Voice Activity Alerts', 'Mic Continuity Check'],
    iconName: 'Mic',
  },
  {
    id: 'preflight',
    badge: '4-Step Readiness',
    title: 'Entire-Screen & Hardware Verification',
    description: 'Enforces a structured preflight check confirming live webcam video, active microphone signal, and entire-screen share permissions before unlocking the exam timer.',
    tags: ['Entire-Screen Prompt', 'Audio Meter Check', 'Zero-Plugin Preflight'],
    iconName: 'MonitorCheck',
  },
  {
    id: 'resilience',
    badge: 'Zero Data Loss',
    title: 'Redis Auto-Save & Resume Recovery',
    description: 'Every selected answer and code snippet is buffered automatically every few seconds with PostgreSQL persistence, allowing seamless recovery after power or Wi-Fi drops.',
    tags: ['Write-Behind Buffer', 'IST Synced Timers', 'Session Resume'],
    iconName: 'DatabaseZap',
  },
];

export const PLATFORM_WORKSPACES = [
  {
    id: 'invigilator',
    tabLabel: 'Live Invigilation Cockpit',
    eyebrow: 'Real-Time Proctoring Room',
    title: 'Supervise active candidates and intervene instantaneously',
    description: 'Monitor live candidate webcam frames, filter active sessions by violation risk, receive audio alert chimes, issue warnings, pause/resume, or broadcast instructions across the room.',
    routeBadge: '/admin/monitoring',
    bullets: [
      'Live WebSocket video frames with instant alert chimes',
      'Send direct warnings, force terminate, or resume sessions',
      'Broadcast exam-wide announcements to all active rooms',
      'Inspect complete per-student violation activity timelines',
    ],
    mockData: {
      examTitle: 'CS-304 Data Structures & Algorithms Mid-Term',
      activeCount: 142,
      flaggedCount: 2,
      candidates: [
        { name: 'Aarav Sharma', roll: '2420512', status: 'Verified · Focused', risk: 'safe', info: 'Fullscreen Locked' },
        { name: 'Priya Nair', roll: '2420534', status: 'Tab Switch Alert (1/3)', risk: 'warn', info: 'Focus Regained' },
        { name: 'Rohan Verma', roll: '2420588', status: 'Face Verified · Coding IDE', risk: 'safe', info: 'All Tests Running' },
        { name: 'Ananya Iyer', roll: '2420601', status: 'Multiple Faces Flagged', risk: 'alert', info: 'Review Recommended' },
      ],
    },
  },
  {
    id: 'admin',
    tabLabel: 'College Admin Console',
    eyebrow: 'Institutional Management',
    title: 'Manage departments, student rosters, exams & result approvals',
    description: 'Centralize college assessment workflows from Excel/CSV roster imports and automated credential emails to subjective answer grading and official transcript release.',
    routeBadge: '/admin/dashboard',
    bullets: [
      '1-click Excel/CSV bulk student enrollment with auto-generated IDs',
      'Automated email dispatch for login credentials and Exam Access Keys',
      'Student password reset assistance queue right in admin console',
      'Results remain safely locked until College Admin approves & publishes',
    ],
    mockData: {
      collegeName: 'Departmental Exam Control',
      stats: [
        { label: 'Roster Sync', value: 'Excel / CSV', note: 'Instant Roll Mapping' },
        { label: 'Dispatch Engine', value: 'Automated', note: 'Credentials + Exam Key' },
        { label: 'Grade Control', value: 'Moderation', note: 'Publish When Ready' },
      ],
      recentActions: [
        { action: 'CS-2026 Batch Imported', detail: '240 students mapped with auto-credentials' },
        { action: 'Exam Invitation Dispatched', detail: 'Unique Exam Key issued via email & portal' },
        { action: 'Results Pending Approval', detail: 'MCQ & Coding auto-graded; awaiting publish' },
      ],
    },
  },
  {
    id: 'student',
    tabLabel: 'Student Exam Room',
    eyebrow: 'Distraction-Free Candidate Experience',
    title: 'Browser-native testing with ID, Roll No, or Exam Key login',
    description: 'Candidates join in seconds from any modern desktop browser—passing hardware preflight, navigating questions cleanly, running code test cases, and viewing published PDF slips.',
    routeBadge: '/student/exam',
    bullets: [
      'Flexible sign-in via Email, Student ID, Roll No, or Exam Key',
      'Clear question palette (Answered, Flagged, Not Visited)',
      'Split-pane Monaco coding IDE with sample & hidden test suites',
      'Download official PDF result transcript slips post-publication',
    ],
    mockData: {
      questionNum: 'Question 04 · Coding Challenge',
      questionTitle: 'Two Sum — Optimal Hash Map Solution',
      language: 'Python 3 · Test Suite Ready',
      codeSnippet: `class Solution:\n    def twoSum(self, nums, target):\n        seen = {}\n        for i, num in enumerate(nums):\n            if target - num in seen:\n                return [seen[target - num], i]\n            seen[num] = i`,
      testCases: [
        { name: 'Sample Case 1', status: 'Passed (12ms)' },
        { name: 'Sample Case 2', status: 'Passed (14ms)' },
        { name: 'Hidden Suite', status: 'Evaluated on Submit' },
      ],
    },
  },
];

export const LIFECYCLE_STEPS = [
  {
    number: '01',
    phase: 'CONFIGURE & ONBOARD',
    title: 'Create Exam & Roster',
    description: 'Upload student rosters via CSV/Excel and generate MCQ, descriptive, or coding questions. Credentials and Exam Access Keys dispatch automatically.',
    details: ['CSV/Excel bulk student import', 'Automated email credential dispatch', 'Randomized question order'],
  },
  {
    number: '02',
    phase: 'CANDIDATE PREFLIGHT',
    title: 'Sign In & Check-In',
    description: 'Students log in using Student ID, Roll No, Email, or direct Exam Key link and complete the 4-step camera, mic, and screen-share check.',
    details: ['Zero client software downloads', 'Live camera & audio verification', 'Entire-screen share validation'],
  },
  {
    number: '03',
    phase: 'PROCTORED EXECUTION',
    title: 'AI & Live Supervision',
    description: 'Fullscreen kiosk lockdown protects test content while MediaPipe face AI and Socket.IO stream telemetry to faculty invigilators.',
    details: ['3-strike tab-switch guard', 'Frequent answer auto-saving', 'Instant warnings & pause/resume'],
  },
  {
    number: '04',
    phase: 'GRADE & PUBLISH',
    title: 'Evaluate & Release',
    description: 'MCQs and code submissions grade automatically against test cases. Admins moderate subjective papers and release official PDF slips.',
    details: ['Automated MCQ & test-case grading', 'Violation timeline review', 'Controlled gradebook release'],
  },
];

export const PRICING_TIERS = [
  {
    id: 'basic',
    name: 'Basic Quota',
    tagline: 'For individual departments and classroom unit tests',
    monthlyPrice: 999,
    annualMonthlyPrice: 799,
    annualTotal: 9588,
    ctaLabel: 'Start with Basic',
    highlight: false,
    features: [
      'Up to 50 active candidate seats',
      '10 scheduled assessments / month',
      'MCQ & Subjective question formats',
      'Fullscreen kiosk & anti-tab switch lock',
      'Result cards & CSV gradebook export',
    ],
  },
  {
    id: 'standard',
    name: 'Standard Quota',
    tagline: 'Best for colleges, degree programs, and placement drives',
    monthlyPrice: 2999,
    annualMonthlyPrice: 2399,
    annualTotal: 28788,
    ctaLabel: 'Start Free Pilot',
    highlight: true,
    badge: 'Most Popular',
    features: [
      'Up to 200 active candidate seats',
      '50 scheduled assessments / month',
      'MCQ, Subjective & Multi-Language Coding IDE',
      'Python, C++, Java & JS hidden test grading',
      'Live Invigilation Cockpit + AI Audio & Face Telemetry',
      'Priority technical onboarding support',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Enterprise',
    tagline: 'For multi-department universities and autonomous campuses',
    monthlyPrice: 7999,
    annualMonthlyPrice: 6399,
    annualTotal: 76788,
    ctaLabel: 'Request University Pilot',
    highlight: false,
    features: [
      'Unlimited candidate enrollments',
      'Unlimited monthly examination slots',
      'Full 6-layer AI face, audio & screen proctoring',
      'AI Question Paper Studio + Custom Branding',
      '2,000+ concurrent cluster optimization',
      'Dedicated institutional support & API access',
    ],
  },
];

export const SECURITY_PILLARS = [
  {
    id: 'isolation',
    badge: 'Multi-Tenant Isolation',
    title: 'Strict Role & Campus Data Separation',
    description: 'College Admin, Student, and Super Admin workspaces operate behind signed JWT authentication and strict institutional scoping so records never cross tenant boundaries.',
    iconName: 'ShieldCheck',
  },
  {
    id: 'zero-driver',
    badge: 'Privacy-Respecting',
    title: 'Zero Kernel Drivers or Invasive Apps',
    description: 'All proctoring, fullscreen lockdown, and webcam analytics execute inside standard browser APIs. Candidate personal machines remain untouched after the exam closes.',
    iconName: 'Laptop',
  },
  {
    id: 'persistence',
    badge: 'Fault Tolerant',
    title: 'High-Concurrency PostgreSQL + Redis Storage',
    description: 'Built on an active 16-node cluster backed by Redis auto-save queues and dedicated PostgreSQL 18 storage to withstand thousands of simultaneous submissions.',
    iconName: 'Server',
  },
  {
    id: 'human-control',
    badge: 'Academic Governance',
    title: 'Moderator-Controlled Result Publishing',
    description: 'Automated alerts highlight anomalies, while College Administrators retain final authority to review evidence, resume disrupted sessions, and unlock results.',
    iconName: 'CheckCircle2',
  },
];

export const INSTITUTIONAL_FAQS = [
  {
    q: 'Do students need to download desktop software or browser extensions?',
    a: 'No. Nexify Examina operates 100% inside standard modern browsers (Google Chrome, Microsoft Edge, Safari, Firefox) with native fullscreen kiosk lockdown, MediaPipe face detection, and live audio checks.',
  },
  {
    q: 'Which programming languages are supported in coding examinations?',
    a: 'Our sandboxed code execution engine supports C++, C, Python 3, Java, JavaScript (Node.js), TypeScript, C#, Go, Ruby, and Rust, complete with sample dry runs and automated hidden test-case grading.',
  },
  {
    q: 'What happens if a candidate loses internet connectivity or power mid-exam?',
    a: 'Answers and code edits are automatically saved via Redis buffers and local resilience mechanisms every few seconds. Students can sign back in and resume their active session without losing recorded progress, or admins can manually resume interrupted sessions.',
  },
  {
    q: 'Can our college conduct examinations for 2,000+ students at the same time?',
    a: 'Yes. The platform runs on a load-balanced 16-node cluster with PostgreSQL connection pooling and write-behind answer buffering engineered specifically for synchronized high-concurrency university exams.',
  },
  {
    q: 'How do students receive their login details and Exam Access Keys?',
    a: 'When you enroll students individually or via Excel/CSV bulk upload and schedule an exam, Nexify Examina dispatches branded credential emails and unique Exam Access Keys automatically. Candidates can sign in with Email, Student ID, Roll Number, or Exam Key.',
  },
  {
    q: 'Are exam scores immediately visible to students after submission?',
    a: 'Only when the College Administrator chooses to publish them. Until the institution clicks "Publish Results", students see a confirmation that their submission is recorded and awaiting official college release.',
  },
];
