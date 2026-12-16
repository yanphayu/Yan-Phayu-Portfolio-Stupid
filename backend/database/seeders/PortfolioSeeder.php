<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PortfolioSeeder extends Seeder
{
    public function run(): void
    {
        // Admin account (configure ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env)
        $adminEmail = env('ADMIN_EMAIL', 'yanphayu@gmail.com');
        $adminPassword = env('ADMIN_PASSWORD', 'yanphayu2026');

        User::updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => 'Yan Phayu',
                'password' => Hash::make($adminPassword),
            ]
        );

        // Seed all 14 learned skills
        $skills = [
            [
                'slug' => 'c',
                'name' => 'C',
                'category' => 'Language',
                'glyph' => 'c-arc',
                'focus' => 'Systems & Core CS',
                'summary' => 'Strong foundation in low-level programming, memory management, pointers, and structured problem solving.',
                'capabilities' => [
                    'Pointers, arrays, structs, and manual memory allocation',
                    'Clean procedural programs and foundational algorithms',
                    'Understanding how software interacts closely with hardware',
                ],
                'tools' => ['C', 'GCC', 'Pointers'],
                'sort_order' => 1,
            ],
            [
                'slug' => 'cpp',
                'name' => 'C++',
                'category' => 'Language',
                'glyph' => 'cpp-plus',
                'focus' => 'Object-Oriented & DSA',
                'summary' => 'Building structured, high-performance programs using object-oriented principles, templates, and standard data structures.',
                'capabilities' => [
                    'Classes, inheritance, polymorphism, and encapsulation',
                    'STL containers and algorithmic problem solving',
                    'Memory-conscious logic and clean modular headers',
                ],
                'tools' => ['C++', 'OOP', 'STL'],
                'sort_order' => 2,
            ],
            [
                'slug' => 'java',
                'name' => 'Java',
                'category' => 'Language',
                'glyph' => 'cup',
                'focus' => 'Object-Oriented Engineering',
                'summary' => 'Writing reliable, strongly typed object-oriented applications with clean class architecture and standard collections.',
                'capabilities' => [
                    'Object-oriented design, interfaces, and exception handling',
                    'Java Collections Framework and structured application logic',
                    'Cross-platform JVM fundamentals suited for enterprise systems',
                ],
                'tools' => ['Java', 'OOP', 'JVM'],
                'sort_order' => 3,
            ],
            [
                'slug' => 'python',
                'name' => 'Python',
                'category' => 'Language',
                'glyph' => 'wave',
                'focus' => 'Scripting & Automation',
                'summary' => 'Writing clean, readable scripts for everyday utilities, automation tasks, data handling, and quick prototypes.',
                'capabilities' => [
                    'Concise scripting for file processing and utility tools',
                    'Clean data structures, functions, and modular packages',
                    'Rapid prototyping and computer science coursework',
                ],
                'tools' => ['Python 3', 'Scripting', 'Automation'],
                'sort_order' => 4,
            ],
            [
                'slug' => 'php',
                'name' => 'PHP',
                'category' => 'Backend',
                'glyph' => 'brackets',
                'focus' => 'Server-Side Web Development',
                'summary' => 'Building dynamic server-side applications, handling HTTP requests, and connecting backend logic to relational databases.',
                'capabilities' => [
                    'Server-side routing, form handling, and session workflows',
                    'Structured backend logic paired with SQL databases',
                    'Clean PHP fundamentals powering Laravel applications',
                ],
                'tools' => ['PHP', 'Composer', 'PDO'],
                'sort_order' => 5,
            ],
            [
                'slug' => 'javascript',
                'name' => 'JavaScript',
                'category' => 'Language',
                'glyph' => 'spark',
                'focus' => 'Interactive Web Logic',
                'summary' => 'Powering responsive browser interfaces, asynchronous API calls, interactive animations, and practical web tools.',
                'capabilities' => [
                    'Modern ES6+ syntax, modules, and async/await workflows',
                    'DOM manipulation, events, and interactive UI state',
                    'Client-side API integration and lightweight web utilities',
                ],
                'tools' => ['ES6+', 'DOM APIs', 'Fetch API'],
                'sort_order' => 6,
            ],
            [
                'slug' => 'html5',
                'name' => 'HTML5',
                'category' => 'Frontend',
                'glyph' => 'layers',
                'focus' => 'Semantic Web Structure',
                'summary' => 'Crafting clean, accessible document layouts using semantic elements and modern browser standards.',
                'capabilities' => [
                    'Semantic landmarks, clean forms, and structured markup',
                    'Accessible navigation and responsive viewport setup',
                    'SEO-friendly page hierarchy across multi-page sites',
                ],
                'tools' => ['HTML5', 'Semantic Markup', 'Forms'],
                'sort_order' => 7,
            ],
            [
                'slug' => 'css3',
                'name' => 'CSS3',
                'category' => 'Frontend',
                'glyph' => 'grid',
                'focus' => 'Responsive Styling & Motion',
                'summary' => 'Designing polished responsive layouts using CSS Grid, Flexbox, fluid typography, and smooth transitions.',
                'capabilities' => [
                    'Responsive Grid and Flexbox layouts across all screen sizes',
                    'Custom visual themes, typography, and visual hierarchy',
                    'Smooth hardware-accelerated CSS transitions and animations',
                ],
                'tools' => ['CSS Grid', 'Flexbox', 'Animations'],
                'sort_order' => 8,
            ],
            [
                'slug' => 'bootstrap-5',
                'name' => 'Bootstrap 5',
                'category' => 'Frontend',
                'glyph' => 'columns',
                'focus' => 'Rapid Responsive UI',
                'summary' => 'Building clean, mobile-first interfaces quickly using responsive grid systems, utility classes, and UI components.',
                'capabilities' => [
                    'Responsive 12-column grids and breakpoint layouts',
                    'Consistent forms, navigation bars, modals, and tables',
                    'Customizing themes on top of Bootstrap utility classes',
                ],
                'tools' => ['Bootstrap 5', 'Grid System', 'Components'],
                'sort_order' => 9,
            ],
            [
                'slug' => 'react-js',
                'name' => 'React.js',
                'category' => 'Frontend',
                'glyph' => 'orbit',
                'focus' => 'Component-Based UIs',
                'summary' => 'Creating modular, interactive single-page and multi-page web applications with reusable components and hooks.',
                'capabilities' => [
                    'Reusable functional components, hooks, and clean state flow',
                    'Fast development workflows with Vite and modern tooling',
                    'Interactive views and smooth client-side navigation',
                ],
                'tools' => ['React.js', 'Hooks', 'Vite'],
                'sort_order' => 10,
            ],
            [
                'slug' => 'vue-js',
                'name' => 'Vue.js',
                'category' => 'Frontend',
                'glyph' => 'chevron',
                'focus' => 'Reactive Frontend Framework',
                'summary' => 'Developing reactive, clean user interfaces with single-file components, declarative templates, and smooth state binding.',
                'capabilities' => [
                    'Single-file components with reactive data binding',
                    'Clean component composition and directive-driven UI',
                    'Pairing reactive frontends smoothly with backend APIs',
                ],
                'tools' => ['Vue.js', 'SFC', 'Reactivity'],
                'sort_order' => 11,
            ],
            [
                'slug' => 'laravel',
                'name' => 'Laravel',
                'category' => 'Backend',
                'glyph' => 'cube',
                'focus' => 'Full-Stack PHP Framework',
                'summary' => 'Building structured, maintainable web applications with MVC architecture, Eloquent ORM, routing, and authentication.',
                'capabilities' => [
                    'MVC architecture, Blade templates, and RESTful routes',
                    'Eloquent ORM, migrations, and relational database models',
                    'Validation, middleware, and organized backend workflows',
                ],
                'tools' => ['Laravel', 'Eloquent ORM', 'Blade'],
                'sort_order' => 12,
            ],
            [
                'slug' => 'mysql',
                'name' => 'MySQL',
                'category' => 'Database',
                'glyph' => 'stack',
                'focus' => 'Relational Database Systems',
                'summary' => 'Designing normalized schemas, managing tables and relationships, and writing reliable queries for web applications.',
                'capabilities' => [
                    'Normalized table schemas, primary keys, and foreign keys',
                    'Joins, aggregations, indexing, and clean CRUD queries',
                    'Integrating seamlessly with PHP and Laravel backends',
                ],
                'tools' => ['MySQL', 'SQL', 'Schema Design'],
                'sort_order' => 13,
            ],
            [
                'slug' => 'postgresql',
                'name' => 'PostgreSQL',
                'category' => 'Database',
                'glyph' => 'vault',
                'focus' => 'Advanced Relational Data',
                'summary' => 'Working with robust, standards-compliant relational databases focused on data integrity, constraints, and structured queries.',
                'capabilities' => [
                    'Strong data integrity, constraints, and relational modeling',
                    'Structured analytical queries, joins, and transactions',
                    'Reliable database architecture suited for modern web systems',
                ],
                'tools' => ['PostgreSQL', 'SQL', 'Transactions'],
                'sort_order' => 14,
            ],
        ];

        foreach ($skills as $item) {
            Skill::updateOrCreate(['slug' => $item['slug']], $item);
        }

        // Seed all 6 projects
        $projects = [
            [
                'slug' => 'liquid-glass-portfolio',
                'title' => 'Liquid Glass Portfolio',
                'year' => '2026',
                'tags' => ['WebGL', 'GLSL', 'React'],
                'summary' => 'Real-time ping-pong FBO liquid-glass refraction, procedural Gold × Silver nebula, and a locked 60fps shader stage.',
                'highlights' => [
                    'Custom GLSL liquid-glass hover with curved refraction & Fresnel rim',
                    'Pre-baked periodic FBM noise & low-res nebula FBO for 60fps',
                    'True multi-page zero-scroll architecture with persistent WebGL canvas',
                ],
                'art' => 'rings',
                'github_url' => 'https://github.com/yanphayu',
                'live_url' => null,
                'sort_order' => 1,
            ],
            [
                'slug' => 'glsl-shader-lab',
                'title' => 'GLSL Shader Lab',
                'year' => '2026',
                'tags' => ['GLSL', 'WebGL', 'Math'],
                'summary' => 'Interactive playground exploring fluid curl-noise, domain-warped FBM clouds, signed-distance geometry, and optical dispersion.',
                'highlights' => [
                    'Real-time fragment shader experiments with live uniform tuning',
                    'Signed-distance precision orbital rings and analytical anti-aliasing',
                    'Zero external 3D engine overhead, pure WebGL 1/2 fundamentals',
                ],
                'art' => 'waves',
                'github_url' => 'https://github.com/yanphayu',
                'live_url' => null,
                'sort_order' => 2,
            ],
            [
                'slug' => 'dev-utility-kit',
                'title' => 'Dev Utility Kit',
                'year' => '2026',
                'tags' => ['JavaScript', 'Tools'],
                'summary' => 'Fast, lightweight browser utilities crafted for everyday coding, formatting, and zero-friction unit conversions.',
                'highlights' => [
                    'Instant client-side processing with zero page reloads',
                    'Keyboard-first shortcuts designed for daily developer workflows',
                    'Clean minimalist interface focused on speed and clarity',
                ],
                'art' => 'grid',
                'github_url' => 'https://github.com/yanphayu',
                'live_url' => null,
                'sort_order' => 3,
            ],
            [
                'slug' => 'study-flow',
                'title' => 'Study Flow Dial',
                'year' => '2026',
                'tags' => ['React', 'Productivity'],
                'summary' => 'Distraction-free focus timer and session tracker designed around CS coursework, algorithms practice, and deep coding sprints.',
                'highlights' => [
                    'Tactile circular dial display with calm visual pacing',
                    'Lightweight session history stored locally in the browser',
                    'Built to stay out of the way during long study blocks',
                ],
                'art' => 'dial',
                'github_url' => 'https://github.com/yanphayu',
                'live_url' => null,
                'sort_order' => 4,
            ],
            [
                'slug' => 'fintrack-sandbox',
                'title' => 'FinTrack Sandbox',
                'year' => '2026',
                'tags' => ['React', 'Fintech UI'],
                'summary' => 'Clean financial calculator and personal ledger interface inspired by modern digital banking systems and data clarity.',
                'highlights' => [
                    'Real-time interest, savings, and cash-flow projections',
                    'Clear numeric hierarchy inspired by modern banking dashboards',
                    'Responsive non-cluttered layout built with modular React state',
                ],
                'art' => 'bars',
                'github_url' => 'https://github.com/yanphayu',
                'live_url' => null,
                'sort_order' => 5,
            ],
            [
                'slug' => 'micro-tools-vault',
                'title' => 'Micro-Tools Vault',
                'year' => '2026',
                'tags' => ['Web', 'Creative Coding'],
                'summary' => 'An evolving collection of small, fun, and genuinely useful browser tools built from scratch to solve everyday problems.',
                'highlights' => [
                    'Focused single-purpose micro-apps that load instantly',
                    'Combines playful interactive details with practical utility',
                    'Continuously growing alongside ongoing CS studies at RUPP',
                ],
                'art' => 'spiral',
                'github_url' => 'https://github.com/yanphayu',
                'live_url' => null,
                'sort_order' => 6,
            ],
        ];

        foreach ($projects as $item) {
            Project::updateOrCreate(['slug' => $item['slug']], $item);
        }
    }
}
