export const TABLE_SCHEMAS = {
  tools: {
    title: 'Direktori AI Tools & Aktivitas',
    subtitle: 'Kelola seluruh tool AI — setiap perubahan langsung memperbarui Credit Score, Grafik 7-Hari, dan Total Activity.',
    addLabel: 'Tambah AI Tool',
    filterKey: 'status',
    filterOptions: ['ALL', 'In Progress', 'Completed', 'Up Coming'],
    statusCycle: ['In Progress', 'Completed', 'Up Coming'],
    columns: [
      { key: 'name', label: 'AI Tool & Kategori', sortable: true },
      { key: 'rating', label: 'Rating', sortable: true },
      { key: 'creditsEarned', label: 'Credit Score', sortable: true },
      { key: 'status', label: 'Status', sortable: true },
      { key: 'updatedAt', label: 'Diperbarui', sortable: true },
    ]
  },
  projects: {
    title: 'Manajemen Proyek Strategis',
    subtitle: 'Pantau progres, anggaran, dan penanggung jawab proyek lintas departemen.',
    addLabel: 'Tambah Proyek',
    filterKey: 'status',
    filterOptions: ['ALL', 'In Progress', 'Completed', 'Up Coming'],
    statusCycle: ['In Progress', 'Completed', 'Up Coming'],
    columns: [
      { key: 'name', label: 'Nama Proyek', sortable: true },
      { key: 'department', label: 'Departemen', sortable: true },
      { key: 'progress', label: 'Progres', sortable: true },
      { key: 'budget', label: 'Anggaran', sortable: true },
      { key: 'status', label: 'Status', sortable: true },
    ]
  },
  messages: {
    title: 'Riwayat Sesi AI Chat & Prompt',
    subtitle: 'Analisis konsumsi token dan kecepatan respons pada setiap kanal asisten.',
    addLabel: 'Tambah Sesi',
    filterKey: 'status',
    filterOptions: ['ALL', 'In Progress', 'Completed', 'Up Coming'],
    statusCycle: ['In Progress', 'Completed', 'Up Coming'],
    columns: [
      { key: 'title', label: 'Judul Sesi & Pengguna', sortable: true },
      { key: 'channel', label: 'Kanal AI', sortable: true },
      { key: 'tokens', label: 'Token', sortable: true },
      { key: 'latencyMs', label: 'Latensi', sortable: true },
      { key: 'status', label: 'Status', sortable: true },
    ]
  },
  documents: {
    title: 'Daftar Dokumen & Template Prompt',
    subtitle: 'Kelola kualitas grammar, jumlah kata, dan status publikasi dokumen.',
    addLabel: 'Tambah Dokumen',
    filterKey: 'status',
    filterOptions: ['ALL', 'In Progress', 'Completed', 'Up Coming'],
    statusCycle: ['In Progress', 'Completed', 'Up Coming'],
    columns: [
      { key: 'title', label: 'Judul & Sampul', sortable: true },
      { key: 'type', label: 'Tipe', sortable: true },
      { key: 'words', label: 'Jumlah Kata', sortable: true },
      { key: 'score', label: 'Skor AI', sortable: true },
      { key: 'status', label: 'Status', sortable: true },
    ]
  },
  team: {
    title: 'Anggota Tim & Kontrol Akses',
    subtitle: 'Kelola peran, departemen, dan alokasi kredit AI setiap anggota.',
    addLabel: 'Undang Anggota',
    filterKey: 'status',
    filterOptions: ['ALL', 'Active', 'Invited', 'Suspended'],
    statusCycle: ['Active', 'Invited', 'Suspended'],
    columns: [
      { key: 'name', label: 'Anggota Tim', sortable: true },
      { key: 'role', label: 'Peran', sortable: true },
      { key: 'department', label: 'Departemen', sortable: true },
      { key: 'creditsUsed', label: 'Kredit Dipakai', sortable: true },
      { key: 'status', label: 'Status', sortable: true },
    ]
  },
  automations: {
    title: 'Daftar Alur Kerja Otomatis',
    subtitle: 'Kendalikan pemicu, frekuensi eksekusi, dan status operasional workflow.',
    addLabel: 'Buat Otomasi',
    filterKey: 'status',
    filterOptions: ['ALL', 'Active', 'Paused'],
    statusCycle: ['Active', 'Paused'],
    columns: [
      { key: 'name', label: 'Nama Workflow', sortable: true },
      { key: 'trigger', label: 'Pemicu', sortable: true },
      { key: 'runs', label: 'Total Eksekusi', sortable: true },
      { key: 'successRate', label: 'SLA Sukses', sortable: true },
      { key: 'status', label: 'Status', sortable: true },
    ]
  }
};

export const FORM_FIELDS = {
  tools: [
    { key: 'name', label: 'Nama AI Tool', type: 'text', required: true, placeholder: 'misal: Citation Copilot Pro' },
    { key: 'category', label: 'Kategori', type: 'select', options: ['Writing & Content', 'IELTS', 'Academic & Education', 'Research & PHD'] },
    { key: 'tag', label: 'Tab Label', type: 'select', options: ['Trending', 'Popular', 'New'] },
    { key: 'status', label: 'Status Aktivitas', type: 'select', options: ['In Progress', 'Completed', 'Up Coming'] },
    { key: 'rating', label: 'Rating (1.0 - 5.0)', type: 'number', step: '0.1', min: 1, max: 5, required: true, default: 4.8 },
    { key: 'creditsEarned', label: 'Credit Score (+)', type: 'number', min: 0, required: true, default: 350 },
    { key: 'creditsLost', label: 'Loss Credit (-)', type: 'number', min: 0, required: true, default: 90 },
    { key: 'dayIndex', label: 'Hari Aktivitas (Grafik)', type: 'select', options: [
      { v: 0, l: 'SUN (Awal)' }, { v: 1, l: 'TUE' }, { v: 2, l: 'WED' }, { v: 3, l: 'THU' }, { v: 4, l: 'FRI' }, { v: 5, l: 'SAT' }, { v: 6, l: 'SUN (Akhir)' }
    ]},
    { key: 'thumbnail', label: 'URL Thumbnail Gambar (HD)', type: 'url', default: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=400&q=80' },
    { key: 'description', label: 'Deskripsi Singkat', type: 'textarea', required: true, placeholder: 'Jelaskan manfaat utama AI tool ini...' }
  ],
  projects: [
    { key: 'name', label: 'Nama Proyek', type: 'text', required: true },
    { key: 'department', label: 'Departemen', type: 'select', options: ['Product', 'Engineering', 'Education', 'Research'] },
    { key: 'lead', label: 'Penanggung Jawab', type: 'text', required: true, default: 'Nadia Kusuma' },
    { key: 'progress', label: 'Progres (%)', type: 'number', min: 0, max: 100, required: true, default: 50 },
    { key: 'budget', label: 'Anggaran (USD)', type: 'number', min: 0, required: true, default: 12000 },
    { key: 'status', label: 'Status', type: 'select', options: ['In Progress', 'Completed', 'Up Coming'] },
    { key: 'dueDate', label: 'Tenggat Waktu', type: 'date', default: '2027-02-15' },
  ],
  messages: [
    { key: 'title', label: 'Judul Sesi Percakapan', type: 'text', required: true },
    { key: 'channel', label: 'Kanal Asisten', type: 'select', options: ['Executive Coach', 'IELTS Tutor', 'Research Assistant', 'Mock Interview'] },
    { key: 'user', label: 'Nama Pengguna', type: 'text', required: true, default: 'Nadia Kusuma' },
    { key: 'tokens', label: 'Jumlah Token', type: 'number', min: 100, required: true, default: 2500 },
    { key: 'latencyMs', label: 'Latensi (ms)', type: 'number', min: 50, required: true, default: 410 },
    { key: 'status', label: 'Status', type: 'select', options: ['In Progress', 'Completed', 'Up Coming'] },
    { key: 'avatar', label: 'URL Foto Avatar', type: 'url', default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80' },
  ],
  documents: [
    { key: 'title', label: 'Judul Dokumen', type: 'text', required: true },
    { key: 'type', label: 'Tipe Dokumen', type: 'select', options: ['SOP & Guide', 'Research Paper', 'Prompt Pack', 'Template'] },
    { key: 'author', label: 'Penulis', type: 'text', required: true, default: 'Nadia Kusuma' },
    { key: 'words', label: 'Jumlah Kata', type: 'number', min: 100, required: true, default: 2400 },
    { key: 'score', label: 'Skor Kualitas AI (0-100)', type: 'number', min: 0, max: 100, required: true, default: 95 },
    { key: 'status', label: 'Status', type: 'select', options: ['In Progress', 'Completed', 'Up Coming'] },
    { key: 'cover', label: 'URL Gambar Sampul', type: 'url', default: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=400&q=80' },
  ],
  team: [
    { key: 'name', label: 'Nama Lengkap', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true },
    { key: 'role', label: 'Peran', type: 'text', required: true, default: 'AI Specialist' },
    { key: 'department', label: 'Departemen', type: 'select', options: ['Product', 'Engineering', 'Research', 'Education'] },
    { key: 'creditsUsed', label: 'Kredit AI Dipakai', type: 'number', min: 0, required: true, default: 320 },
    { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Invited', 'Suspended'] },
    { key: 'avatar', label: 'URL Avatar', type: 'url', default: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80' },
  ],
  automations: [
    { key: 'name', label: 'Nama Workflow', type: 'text', required: true },
    { key: 'trigger', label: 'Pemicu', type: 'select', options: ['Webhook', 'Schedule', 'RSS Feed', 'Event'] },
    { key: 'owner', label: 'Pemilik', type: 'text', required: true, default: 'Ardi Pratama' },
    { key: 'runs', label: 'Total Eksekusi', type: 'number', min: 0, required: true, default: 450 },
    { key: 'successRate', label: 'Tingkat Sukses (%)', type: 'number', step: '0.1', min: 0, max: 100, required: true, default: 98.5 },
    { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Paused'] },
  ]
};
