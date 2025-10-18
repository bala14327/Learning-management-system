import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Assignment, Submission, Course } from '../lib/supabase';
import { Navbar } from '../components/Navbar';
import { useParams, useNavigate } from './Router';
import { Calendar, Upload, X, FileText, CheckCircle, Clock } from 'lucide-react';

export function AssignmentsPage() {
  const { assignmentId } = useParams();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<(Assignment & { course?: Course; submission?: Submission })[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<(Submission & { student?: any; grade?: any })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submissionForm, setSubmissionForm] = useState({
    text_content: '',
    file_url: '',
  });

  useEffect(() => {
    loadData();
  }, [profile, assignmentId]);

  const loadData = async () => {
    if (!profile) return;

    try {
      if (assignmentId) {
        const { data: assignmentData, error: assignmentError } = await supabase
          .from('assignments')
          .select('*, course:courses(*)')
          .eq('id', assignmentId)
          .maybeSingle();

        if (assignmentError) throw assignmentError;
        setSelectedAssignment(assignmentData);

        if (profile.role === 'teacher') {
          const { data: submissionsData } = await supabase
            .from('submissions')
            .select('*, student:profiles!submissions_student_id_fkey(full_name, email), grade:grades(*)')
            .eq('assignment_id', assignmentId);

          setSubmissions(submissionsData || []);
        } else {
          const { data: submissionData } = await supabase
            .from('submissions')
            .select('*, grade:grades(*)')
            .eq('assignment_id', assignmentId)
            .eq('student_id', profile.id)
            .maybeSingle();

          if (submissionData) {
            setSubmissions([submissionData]);
          }
        }
      } else {
        if (profile.role === 'teacher') {
          const { data: coursesData } = await supabase
            .from('courses')
            .select('id')
            .eq('teacher_id', profile.id);

          if (coursesData && coursesData.length > 0) {
            const courseIds = coursesData.map((c) => c.id);
            const { data: assignmentsData } = await supabase
              .from('assignments')
              .select('*, course:courses(*)')
              .in('course_id', courseIds)
              .order('deadline', { ascending: true });

            setAssignments(assignmentsData || []);
          }
        } else {
          const { data: enrollmentsData } = await supabase
            .from('enrollments')
            .select('course_id')
            .eq('student_id', profile.id);

          if (enrollmentsData && enrollmentsData.length > 0) {
            const courseIds = enrollmentsData.map((e) => e.course_id);
            const { data: assignmentsData } = await supabase
              .from('assignments')
              .select('*, course:courses(*)')
              .in('course_id', courseIds)
              .order('deadline', { ascending: true });

            if (assignmentsData) {
              const assignmentsWithSubmissions = await Promise.all(
                assignmentsData.map(async (assignment) => {
                  const { data: submission } = await supabase
                    .from('submissions')
                    .select('*')
                    .eq('assignment_id', assignment.id)
                    .eq('student_id', profile.id)
                    .maybeSingle();

                  return { ...assignment, submission };
                })
              );

              setAssignments(assignmentsWithSubmissions);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    try {
      const { error } = await supabase.from('submissions').insert([
        {
          assignment_id: selectedAssignment.id,
          student_id: profile!.id,
          text_content: submissionForm.text_content,
          file_url: submissionForm.file_url || null,
        },
      ]);

      if (error) throw error;

      setShowSubmitModal(false);
      setSubmissionForm({ text_content: '', file_url: '' });
      loadData();
    } catch (error) {
      console.error('Error submitting:', error);
    }
  };

  const getAssignmentStatus = (assignment: Assignment, submission?: Submission) => {
    if (submission) return 'submitted';
    if (new Date(assignment.deadline) < new Date()) return 'overdue';
    return 'pending';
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

  if (selectedAssignment) {
    const isTeacher = profile?.role === 'teacher';
    const mySubmission = !isTeacher ? submissions[0] : null;
    const hasSubmitted = !!mySubmission;

    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => {
              setSelectedAssignment(null);
              navigate('assignments');
            }}
            className="text-slate-600 hover:text-slate-900 mb-4"
          >
            Back to Assignments
          </button>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{selectedAssignment.title}</h1>
            <p className="text-slate-600 mb-4">{selectedAssignment.description}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar className="w-4 h-4" />
                <span>Due: {new Date(selectedAssignment.deadline).toLocaleString()}</span>
              </div>
              <span className="text-slate-500">Course: {selectedAssignment.course?.title}</span>
            </div>
          </div>

          {!isTeacher && (
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Your Submission</h2>
              {hasSubmitted ? (
                <div>
                  <div className="border border-slate-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-slate-600 mb-2">Submitted on {new Date(mySubmission.submitted_at).toLocaleString()}</p>
                    <p className="text-slate-900 mb-2">{mySubmission.text_content}</p>
                    {mySubmission.file_url && (
                      <a
                        href={mySubmission.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-700 hover:text-slate-900 text-sm underline"
                      >
                        View attached file
                      </a>
                    )}
                  </div>
                  {mySubmission.grade && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <h3 className="font-semibold text-green-900 mb-2">Grade: {mySubmission.grade.grade}</h3>
                      {mySubmission.grade.percentage !== null && (
                        <p className="text-green-800 mb-2">Score: {mySubmission.grade.percentage}%</p>
                      )}
                      {mySubmission.grade.feedback && (
                        <div>
                          <p className="text-sm font-medium text-green-900 mb-1">Feedback:</p>
                          <p className="text-green-800">{mySubmission.grade.feedback}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowSubmitModal(true)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Submit Assignment
                </button>
              )}
            </div>
          )}

          {isTeacher && (
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">
                Submissions ({submissions.length})
              </h2>
              {submissions.length === 0 ? (
                <p className="text-slate-600 text-center py-8">No submissions yet.</p>
              ) : (
                <div className="space-y-4">
                  {submissions.map((submission) => (
                    <div
                      key={submission.id}
                      onClick={() => navigate('grades', { submissionId: submission.id })}
                      className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-slate-900">{submission.student?.full_name}</h3>
                          <p className="text-sm text-slate-600">{submission.student?.email}</p>
                        </div>
                        {submission.grade ? (
                          <div className="text-right">
                            <span className="text-lg font-semibold text-slate-900">{submission.grade.grade}</span>
                            {submission.grade.percentage !== null && (
                              <p className="text-sm text-slate-600">{submission.grade.percentage}%</p>
                            )}
                          </div>
                        ) : (
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm rounded">
                            Not Graded
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-700 mb-2">{submission.text_content}</p>
                      <p className="text-xs text-slate-500">
                        Submitted: {new Date(submission.submitted_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {showSubmitModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900">Submit Assignment</h2>
                <button onClick={() => setShowSubmitModal(false)} className="p-1 hover:bg-slate-100 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Your Answer</label>
                  <textarea
                    value={submissionForm.text_content}
                    onChange={(e) => setSubmissionForm({ ...submissionForm, text_content: e.target.value })}
                    required
                    rows={6}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none resize-none"
                    placeholder="Type your answer here..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    File URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={submissionForm.file_url}
                    onChange={(e) => setSubmissionForm({ ...submissionForm, file_url: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                    placeholder="https://example.com/file.pdf"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    Submit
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
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Assignments</h1>
        <p className="text-slate-600 mb-8">
          {profile?.role === 'teacher'
            ? 'View and manage assignments across your courses'
            : 'View and submit your assignments'}
        </p>

        {assignments.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
            <p className="text-slate-600">No assignments found.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignments.map((assignment) => {
              const status = getAssignmentStatus(assignment, assignment.submission);

              return (
                <div
                  key={assignment.id}
                  onClick={() => navigate('assignments', { assignmentId: assignment.id })}
                  className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <FileText className="w-8 h-8 text-slate-600" />
                    {status === 'submitted' && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Submitted
                      </span>
                    )}
                    {status === 'overdue' && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Overdue
                      </span>
                    )}
                    {status === 'pending' && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{assignment.title}</h3>
                  <p className="text-sm text-slate-600 mb-3 line-clamp-2">{assignment.description}</p>
                  <div className="space-y-1 text-xs text-slate-500">
                    <p>Course: {assignment.course?.title}</p>
                    <p>Due: {new Date(assignment.deadline).toLocaleDateString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
