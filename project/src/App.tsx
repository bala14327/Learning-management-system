import { AuthProvider, useAuth } from './contexts/AuthContext';
import { RouterProvider, useRouter } from './pages/Router';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CoursesPage } from './pages/CoursesPage';
import { CoursePage } from './pages/CoursePage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { GradesPage } from './pages/GradesPage';
import { ProfilePage } from './pages/ProfilePage';

function AppContent() {
  const { currentPage } = useRouter();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">Loading...</p>
      </div>
    );
  }

  if (!user && currentPage !== 'landing' && currentPage !== 'login' && currentPage !== 'register') {
    return <LandingPage />;
  }

  if (user && (currentPage === 'landing' || currentPage === 'login' || currentPage === 'register')) {
    return <DashboardPage />;
  }

  switch (currentPage) {
    case 'landing':
      return <LandingPage />;
    case 'login':
      return <LoginPage />;
    case 'register':
      return <RegisterPage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'courses':
      return <CoursesPage />;
    case 'course':
      return <CoursePage />;
    case 'assignments':
      return <AssignmentsPage />;
    case 'grades':
      return <GradesPage />;
    case 'profile':
      return <ProfilePage />;
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <AppContent />
      </RouterProvider>
    </AuthProvider>
  );
}
