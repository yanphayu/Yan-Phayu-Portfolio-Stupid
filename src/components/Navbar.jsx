import { useRouter } from '../router.jsx';
import { useTheme } from '../theme.jsx';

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
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'sapphire';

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
          <li className="navbar-sep" aria-hidden="true" />
          <li className="navbar-item">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to Gold and Silver dark theme' : 'Switch to White and Soft Dark Blue theme'}
              title={isLight ? 'Gold × Silver Theme' : 'White × Soft Dark Blue Theme'}
            >
              {isLight ? (
                <svg className="theme-toggle-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg className="theme-toggle-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.7" />
                  <path
                    d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
