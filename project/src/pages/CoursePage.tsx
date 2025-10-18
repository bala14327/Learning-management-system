import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Course, Assignment, Discussion, CourseMaterial, Enrollment } from '../lib/supabase';
import { Navbar } from '../components/Navbar';
import { useParams, useNavigate } from './Router';
import { Plus, X, Send, FileText, MessageSquare, FolderOpen, Users, Calendar } from 'lucide-react';

export function CoursePage() {
  const { id } = useParams();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [activeTab, setActiveTab] = useState<'assignments' | 'discussions' | 'materials' | 'students'>('assignments');
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    description: '',
    deadline: '',
  });
  const [materialForm, setMaterialForm] = useState({
    title: '',
    file_url: '',
    file_type: 'pdf',
  });

  const isTeacher = profile?.role === 'teacher' && course?.teacher_id === profile?.id;

  useEffect(() => {
    if (id) {
      loadCourseData();
    }
  }, [id]);

  const loadCourseData = async () => {
    try {
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*, teacher:profiles!courses_teacher_id_fkey(full_name)')
        .eq('id', id)
        .maybeSingle();

      if (courseError) throw courseError;
      setCourse(courseData);

      const { data: assignmentsData } = await supabase
        .from('assignments')
        .select('*')
        .eq('course_id', id)
        .order('deadline', { ascending: true });

      setAssignments(assignmentsData || []);

      const { data: discussionsData } = await supabase
        .from('discussions')
        .select('*, user:profiles!discussions_user_id_fkey(full_name, role)')
        .eq('course_id', id)
        .order('created_at', { ascending: false });

      setDiscussions(discussionsData || []);

      const { data: materialsData } = await supabase
        .from('course_materials')
        .select('*')
        .eq('course_id', id)
        .order('uploaded_at', { ascending: false });

      setMaterials(materialsData || []);

      if (isTeacher) {
        const { data: enrollmentsData } = await supabase
          .from('enrollments')
          .select('*, student:profiles!enrollments_student_id_fkey(full_name, email)')
          .eq('course_id', id);

        setEnrollments(enrollmentsData || []);
      }
    } catch (error) {
      console.error('Error loading course data:', error);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('assignments').insert([
        {
          ...assignmentForm,
          course_id: id,
        },
      ]);

      if (error) throw error;

      setShowAssignmentModal(false);
      setAssignmentForm({ title: '', description: '', deadline: '' });
      loadCourseData();
    } catch (error) {
      console.error('Error creating assignment:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const { error } = await supabase.from('discussions').insert([
        {
          course_id: id,
          user_id: profile!.id,
          message: newMessage,
        },
      ]);

      if (error) throw error;

      setNewMessage('');
      loadCourseData();
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('course_materials').insert([
        {
          ...materialForm,
          course_id: id,
          uploaded_by: profile!.id,
        },
      ]);

      if (error) throw error;

      setShowMaterialModal(false);
      setMaterialForm({ title: '', file_url: '', file_type: 'pdf' });
      loadCourseData();
    } catch (error) {
      console.error('Error uploading material:', error);
    }
  };

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{course.title}</h1>
          <p className="text-slate-600 mb-4">{course.description}</p>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span>Instructor: {course.teacher?.full_name}</span>
            <span>Duration: {course.duration}</span>
            {isTeacher && <span>Students: {enrollments.length}</span>}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-slate-200">
          <div className="border-b border-slate-200">
            <div className="flex gap-1 p-2">
              <button
                onClick={() => setActiveTab('assignments')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  activeTab === 'assignments'
                    ? 'bg-slate-100 text-slate-900 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <FileText className="w-4 h-4" />
                Assignments ({assignments.length})
              </button>
              <button
                onClick={() => setActiveTab('discussions')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  activeTab === 'discussions'
                    ? 'bg-slate-100 text-slate-900 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Discussions ({discussions.length})
              </button>
              <button
                onClick={() => setActiveTab('materials')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  activeTab === 'materials'
                    ? 'bg-slate-100 text-slate-900 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <FolderOpen className="w-4 h-4" />
                Materials ({materials.length})
              </button>
              {isTeacher && (
                <button
                  onClick={() => setActiveTab('students')}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                    activeTab === 'students'
                      ? 'bg-slate-100 text-slate-900 font-medium'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Students ({enrollments.length})
                </button>
              )}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'assignments' && (
              <div>
                {isTeacher && (
                  <div className="mb-4">
                    <button
                      onClick={() => setShowAssignmentModal(true)}
                      className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Create Assignment
                    </button>
                  </div>
                )}
                {assignments.length === 0 ? (
                  <p className="text-slate-600 text-center py-8">No assignments yet.</p>
                ) : (
                  <div className="space-y-4">
                    {assignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        onClick={() => navigate('assignments', { assignmentId: assignment.id })}
                        className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                      >
                        <h3 className="font-semibold text-slate-900 mb-2">{assignment.title}</h3>
                        <p className="text-sm text-slate-600 mb-3">{assignment.description}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Due: {new Date(assignment.deadline).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'discussions' && (
              <div>
                <form onSubmit={handleSendMessage} className="mb-6">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
                <div className="space-y-4">
                  {discussions.map((discussion) => (
                    <div key={discussion.id} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-slate-900">{discussion.user?.full_name}</span>
                        <span className="text-xs text-slate-500 capitalize">({discussion.user?.role})</span>
                        <span className="text-xs text-slate-400">
                          {new Date(discussion.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-700">{discussion.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'materials' && (
              <div>
                {isTeacher && (
                  <div className="mb-4">
                    <button
                      onClick={() => setShowMaterialModal(true)}
                      className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Upload Material
                    </button>
                  </div>
                )}
                {materials.length === 0 ? (
                  <p className="text-slate-600 text-center py-8">No materials yet.</p>
                ) : (
                  <div className="space-y-3">
                    {materials.map((material) => (
                      <div key={material.id} className="border border-slate-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FolderOpen className="w-5 h-5 text-slate-600" />
                            <div>
                              <h3 className="font-medium text-slate-900">{material.title}</h3>
                              <p className="text-xs text-slate-500 uppercase">{material.file_type}</p>
                            </div>
                          </div>
                          <a
                            href={material.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 border border-slate-300 text-slate-700 rounded hover:bg-slate-50 text-sm"
                          >
                            Download
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'students' && isTeacher && (
              <div>
                {enrollments.length === 0 ? (
                  <p className="text-slate-600 text-center py-8">No students enrolled yet.</p>
                ) : (
                  <div className="space-y-3">
                    {enrollments.map((enrollment) => (
                      <div key={enrollment.id} className="border border-slate-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium text-slate-900">
                              {enrollment.student?.full_name}
                            </h3>
                            <p className="text-sm text-slate-600">{enrollment.student?.email}</p>
                          </div>
                          {enrollment.overall_grade !== null && (
                            <span className="text-lg font-semibold text-slate-900">
                              {enrollment.overall_grade.toFixed(1)}%
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {showAssignmentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Create Assignment</h2>
              <button onClick={() => setShowAssignmentModal(false)} className="p-1 hover:bg-slate-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={assignmentForm.title}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={assignmentForm.description}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Deadline</label>
                <input
                  type="datetime-local"
                  value={assignmentForm.deadline}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, deadline: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignmentModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMaterialModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Upload Material</h2>
              <button onClick={() => setShowMaterialModal(false)} className="p-1 hover:bg-slate-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUploadMaterial} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={materialForm.title}
                  onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">File URL</label>
                <input
                  type="url"
                  value={materialForm.file_url}
                  onChange={(e) => setMaterialForm({ ...materialForm, file_url: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                  placeholder="https://example.com/file.pdf"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">File Type</label>
                <select
                  value={materialForm.file_type}
                  onChange={(e) => setMaterialForm({ ...materialForm, file_type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                >
                  <option value="pdf">PDF</option>
                  <option value="ppt">PowerPoint</option>
                  <option value="doc">Word Document</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMaterialModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
