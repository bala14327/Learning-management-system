import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Submission, Grade } from '../lib/supabase';
import { Navbar } from '../components/Navbar';
import { useParams, useNavigate } from './Router';
import { Award, X, CheckCircle } from 'lucide-react';

export function GradesPage() {
  const { submissionId } = useParams();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState<any>(null);
  const [grades, setGrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [gradeForm, setGradeForm] = useState({
    grade: 'A',
    percentage: '',
    feedback: '',
  });

  useEffect(() => {
    if (submissionId) {
      loadSubmission();
    } else {
      loadGrades();
    }
  }, [submissionId, profile]);

  const loadSubmission = async () => {
    try {
      const { data, error } = await supabase
        .from('submissions')
        .select(`
          *,
          assignment:assignments(*,
            course:courses(*)
          ),
          student:profiles!submissions_student_id_fkey(full_name, email),
          grade:grades(*)
        `)
        .eq('id', submissionId)
        .maybeSingle();

      if (error) throw error;
      setSubmission(data);

      if (data?.grade) {
        setGradeForm({
          grade: data.grade.grade,
          percentage: data.grade.percentage?.toString() || '',
          feedback: data.grade.feedback || '',
        });
      }
    } catch (error) {
      console.error('Error loading submission:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadGrades = async () => {
    if (!profile) return;

    try {
      if (profile.role === 'student') {
        const { data, error } = await supabase
          .from('submissions')
          .select(`
            *,
            assignment:assignments(*,
              course:courses(*)
            ),
            grade:grades(*)
          `)
          .eq('student_id', profile.id)
          .not('grade', 'is', null);

        if (error) throw error;
        setGrades(data || []);
      } else {
        const { data: coursesData } = await supabase
          .from('courses')
          .select('id')
          .eq('teacher_id', profile.id);

        if (coursesData && coursesData.length > 0) {
          const courseIds = coursesData.map((c) => c.id);

          const { data, error } = await supabase
            .from('submissions')
            .select(`
              *,
              assignment:assignments!inner(*,
                course:courses(*)
              ),
              student:profiles!submissions_student_id_fkey(full_name, email),
              grade:grades(*)
            `)
            .in('assignment.course_id', courseIds);

          if (error) throw error;
          setGrades(data || []);
        }
      }
    } catch (error) {
      console.error('Error loading grades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submission) return;

    try {
      const percentage = gradeForm.percentage ? parseFloat(gradeForm.percentage) : null;

      if (submission.grade) {
        const { error } = await supabase
          .from('grades')
          .update({
            grade: gradeForm.grade,
            percentage,
            feedback: gradeForm.feedback,
            graded_by: profile!.id,
          })
          .eq('submission_id', submission.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('grades').insert([
          {
            submission_id: submission.id,
            grade: gradeForm.grade,
            percentage,
            feedback: gradeForm.feedback,
            graded_by: profile!.id,
          },
        ]);

        if (error) throw error;
      }

      setShowGradeModal(false);
      loadSubmission();
    } catch (error) {
      console.error('Error grading:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (submissionId && submission) {
    const isTeacher = profile?.role === 'teacher';

    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => {
              setSubmission(null);
              navigate('grades');
            }}
            className="text-slate-600 hover:text-slate-900 mb-4"
          >
            Back to Grades
          </button>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-4">Submission Details</h1>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-slate-600">Student:</span>{' '}
                <span className="font-medium text-slate-900">{submission.student?.full_name}</span>
              </div>
              <div>
                <span className="text-slate-600">Assignment:</span>{' '}
                <span className="font-medium text-slate-900">{submission.assignment?.title}</span>
              </div>
              <div>
                <span className="text-slate-600">Course:</span>{' '}
                <span className="font-medium text-slate-900">{submission.assignment?.course?.title}</span>
              </div>
              <div>
                <span className="text-slate-600">Submitted:</span>{' '}
                <span className="font-medium text-slate-900">
                  {new Date(submission.submitted_at).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Submission Content</h2>
            <p className="text-slate-700 mb-4 whitespace-pre-wrap">{submission.text_content}</p>
            {submission.file_url && (
              <a
                href={submission.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
              >
                View Attached File
              </a>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Grade & Feedback</h2>
              {isTeacher && (
                <button
                  onClick={() => setShowGradeModal(true)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  {submission.grade ? 'Edit Grade' : 'Add Grade'}
                </button>
              )}
            </div>

            {submission.grade ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-sm text-slate-600">Grade</p>
                    <p className="text-3xl font-bold text-slate-900">{submission.grade.grade}</p>
                  </div>
                  {submission.grade.percentage !== null && (
                    <div>
                      <p className="text-sm text-slate-600">Score</p>
                      <p className="text-3xl font-bold text-slate-900">{submission.grade.percentage}%</p>
                    </div>
                  )}
                </div>
                {submission.grade.feedback && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-2">Feedback:</p>
                    <p className="text-slate-600 bg-slate-50 p-4 rounded-lg">{submission.grade.feedback}</p>
                  </div>
                )}
                <p className="text-xs text-slate-500">
                  Graded on {new Date(submission.grade.graded_at).toLocaleString()}
                </p>
              </div>
            ) : (
              <p className="text-slate-600">No grade assigned yet.</p>
            )}
          </div>
        </main>

        {showGradeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900">
                  {submission.grade ? 'Edit Grade' : 'Add Grade'}
                </h2>
                <button onClick={() => setShowGradeModal(false)} className="p-1 hover:bg-slate-100 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleGrade} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Letter Grade</label>
                  <select
                    value={gradeForm.grade}
                    onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                  >
                    <option value="A">A</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                    <option value="B-">B-</option>
                    <option value="C+">C+</option>
                    <option value="C">C</option>
                    <option value="C-">C-</option>
                    <option value="D">D</option>
                    <option value="F">F</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Percentage (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={gradeForm.percentage}
                    onChange={(e) => setGradeForm({ ...gradeForm, percentage: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                    placeholder="85.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Feedback</label>
                  <textarea
                    value={gradeForm.feedback}
                    onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none resize-none"
                    placeholder="Provide feedback to the student..."
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowGradeModal(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    {submission.grade ? 'Update Grade' : 'Submit Grade'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Grades</h1>
        <p className="text-slate-600 mb-8">
          {profile?.role === 'teacher'
            ? 'View and manage all submissions and grades'
            : 'View your grades and feedback'}
        </p>

        {grades.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
            <p className="text-slate-600">
              {profile?.role === 'teacher'
                ? 'No submissions have been graded yet.'
                : 'You haven\'t received any grades yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {grades.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate('grades', { submissionId: item.id })}
                className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900 mb-1">
                      {item.assignment?.title}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {item.assignment?.course?.title}
                      {profile?.role === 'teacher' && ` - ${item.student?.full_name}`}
                    </p>
                  </div>
                  {item.grade && (
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-slate-900">{item.grade.grade}</p>
                        {item.grade.percentage !== null && (
                          <p className="text-sm text-slate-600">{item.grade.percentage}%</p>
                        )}
                      </div>
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span>Submitted: {new Date(item.submitted_at).toLocaleDateString()}</span>
                  {item.grade && (
                    <span>Graded: {new Date(item.grade.graded_at).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
