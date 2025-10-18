import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Course, Enrollment } from '../lib/supabase';
import { Navbar } from '../components/Navbar';
import { useNavigate } from './Router';
import { BookOpen, Users, FileText, Award, Plus, Pin, Heart, Bookmark } from 'lucide-react';

export function DashboardPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [pinnedCourses, setPinnedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [profile]);

  const loadData = async () => {
    if (!profile) return;

    try {
      if (profile.role === 'teacher') {
        const { data, error } = await supabase
          .from('courses')
          .select('*')
          .eq('teacher_id', profile.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setCourses(data || []);
      } else {
        const { data, error } = await supabase
          .from('enrollments')
          .select('*, course:courses(*)')
          .eq('student_id', profile.id)
          .order('enrolled_at', { ascending: false });

        if (error) throw error;
        setEnrollments(data || []);

        const { data: pinnedData } = await supabase
          .from('pinned_courses')
          .select('course_id, courses(*)')
          .eq('student_id', profile.id)
          .order('pinned_at', { ascending: false });

        if (pinnedData) {
          setPinnedCourses(pinnedData.map((p: any) => p.courses).filter(Boolean));
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Welcome back, {profile?.full_name}
          </h1>
          <p className="text-slate-600 mt-1">
            {profile?.role === 'teacher'
              ? 'Manage your courses and track student progress'
              : 'Continue your learning journey'}
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">
                  {profile?.role === 'teacher' ? 'My Courses' : 'Enrolled Courses'}
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {profile?.role === 'teacher' ? courses.length : enrollments.length}
                </p>
              </div>
              <BookOpen className="w-10 h-10 text-slate-400" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Assignments</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">0</p>
              </div>
              <FileText className="w-10 h-10 text-slate-400" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">
                  {profile?.role === 'teacher' ? 'Students' : 'Avg Grade'}
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {profile?.role === 'teacher' ? '0' : '-'}
                </p>
              </div>
              {profile?.role === 'teacher' ? (
                <Users className="w-10 h-10 text-slate-400" />
              ) : (
                <Award className="w-10 h-10 text-slate-400" />
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Discussions</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">0</p>
              </div>
              <Users className="w-10 h-10 text-slate-400" />
            </div>
          </div>
        </div>

        {profile?.role === 'student' && pinnedCourses.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Pin className="w-5 h-5 text-yellow-600" />
              <h2 className="text-xl font-bold text-slate-900">Pinned Courses</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pinnedCourses.map((course) => (
                <div
                  key={course.id}
                  onClick={() => navigate('course', { id: course.id })}
                  className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer relative"
                >
                  <Pin className="w-4 h-4 text-yellow-600 fill-yellow-600 absolute top-3 right-3" />
                  <h3 className="font-semibold text-slate-900 mb-2 pr-6">{course.title}</h3>
                  <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                    {course.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{course.duration}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              {profile?.role === 'teacher' ? 'My Courses' : 'My Enrolled Courses'}
            </h2>
            <button
              onClick={() => navigate('courses')}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
            >
              {profile?.role === 'teacher' ? (
                <>
                  <Plus className="w-4 h-4" />
                  Create Course
                </>
              ) : (
                'Browse Courses'
              )}
            </button>
          </div>

          {loading ? (
            <p className="text-slate-600 text-center py-8">Loading...</p>
          ) : (
            <>
              {profile?.role === 'teacher' ? (
                <>
                  {courses.length === 0 ? (
                    <p className="text-slate-600 text-center py-8">
                      You haven't created any courses yet. Click "Create Course" to get started.
                    </p>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {courses.map((course) => (
                        <div
                          key={course.id}
                          onClick={() => navigate('course', { id: course.id })}
                          className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                        >
                          <h3 className="font-semibold text-slate-900 mb-2">{course.title}</h3>
                          <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                            {course.description}
                          </p>
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>{course.duration}</span>
                            <span>0 students</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  {enrollments.length === 0 ? (
                    <p className="text-slate-600 text-center py-8">
                      You're not enrolled in any courses yet. Browse available courses to get started.
                    </p>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {enrollments.map((enrollment) => (
                        <div
                          key={enrollment.id}
                          onClick={() => navigate('course', { id: enrollment.course_id })}
                          className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                        >
                          <h3 className="font-semibold text-slate-900 mb-2">
                            {enrollment.course?.title}
                          </h3>
                          <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                            {enrollment.course?.description}
                          </p>
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>{enrollment.course?.duration}</span>
                            {enrollment.overall_grade && (
                              <span className="font-medium text-slate-700">
                                Grade: {enrollment.overall_grade.toFixed(1)}%
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
