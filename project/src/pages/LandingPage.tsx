import { useNavigate } from './Router';
import { BookOpen, Users, FileText, Award } from 'lucide-react';

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <nav className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-slate-700" />
              <h1 className="text-2xl font-bold text-slate-900">LearnHub LMS</h1>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('login')}
                className="px-5 py-2 text-slate-700 hover:text-slate-900 font-medium transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => navigate('register')}
                className="px-5 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium shadow-sm"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-slate-900 mb-6">
              Empowering Education Through Technology
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              A comprehensive Learning Management System designed for modern education.
              Connect students and teachers through courses, assignments, and interactive discussions.
            </p>
            <button
              onClick={() => navigate('register')}
              className="mt-8 px-8 py-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-lg font-semibold shadow-lg"
            >
              Start Learning Today
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-20">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-slate-700" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Course Management</h3>
              <p className="text-slate-600">
                Create and manage comprehensive courses with rich content and materials.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-slate-700" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Assignments</h3>
              <p className="text-slate-600">
                Submit assignments, track deadlines, and receive timely feedback.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                <Award className="w-6 h-6 text-slate-700" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Grading System</h3>
              <p className="text-slate-600">
                Automated grade calculations with detailed feedback and progress tracking.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-slate-700" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Discussion Forums</h3>
              <p className="text-slate-600">
                Engage in course discussions and collaborate with peers and instructors.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white py-20 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-3xl font-bold text-slate-900 mb-4">For Students</h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Browse and enroll in available courses
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Submit assignments with text and file uploads
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    View grades and feedback from instructors
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Access course materials and resources
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Participate in course discussions
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-slate-900 mb-4">For Teachers</h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Create and manage multiple courses
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Create assignments with deadlines
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Grade submissions and provide feedback
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Upload course materials for students
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-900 mr-2">•</span>
                    Monitor student progress and engagement
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-400">
            LearnHub LMS - Empowering Education Through Technology
          </p>
        </div>
      </footer>
    </div>
  );
}
