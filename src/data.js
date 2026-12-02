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
    { label: 'GitHub', href: 'https://github.com/abhijith' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/abhijith' },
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
    title: 'CM Kerala Grievance Portal',
    category: 'Civic Tech',
    year: '2026',
    role: 'Full-Stack & AI Engineer',
    metric: '14 Districts • Live Tracking',
    description:
      'Bilingual Citizen-to-CMO grievance redressal platform with advisory AI intake, SLA-backed department routing across 14 districts, and Reference ID tracking.',
    architecture:
      'React & Tailwind UI • Bilingual EN/ML Engine • Advisory AI Intake • SLA Department Routing & Audit Trail',
    kpis: [
      { label: 'Coverage', val: '14 Districts' },
      { label: 'Languages', val: 'EN / മലയാളം' },
      { label: 'Tracking', val: 'Instant Ref ID' },
    ],
    highlights: [
      'Quick Track by Reference ID revealing live grievance status, assigned Kerala department, SLA standing, and action timeline.',
      'Full English and Malayalam bilingual interface paired with accessible text-scale (A-/A/A+) and high-contrast modes.',
      'Advisory AI complaint clarification paired with role-based audit trails and action-taken report tracking.',
    ],
    tags: ['React', 'AI Intake', 'Bilingual EN/ML', 'Vercel'],
    color: '#14B8A6',
    live: 'https://cmogrievance.vercel.app/',
    repo: '#',
    image: '/projects/cmogrievance.jpg',
    demoType: 'screenshot',
  },
  {
    title: 'Avadhara',
    category: 'E-commerce',
    year: '2026',
    role: 'Frontend & E-Commerce Architect',
    metric: 'Luxury Storefront • Cart UX',
    description:
      'Editorial luxury jewelry e-commerce storefront featuring curated collections, new arrivals, best sellers, live search, and seamless shopping bag flow.',
    architecture:
      'React Storefront • Curated Collection Catalog • Interactive Search & Account UI • Dynamic Bag State',
    kpis: [
      { label: 'Storefront', val: 'Collections' },
      { label: 'Design', val: 'Editorial UI' },
      { label: 'Hosting', val: 'Vercel Edge' },
    ],
    highlights: [
      'Warm luxury editorial design spotlighting Jewelry Collection, New Arrivals, and Best Sellers with fine serif typography.',
      'Interactive category filtering, instant product search drawer, customer account panel, and shopping cart bag state.',
      'Clean responsive merchandising sections optimized for high-clarity product photography and smooth checkout navigation.',
    ],
    tags: ['React', 'E-Commerce', 'Editorial UI', 'Vercel'],
    color: '#D4956A',
    live: 'https://ecommerce-one-wheat-84.vercel.app/',
    repo: '#',
    image: '/projects/avadhara.jpg',
    demoType: 'screenshot',
  },
  {
    title: 'LandMarket India',
    category: 'Real Estate',
    year: '2026',
    role: 'Full-Stack Web Developer',
    metric: '1,500+ Verified Listings',
    description:
      'Property management and real estate consultant portal for verified luxury villas, residential plots, and commercial rentals across Kerala.',
    architecture:
      'React Property Portal • Listing Category Explorer • Post Property & Advisor Enquiry Flows • Vercel CDN',
    kpis: [
      { label: 'Inventory', val: '1,500+ Listings' },
      { label: 'Heritage', val: '20+ Yrs Market' },
      { label: 'Assurance', val: '100% Clear Title' },
    ],
    highlights: [
      'Multi-category property explorer covering Plot & Villa, Commercial & Residential Rental, and Villas & Flats across Kerala.',
      'Integrated Post Property submission workflow alongside dedicated advisor consultation and direct enquiry CTAs.',
      'Rich emerald-and-gold executive visual system showcasing verified listings and clear title-deed trust metrics.',
    ],
    tags: ['React', 'Real Estate', 'Listings Portal', 'Vercel'],
    color: '#22C55E',
    live: 'https://ralestate-data-files-94vq.vercel.app/',
    repo: '#',
    image: '/projects/landmarket.jpg',
    demoType: 'screenshot',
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
