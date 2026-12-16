import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export const PAGE_ORDER = {
  home: 0,
  about: 1,
  skills: 2,
  projects: 3,
  contact: 4,
  copyright: 5,
  admin: 6,
};

const ROUTES = {
  '/': { page: 'home', title: 'Yan Phayu' },
  '/about': { page: 'about', title: 'About | Yan Phayu' },
  '/skills': { page: 'skills', title: 'Skills | Yan Phayu' },
  '/projects': { page: 'projects', title: 'Projects | Yan Phayu' },
  '/contact': { page: 'contact', title: 'Contact | Yan Phayu' },
  '/copyright': { page: 'copyright', title: 'Copyright | Yan Phayu' },
  '/admin': { page: 'admin', title: 'Admin | Yan Phayu' },
};

const RouterContext = createContext({
  path: '/',
  page: 'home',
  direction: 0,
  navSeq: 0,
  navigate: () => {},
});

function normalizePath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  return ROUTES[clean] ? clean : '/';
}

export function RouterProvider({ children }) {
  const [navState, setNavState] = useState(() => {
    const initialPath = normalizePath(window.location.pathname);
    return { path: initialPath, direction: 0, navSeq: 0 };
  });
  const pathRef = useRef(navState.path);
  pathRef.current = navState.path;

  const transitionTo = useCallback((nextPath, pushHistory) => {
    const target = normalizePath(nextPath);
    const prev = pathRef.current;
    if (target === prev) return;

    const prevPage = (ROUTES[prev] || ROUTES['/']).page;
    const nextPage = (ROUTES[target] || ROUTES['/']).page;
    const dir = PAGE_ORDER[nextPage] >= PAGE_ORDER[prevPage] ? 1 : -1;

    if (pushHistory) {
      window.history.pushState({}, '', target);
    }
    setNavState((s) => ({ path: target, direction: dir, navSeq: s.navSeq + 1 }));
  }, []);

  useEffect(() => {
    const onPopState = () => transitionTo(window.location.pathname, false);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [transitionTo]);

  const navigate = useCallback((nextPath) => transitionTo(nextPath, true), [transitionTo]);

  const route = ROUTES[navState.path] || ROUTES['/'];
  const { page, title } = route;

  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <RouterContext.Provider
      value={{
        path: navState.path,
        page,
        direction: navState.direction,
        navSeq: navState.navSeq,
        navigate,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}
