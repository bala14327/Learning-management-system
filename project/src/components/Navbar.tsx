import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from '../pages/Router';
import { BookOpen, Home, GraduationCap, FileText, Award, MessageSquare, FolderOpen, User, LogOut } from 'lucide-react';

export function Navbar() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('landing');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <button onClick={() => navigate('dashboard')} className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-slate-700" />
              <span className="text-xl font-bold text-slate-900">LearnHub</span>
            </button>

            <div className="hidden md:flex gap-1">
              <button
                onClick={() => navigate('dashboard')}
                className="px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Dashboard
              </button>
              <button
                onClick={() => navigate('courses')}
                className="px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <GraduationCap className="w-4 h-4" />
                Courses
              </button>
              <button
                onClick={() => navigate('assignments')}
                className="px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Assignments
              </button>
              <button
                onClick={() => navigate('grades')}
                className="px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <Award className="w-4 h-4" />
                Grades
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-900">{profile?.full_name}</p>
              <p className="text-xs text-slate-500 capitalize">{profile?.role}</p>
            </div>
            <button
              onClick={() => navigate('profile')}
              className="p-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <User className="w-5 h-5" />
            </button>
            <button
              onClick={handleSignOut}
              className="p-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
