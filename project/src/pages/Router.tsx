import { createContext, useContext, useState, ReactNode } from 'react';

type Page = 'landing' | 'login' | 'register' | 'dashboard' | 'courses' | 'course' | 'assignments' | 'grades' | 'discussions' | 'materials' | 'profile';

interface RouterContextType {
  currentPage: Page;
  params: Record<string, string>;
  navigate: (page: Page, params?: Record<string, string>) => void;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [params, setParams] = useState<Record<string, string>>({});

  const navigate = (page: Page, newParams?: Record<string, string>) => {
    setCurrentPage(page);
    setParams(newParams || {});
  };

  return (
    <RouterContext.Provider value={{ currentPage, params, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within RouterProvider');
  }
  return context;
}

export function useNavigate() {
  const { navigate } = useRouter();
  return navigate;
}

export function useParams() {
  const { params } = useRouter();
  return params;
}
