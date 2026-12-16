// Fallback & seed-matching Skills Collection — live edits come from the Laravel API (/api/skills).
export {
  SKILL_GLYPH_CATEGORIES,
  SKILL_GLYPH_MAP,
  SKILL_GLYPH_OPTIONS,
} from './skillGlyphs.js';

export const SKILL_CATEGORY_OPTIONS = ['Language', 'Frontend', 'Backend', 'Database', 'Tools'];

export const SKILLS_COLLECTION = [
  {
    id: 'c',
    num: '01',
    name: 'C',
    category: 'Language',
    glyph: 'c-arc',
    focus: 'Systems & Core CS',
    summary:
      'Strong foundation in low-level programming, memory management, pointers, and structured problem solving.',
    capabilities: [
      'Pointers, arrays, structs, and manual memory allocation',
      'Clean procedural programs and foundational algorithms',
      'Understanding how software interacts closely with hardware',
    ],
    tools: ['C', 'GCC', 'Pointers'],
  },
  {
    id: 'cpp',
    num: '02',
    name: 'C++',
    category: 'Language',
    glyph: 'cpp-plus',
    focus: 'Object-Oriented & DSA',
    summary:
      'Building structured, high-performance programs using object-oriented principles, templates, and standard data structures.',
    capabilities: [
      'Classes, inheritance, polymorphism, and encapsulation',
      'STL containers and algorithmic problem solving',
      'Memory-conscious logic and clean modular headers',
    ],
    tools: ['C++', 'OOP', 'STL'],
  },
  {
    id: 'java',
    num: '03',
    name: 'Java',
    category: 'Language',
    glyph: 'cup',
    focus: 'Object-Oriented Engineering',
    summary:
      'Writing reliable, strongly typed object-oriented applications with clean class architecture and standard collections.',
    capabilities: [
      'Object-oriented design, interfaces, and exception handling',
      'Java Collections Framework and structured application logic',
      'Cross-platform JVM fundamentals suited for enterprise systems',
    ],
    tools: ['Java', 'OOP', 'JVM'],
  },
  {
    id: 'python',
    num: '04',
    name: 'Python',
    category: 'Language',
    glyph: 'wave',
    focus: 'Scripting & Automation',
    summary:
      'Writing clean, readable scripts for everyday utilities, automation tasks, data handling, and quick prototypes.',
    capabilities: [
      'Concise scripting for file processing and utility tools',
      'Clean data structures, functions, and modular packages',
      'Rapid prototyping and computer science coursework',
    ],
    tools: ['Python 3', 'Scripting', 'Automation'],
  },
  {
    id: 'php',
    num: '05',
    name: 'PHP',
    category: 'Backend',
    glyph: 'brackets',
    focus: 'Server-Side Web Development',
    summary:
      'Building dynamic server-side applications, handling HTTP requests, and connecting backend logic to relational databases.',
    capabilities: [
      'Server-side routing, form handling, and session workflows',
      'Structured backend logic paired with SQL databases',
      'Clean PHP fundamentals powering Laravel applications',
    ],
    tools: ['PHP', 'Composer', 'PDO'],
  },
  {
    id: 'javascript',
    num: '06',
    name: 'JavaScript',
    category: 'Language',
    glyph: 'spark',
    focus: 'Interactive Web Logic',
    summary:
      'Powering responsive browser interfaces, asynchronous API calls, interactive animations, and practical web tools.',
    capabilities: [
      'Modern ES6+ syntax, modules, and async/await workflows',
      'DOM manipulation, events, and interactive UI state',
      'Client-side API integration and lightweight web utilities',
    ],
    tools: ['ES6+', 'DOM APIs', 'Fetch API'],
  },
  {
    id: 'html5',
    num: '07',
    name: 'HTML5',
    category: 'Frontend',
    glyph: 'layers',
    focus: 'Semantic Web Structure',
    summary:
      'Crafting clean, accessible document layouts using semantic elements and modern browser standards.',
    capabilities: [
      'Semantic landmarks, clean forms, and structured markup',
      'Accessible navigation and responsive viewport setup',
      'SEO-friendly page hierarchy across multi-page sites',
    ],
    tools: ['HTML5', 'Semantic Markup', 'Forms'],
  },
  {
    id: 'css3',
    num: '08',
    name: 'CSS3',
    category: 'Frontend',
    glyph: 'grid',
    focus: 'Responsive Styling & Motion',
    summary:
      'Designing polished responsive layouts using CSS Grid, Flexbox, fluid typography, and smooth transitions.',
    capabilities: [
      'Responsive Grid and Flexbox layouts across all screen sizes',
      'Custom visual themes, typography, and visual hierarchy',
      'Smooth hardware-accelerated CSS transitions and animations',
    ],
    tools: ['CSS Grid', 'Flexbox', 'Animations'],
  },
  {
    id: 'bootstrap5',
    num: '09',
    name: 'Bootstrap 5',
    category: 'Frontend',
    glyph: 'columns',
    focus: 'Rapid Responsive UI',
    summary:
      'Building clean, mobile-first interfaces quickly using responsive grid systems, utility classes, and UI components.',
    capabilities: [
      'Responsive 12-column grids and breakpoint layouts',
      'Consistent forms, navigation bars, modals, and tables',
      'Customizing themes on top of Bootstrap utility classes',
    ],
    tools: ['Bootstrap 5', 'Grid System', 'Components'],
  },
  {
    id: 'reactjs',
    num: '10',
    name: 'React.js',
    category: 'Frontend',
    glyph: 'orbit',
    focus: 'Component-Based UIs',
    summary:
      'Creating modular, interactive single-page and multi-page web applications with reusable components and hooks.',
    capabilities: [
      'Reusable functional components, hooks, and clean state flow',
      'Fast development workflows with Vite and modern tooling',
      'Interactive views and smooth client-side navigation',
    ],
    tools: ['React.js', 'Hooks', 'Vite'],
  },
  {
    id: 'vuejs',
    num: '11',
    name: 'Vue.js',
    category: 'Frontend',
    glyph: 'chevron',
    focus: 'Reactive Frontend Framework',
    summary:
      'Developing reactive, clean user interfaces with single-file components, declarative templates, and smooth state binding.',
    capabilities: [
      'Single-file components with reactive data binding',
      'Clean component composition and directive-driven UI',
      'Pairing reactive frontends smoothly with backend APIs',
    ],
    tools: ['Vue.js', 'SFC', 'Reactivity'],
  },
  {
    id: 'laravel',
    num: '12',
    name: 'Laravel',
    category: 'Backend',
    glyph: 'cube',
    focus: 'Full-Stack PHP Framework',
    summary:
      'Building structured, maintainable web applications with MVC architecture, Eloquent ORM, routing, and authentication.',
    capabilities: [
      'MVC architecture, Blade templates, and RESTful routes',
      'Eloquent ORM, migrations, and relational database models',
      'Validation, middleware, and organized backend workflows',
    ],
    tools: ['Laravel', 'Eloquent ORM', 'Blade'],
  },
  {
    id: 'mysql',
    num: '13',
    name: 'MySQL',
    category: 'Database',
    glyph: 'stack',
    focus: 'Relational Database Systems',
    summary:
      'Designing normalized schemas, managing tables and relationships, and writing reliable queries for web applications.',
    capabilities: [
      'Normalized table schemas, primary keys, and foreign keys',
      'Joins, aggregations, indexing, and clean CRUD queries',
      'Integrating seamlessly with PHP and Laravel backends',
    ],
    tools: ['MySQL', 'SQL', 'Schema Design'],
  },
  {
    id: 'postgresql',
    num: '14',
    name: 'PostgreSQL',
    category: 'Database',
    glyph: 'vault',
    focus: 'Advanced Relational Data',
    summary:
      'Working with robust, standards-compliant relational databases focused on data integrity, constraints, and structured queries.',
    capabilities: [
      'Strong data integrity, constraints, and relational modeling',
      'Structured analytical queries, joins, and transactions',
      'Reliable database architecture suited for modern web systems',
    ],
    tools: ['PostgreSQL', 'SQL', 'Transactions'],
  },
];
