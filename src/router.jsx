import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const RouterContext = createContext({
  path: '/',
  page: 'home',
  navigate: () => {},
});

function normalizePath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  return clean === '/about' ? '/about' : '/';
}

export function RouterProvider({ children }) {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath) => {
    const target = normalizePath(nextPath);
    if (target === window.location.pathname) {
      setPath(target);
      return;
    }
    window.history.pushState({}, '', target);
    setPath(target);
  }, []);

  const page = path === '/about' ? 'about' : 'home';

  useEffect(() => {
    document.title = page === 'about' ? 'About — Yan Phayu' : 'Yan Phayu';
  }, [page]);

  return (
    <RouterContext.Provider value={{ path, page, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}
