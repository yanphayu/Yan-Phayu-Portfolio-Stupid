import { useRouter } from '../router.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'about', label: 'About', path: '/about' },
  { id: 'skills', label: 'Skills', path: '/skills' },
  { id: 'projects', label: 'Projects', path: '/projects' },
  { id: 'contact', label: 'Contact', path: '/contact' },
  { id: 'copyright', label: 'Copyright', path: '/copyright' },
];

export default function Navbar() {
  const { page, navigate } = useRouter();

  const handleClick = (e, path) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  return (
    <header className="navbar-wrap">
      <nav className="navbar" aria-label="Primary">
        <ul className="navbar-list">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === page;
            return (
              <li key={item.id} className="navbar-item">
                <a
                  href={item.path}
                  className={`navbar-link${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => handleClick(e, item.path)}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
