export function getDefaultState() {
  return {
    theme: 'light',
    activeMenu: 'tools', // Default 1:1 Reference View
    profile: {
      greetingName: 'Ardi',
      fullName: 'Nadia Kusuma',
      email: 'nadia@heroes.example',
      role: 'Workspace Admin',
      plan: 'Heroes Pro',
      apiAlerts: true,
      autoSave: true,
    },
    notifications: [
      { id: 'n1', title: 'Performance melonjak +235,21%', desc: 'Credit Score tim mencapai 2,442 pada siklus minggu ini.', time: '2 menit lalu', read: false, tone: 'emerald' },
      { id: 'n2', title: 'Mock Interview AI v2.4 dirilis', desc: 'Evaluasi intonasi dan feedback real-time kini tersedia.', time: '28 menit lalu', read: false, tone: 'brand' },
      { id: 'n3', title: '3 tugas menunggu persetujuan', desc: 'Riset PhD dan IELTS Essay Pack siap ditinjau.', time: '1 jam lalu', read: false, tone: 'amber' },
      { id: 'n4', title: 'Sinkronisasi backup otomatis berhasil', desc: 'Seluruh 34 catatan workspace aman tersimpan.', time: 'Kemarin', read: true, tone: 'slate' },
    ],
    // Primary AI Tools & Activity Tasks (drives 1:1 Hero cards, Performance KPI, 7-day Chart, Total Activity)
    tools: [
      {
        id: 't1',
        name: 'Mock Interview',
        category: 'Writing & Content',
        tag: 'Trending',
        favorite: true,
        rating: 4.8,
        status: 'Completed',
        creditsEarned: 480,
        creditsLost: 110,
        dayIndex: 1, // TUE
        icon: 'users',
        tone: 'rose',
        owner: 'Nadia Kusuma',
        updatedAt: '2026-12-25',
        thumbnail: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
        description: 'Practice real interview questions with AI. Build confidence and improve your answers with instant feedback.'
      },
      {
        id: 't2',
        name: 'AI-Generated Content',
        category: 'Writing & Content',
        tag: 'Trending',
        favorite: true,
        rating: 4.9,
        status: 'In Progress',
        creditsEarned: 560,
        creditsLost: 145,
        dayIndex: 3, // THU
        icon: 'file-text',
        tone: 'brand',
        owner: 'Ardi Pratama',
        updatedAt: '2026-12-25',
        thumbnail: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=400&q=80',
        description: 'Generate full-length articles in seconds using AI. Great for blogs, assignments, and content creation.'
      },
      {
        id: 't3',
        name: 'Grammar Checker',
        category: 'Academic & Education',
        tag: 'Trending',
        favorite: true,
        rating: 4.7,
        status: 'Completed',
        creditsEarned: 410,
        creditsLost: 95,
        dayIndex: 4, // FRI
        icon: 'spell-check',
        tone: 'emerald',
        owner: 'Raka Mahendra',
        updatedAt: '2026-12-24',
        thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=400&q=80',
        description: 'Instantly correct grammar, punctuation, and sentence structure. Get clear suggestions to improve your writing.'
      },
      {
        id: 't4',
        name: 'IELTS Band 8.5 Evaluator',
        category: 'IELTS',
        tag: 'Popular',
        favorite: true,
        rating: 4.9,
        status: 'Up Coming',
        creditsEarned: 320,
        creditsLost: 160,
        dayIndex: 2, // WED
        icon: 'award',
        tone: 'amber',
        owner: 'Sinta Dewi',
        updatedAt: '2026-12-24',
        thumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=400&q=80',
        description: 'Score IELTS Task 1 & Task 2 essays automatically with lexical resource breakdown and coherence tips.'
      },
      {
        id: 't5',
        name: 'Literature Matrix Builder',
        category: 'Research & PHD',
        tag: 'Popular',
        favorite: false,
        rating: 4.8,
        status: 'In Progress',
        creditsEarned: 290,
        creditsLost: 215,
        dayIndex: 6, // SUN
        icon: 'book-open',
        tone: 'violet',
        owner: 'Dr. Dimas Wijaya',
        updatedAt: '2026-12-23',
        thumbnail: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80',
        description: 'Synthesize peer-reviewed papers into structured comparison matrices with citation export for dissertations.'
      },
      {
        id: 't6',
        name: 'Academic Paraphraser Pro',
        category: 'Academic & Education',
        tag: 'New',
        favorite: false,
        rating: 4.6,
        status: 'Completed',
        creditsEarned: 212,
        creditsLost: 190,
        dayIndex: 0, // SUN
        icon: 'sparkles',
        tone: 'brand',
        owner: 'Budi Santoso',
        updatedAt: '2026-12-22',
        thumbnail: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80',
        description: 'Rewrite dense paragraphs with scholarly tone preservation and zero semantic drift for journals.'
      },
      {
        id: 't7',
        name: 'Thesis Defense Simulator',
        category: 'Research & PHD',
        tag: 'New',
        favorite: false,
        rating: 4.9,
        status: 'Up Coming',
        creditsEarned: 170,
        creditsLost: 290,
        dayIndex: 5, // SAT
        icon: 'graduation-cap',
        tone: 'rose',
        owner: 'Nadia Kusuma',
        updatedAt: '2026-12-21',
        thumbnail: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=400&q=80',
        description: 'Anticipate challenging committee questions based on your thesis abstract and methodology notes.'
      }
    ],
    // Menu 1: Home Projects
    projects: [
      { id: 'p1', name: 'Q1 Executive Writing Copilot', department: 'Product', progress: 84, budget: 14500, status: 'In Progress', lead: 'Nadia Kusuma', dueDate: '2027-01-18' },
      { id: 'p2', name: 'IELTS Academy Launch Kit', department: 'Education', progress: 100, budget: 9800, status: 'Completed', lead: 'Sinta Dewi', dueDate: '2026-12-20' },
      { id: 'p3', name: 'PhD Citation Engine v3', department: 'Research', progress: 62, budget: 21000, status: 'In Progress', lead: 'Dr. Dimas Wijaya', dueDate: '2027-02-05' },
      { id: 'p4', name: 'Voice Interview Realtime SDK', department: 'Engineering', progress: 35, budget: 18400, status: 'Up Coming', lead: 'Ardi Pratama', dueDate: '2027-03-10' },
      { id: 'p5', name: 'Enterprise Grammar API', department: 'Engineering', progress: 100, budget: 12200, status: 'Completed', lead: 'Raka Mahendra', dueDate: '2026-12-12' },
    ],
    // Menu 3: AI Chat / Prompt Sessions
    messages: [
      { id: 'm1', title: 'Strategi Pitch Deck Seri A', channel: 'Executive Coach', tokens: 4820, latencyMs: 420, status: 'Completed', user: 'Nadia Kusuma', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80', updatedAt: '2026-12-25 10:15' },
      { id: 'm2', title: 'Review Esai IELTS Task 2 — Climate', channel: 'IELTS Tutor', tokens: 2390, latencyMs: 360, status: 'In Progress', user: 'Sinta Dewi', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80', updatedAt: '2026-12-25 09:42' },
      { id: 'm3', title: 'Ringkasan 12 Jurnal Machine Learning', channel: 'Research Assistant', tokens: 8650, latencyMs: 680, status: 'Completed', user: 'Dr. Dimas Wijaya', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80', updatedAt: '2026-12-24 18:20' },
      { id: 'm4', title: 'Simulasi Wawancara Product Manager', channel: 'Mock Interview', tokens: 3410, latencyMs: 390, status: 'Up Coming', user: 'Ardi Pratama', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80', updatedAt: '2026-12-24 15:05' },
    ],
    // Menu 4: Documents & Prompts
    documents: [
      { id: 'd1', title: 'Panduan Editorial Heroes 2027', type: 'SOP & Guide', words: 3420, score: 98, status: 'Completed', author: 'Nadia Kusuma', cover: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=400&q=80', updatedAt: '2026-12-25' },
      { id: 'd2', title: 'Proposal Hibah Riset AI Pendidikan', type: 'Research Paper', words: 6180, score: 94, status: 'In Progress', author: 'Dr. Dimas Wijaya', cover: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=400&q=80', updatedAt: '2026-12-24' },
      { id: 'd3', title: 'Kumpulan 50 Prompt IELTS Writing', type: 'Prompt Pack', words: 2890, score: 96, status: 'Completed', author: 'Sinta Dewi', cover: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=400&q=80', updatedAt: '2026-12-23' },
      { id: 'd4', title: 'Naskah Wawancara Kandidat Senior', type: 'Template', words: 1940, score: 91, status: 'Up Coming', author: 'Raka Mahendra', cover: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80', updatedAt: '2026-12-21' },
    ],
    // Menu 5: Team & Access
    team: [
      { id: 'u1', name: 'Nadia Kusuma', email: 'nadia@heroes.example', role: 'Workspace Admin', department: 'Product', creditsUsed: 840, status: 'Active', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80', joinedAt: '2025-02-14' },
      { id: 'u2', name: 'Ardi Pratama', email: 'ardi@heroes.example', role: 'Principal Architect', department: 'Engineering', creditsUsed: 960, status: 'Active', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80', joinedAt: '2025-01-08' },
      { id: 'u3', name: 'Dr. Dimas Wijaya', email: 'dimas@heroes.example', role: 'Lead Researcher', department: 'Research', creditsUsed: 720, status: 'Active', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80', joinedAt: '2025-05-19' },
      { id: 'u4', name: 'Sinta Dewi', email: 'sinta@heroes.example', role: 'Content Strategist', department: 'Education', creditsUsed: 590, status: 'Active', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80', joinedAt: '2025-07-02' },
      { id: 'u5', name: 'Raka Mahendra', email: 'raka@heroes.example', role: 'AI Prompt Engineer', department: 'Engineering', creditsUsed: 410, status: 'Invited', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80', joinedAt: '2026-11-11' },
    ],
    // Menu 6: Automations & Workflows
    automations: [
      { id: 'a1', name: 'Auto-Grammar Slack Bot', trigger: 'Webhook', runs: 1420, successRate: 99.2, status: 'Active', owner: 'Ardi Pratama', lastRun: '2026-12-25 10:30' },
      { id: 'a2', name: 'Weekly IELTS Progress Digest', trigger: 'Schedule', runs: 640, successRate: 97.8, status: 'Active', owner: 'Sinta Dewi', lastRun: '2026-12-25 08:00' },
      { id: 'a3', name: 'ArXiv Paper Auto-Summarizer', trigger: 'RSS Feed', runs: 890, successRate: 95.4, status: 'Paused', owner: 'Dr. Dimas Wijaya', lastRun: '2026-12-24 22:15' },
      { id: 'a4', name: 'Interview Feedback PDF Export', trigger: 'Event', runs: 512, successRate: 98.6, status: 'Active', owner: 'Nadia Kusuma', lastRun: '2026-12-25 09:50' },
    ],
  };
}
