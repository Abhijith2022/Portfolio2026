// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE. Everything on the site comes from here.
//  Anything marked SAMPLE is placeholder text: replace it with yours.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Abhijith', // shown large in the hero
  cursorName: 'You', // label on the Figma-style cursor
  role: 'AI Full-Stack Developer',
  headline:
    'Building high-performance web applications with React, Next.js, Node.js, and MongoDB — powered by modern AI workflows.',
  status: 'Available for new projects & full-time roles',
  email: 'abhijithea1@gmail.com',
  location: 'India',
  resume: '/resume.pdf', // put your file at public/resume.pdf
  socials: [
    { label: 'GitHub', href: 'https://github.com/your-username' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/your-username' },
    { label: 'Email', href: 'mailto:abhijithea1@gmail.com' },
  ],
}

// Logos are drawn in src/components/Logos.jsx. `id` must match one of them.
export const stack = [
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'Database',
    note: 'Document modelling, schema design and aggregation pipelines',
    color: '#47A248',
    level: 'Advanced',
    highlights: ['Aggregation Pipelines', 'Schema Architecture', 'Mongoose ORM'],
  },
  {
    id: 'express',
    name: 'Express',
    category: 'Backend',
    note: 'RESTful APIs, JWT authentication, and secure middleware pipelines',
    color: '#ECECF1',
    level: 'Production',
    highlights: ['REST Microservices', 'JWT & Auth', 'Custom Middleware'],
  },
  {
    id: 'react',
    name: 'React',
    category: 'Frontend',
    note: 'High-performance interfaces, custom hooks, state trees, and motion',
    color: '#61DAFB',
    level: 'Core Stack',
    highlights: ['Custom Hooks', 'State Management', 'Framer Motion'],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'Frontend',
    note: 'Server components, SSR/SSG, App Router and full-stack architecture',
    color: '#FFFFFF',
    level: 'Advanced',
    highlights: ['App Router', 'Server Components', 'API Routes & SSR'],
  },
  {
    id: 'node',
    name: 'Node.js',
    category: 'Backend',
    note: 'Event-driven servers, async background jobs and developer tooling',
    color: '#5FA04E',
    level: 'Core Runtime',
    highlights: ['Event-Driven I/O', 'API Gateways', 'Performance Tuning'],
  },
  {
    id: 'claude',
    name: 'Claude AI',
    category: 'AI & LLM',
    note: 'AI pair engineering, prompt pipelines, code auditing and automated reviews',
    color: '#D97757',
    level: 'Daily Workflow',
    highlights: ['Prompt Engineering', 'API Integrations', 'AI Accelerated Dev'],
  },
]

// SAMPLE projects. Add a screenshot by putting an image in /public and setting image: '/shot.png'.
export const projects = [
  {
    title: 'Storefront',
    category: 'E-commerce',
    year: '2026',
    metric: 'Razorpay + Sub-second Search',
    description:
      'A full online store with product search, cart, Razorpay checkout and an admin dashboard for orders and stock.',
    tags: ['React', 'Node.js', 'MongoDB', 'Express'],
    color: '#F24E1E',
    live: '#',
    repo: '#',
    image: '',
    demoType: 'ecommerce',
  },
  {
    title: 'Taskboard',
    category: 'Productivity',
    year: '2026',
    metric: 'Real-time WebSocket Sync',
    description:
      'A kanban workspace with drag-and-drop columns, live updates between teammates and per-board permissions.',
    tags: ['React', 'Socket.io', 'MongoDB'],
    color: '#A259FF',
    live: '#',
    repo: '#',
    image: '',
    demoType: 'kanban',
  },
  {
    title: 'Notes with AI',
    category: 'AI Tool',
    year: '2025',
    metric: 'Claude 3.5 Sonnet Integration',
    description:
      'A notes app that summarises long entries and answers questions about them using the Claude API.',
    tags: ['React', 'Express', 'Claude API'],
    color: '#1ABCFE',
    live: '#',
    repo: '#',
    image: '',
    demoType: 'ai',
  },
  {
    title: 'Pulse Analytics',
    category: 'Dashboard',
    year: '2025',
    metric: '99.9% Uptime Metrics',
    description:
      'A metrics dashboard with filterable charts, saved views and scheduled CSV exports.',
    tags: ['React', 'Node.js', 'MongoDB'],
    color: '#0ACF83',
    live: '#',
    repo: '#',
    image: '',
    demoType: 'analytics',
  },
]

// SAMPLE experience, newest first.
export const experience = [
  {
  title: 'AI Full-Stack Developer',
  org: 'White Matrix',
  period: '2026 to present',
  points: [
    'Developed and maintained full-stack web applications using React.js, Node.js, Express.js, and MongoDB.',
    'Built responsive and user-friendly interfaces using React.js, JavaScript, HTML5, and CSS3.',
    'Designed and implemented RESTful APIs for seamless communication between frontend and backend systems.',
    'Designed MongoDB schemas, managed database operations, and optimized queries for better performance.',
    'Explored and integrated AI models and Large Language Models (LLMs) into application workflows.',
    'Researched AI technologies, prompt engineering techniques, and AI-powered application development.',
    'Implemented authentication, authorization, and secure API integrations.',
    'Collaborated with the development team to troubleshoot issues, improve application performance, and deliver features.'
  ],
},
  {
  title: 'Full Stack Developer Intern',
  org: 'SMEC Technologies',
  period: '5 Months',
  points: [
    'Developed responsive and interactive user interfaces using React.js, JavaScript, HTML5, CSS3, and Bootstrap.',
    'Converted Figma UI/UX designs into reusable and responsive React components.',
    'Developed RESTful APIs using Node.js and Express.js for frontend-backend integration.',
    'Integrated MongoDB databases to manage application data and perform CRUD operations.',
    'Implemented React hooks, state management, and API integration to build dynamic web applications.',
    'Identified and resolved bugs, improved application functionality, and optimized frontend performance.',
    'Used Git and GitHub for version control and collaborative development.',
    'Tested application workflows and ensured cross-browser responsiveness.'
  ],
},
  {
  title: 'Frontend Developer',
  org: 'Amrita Create',
  period: '4+ Years',
  points: [
    'Developed and maintained responsive, user-friendly web applications using HTML5, CSS3, JavaScript, jQuery, and Bootstrap.',
    'Converted UI/UX designs and Figma prototypes into pixel-perfect, responsive web interfaces.',
    'Built reusable frontend components and interactive features to enhance user experience.',
    'Ensured cross-browser compatibility and optimized website performance across different devices.',
    'Collaborated with designers, backend developers, and team members to deliver high-quality web solutions.',
    'Identified and resolved UI bugs, improved existing interfaces, and maintained frontend code quality.',
    'Used Git for version control and collaborated on frontend development workflows.'
  ],
},
]

export const skills = [
  { group: 'Front end', items: ['React', 'Next.js', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'Three.js'] },
  { group: 'Back end', items: ['Node.js', 'Express', 'REST APIs', 'JWT auth'] },
  { group: 'Data', items: ['MongoDB', 'Mongoose'] },
  { group: 'Tools', items: ['Git', 'Figma', 'Docker', 'Vercel', 'Claude'] },
]

export const education = [
  {
    degree: 'Bachelor of Technology (B.Tech) in Computer Science & Engineering',
    institution: 'APJ Abdul Kalam Technological University',
    period: '2016 – 2020',
    grade: 'First Class Degree',
    focus: 'Data Structures, Algorithms, Software Engineering, Object-Oriented Design, Operating Systems, Database Systems',
    badge: 'Degree',
  },
  {
    degree: 'Full-Stack JavaScript & MERN Architecture Specialization',
    institution: 'Professional Developer Training & Continuous Practice',
    period: '2021 – Present',
    grade: 'Advanced Certification',
    focus: 'React Hooks, Server-Side Rendering, State Management, MongoDB Atlas, Node.js Microservices, REST Security',
    badge: 'Specialization',
  },
  {
    degree: 'AI-Powered Application Engineering & LLM Workflows',
    institution: 'Modern AI Research & Practical Implementations',
    period: '2024 – Present',
    grade: 'Active Research',
    focus: 'Anthropic Claude API, Prompt Engineering, Agentic Workflows, Embeddings, AI-Assisted Architecture Audits',
    badge: 'AI Research',
  },
]

export const certifications = [
  { title: 'Full-Stack MERN Development', issuer: 'Professional Certification', year: '2022' },
  { title: 'Generative AI & LLM Systems Workflow', issuer: 'AI Engineering Track', year: '2024' },
  { title: 'Advanced React & Next.js Production Systems', issuer: 'Frontend Architecture', year: '2023' },
]
