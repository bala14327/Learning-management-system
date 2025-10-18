import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Course, sampleCourses } from '../lib/supabase';
import { Navbar } from '../components/Navbar';
import { useNavigate } from './Router';
import { Plus, X, BookOpen, Heart, Bookmark, Pin, List } from 'lucide-react';

export function CoursesPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [likedCourseIds, setLikedCourseIds] = useState<Set<string>>(new Set());
  const [pinnedCourseIds, setPinnedCourseIds] = useState<Set<string>>(new Set());
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [playlistCourseIds, setPlaylistCourseIds] = useState<Map<string, Set<string>>>(new Map());
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [showNewPlaylistModal, setShowNewPlaylistModal] = useState(false);
  const [selectedCourseForPlaylist, setSelectedCourseForPlaylist] = useState<string | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: '',
  });

  useEffect(() => {
    loadCourses();
    if (profile?.role === 'student') {
      loadStudentData();
    }
  }, [profile]);

  const loadCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*, teacher:profiles!courses_teacher_id_fkey(full_name)')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (!data || data.length === 0) {
        await seedSampleCourses();
        return;
      }

      setCourses(data || []);
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const seedSampleCourses = async () => {
    if (profile?.role !== 'teacher') {
      setLoading(false);
      return;
    }

    try {
      const coursesToCreate = sampleCourses.map(course => ({
        ...course,
        teacher_id: profile.id,
      }));

      const { error } = await supabase
        .from('courses')
        .insert(coursesToCreate);

      if (error) throw error;

      await loadCourses();
    } catch (error) {
      console.error('Error seeding courses:', error);
      setLoading(false);
    }
  };

  const loadStudentData = async () => {
    if (!profile) return;

    try {
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('course_id')
        .eq('student_id', profile.id);

      if (enrollments) {
        setEnrolledCourseIds(new Set(enrollments.map((e) => e.course_id)));
      }

      const { data: likes } = await supabase
        .from('course_likes')
        .select('course_id')
        .eq('student_id', profile.id);

      if (likes) {
        setLikedCourseIds(new Set(likes.map((l) => l.course_id)));
      }

      const { data: pinned } = await supabase
        .from('pinned_courses')
        .select('course_id')
        .eq('student_id', profile.id);

      if (pinned) {
        setPinnedCourseIds(new Set(pinned.map((p) => p.course_id)));
      }

      const { data: playlistsData } = await supabase
        .from('playlists')
        .select('*')
        .eq('student_id', profile.id);

      if (playlistsData) {
        setPlaylists(playlistsData);

        const playlistMap = new Map();
        for (const playlist of playlistsData) {
          const { data: playlistCourses } = await supabase
            .from('playlist_courses')
            .select('course_id')
            .eq('playlist_id', playlist.id);

          if (playlistCourses) {
            playlistMap.set(playlist.id, new Set(playlistCourses.map((pc) => pc.course_id)));
          }
        }
        setPlaylistCourseIds(playlistMap);
      }
    } catch (error) {
      console.error('Error loading student data:', error);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { error } = await supabase.from('courses').insert([
        {
          ...formData,
          teacher_id: profile!.id,
        },
      ]);

      if (error) throw error;

      setShowCreateModal(false);
      setFormData({ title: '', description: '', duration: '' });
      loadCourses();
    } catch (error) {
      console.error('Error creating course:', error);
    }
  };

  const handleEnroll = async (courseId: string) => {
    try {
      const { error } = await supabase.from('enrollments').insert([
        {
          student_id: profile!.id,
          course_id: courseId,
        },
      ]);

      if (error) throw error;

      setEnrolledCourseIds((prev) => new Set([...prev, courseId]));
    } catch (error) {
      console.error('Error enrolling:', error);
    }
  };

  const handleLike = async (courseId: string) => {
    try {
      if (likedCourseIds.has(courseId)) {
        const { error } = await supabase
          .from('course_likes')
          .delete()
          .eq('student_id', profile!.id)
          .eq('course_id', courseId);

        if (error) throw error;

        setLikedCourseIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(courseId);
          return newSet;
        });
      } else {
        const { error } = await supabase.from('course_likes').insert([
          {
            student_id: profile!.id,
            course_id: courseId,
          },
        ]);

        if (error) throw error;

        setLikedCourseIds((prev) => new Set([...prev, courseId]));
      }
    } catch (error) {
      console.error('Error liking course:', error);
    }
  };

  const handlePin = async (courseId: string) => {
    try {
      if (pinnedCourseIds.has(courseId)) {
        const { error } = await supabase
          .from('pinned_courses')
          .delete()
          .eq('student_id', profile!.id)
          .eq('course_id', courseId);

        if (error) throw error;

        setPinnedCourseIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(courseId);
          return newSet;
        });
      } else {
        const { error } = await supabase.from('pinned_courses').insert([
          {
            student_id: profile!.id,
            course_id: courseId,
          },
        ]);

        if (error) throw error;

        setPinnedCourseIds((prev) => new Set([...prev, courseId]));
      }
    } catch (error) {
      console.error('Error pinning course:', error);
    }
  };

  const openPlaylistModal = (courseId: string) => {
    setSelectedCourseForPlaylist(courseId);
    setShowPlaylistModal(true);
  };

  const handleAddToPlaylist = async (playlistId: string) => {
    if (!selectedCourseForPlaylist) return;

    try {
      const { error } = await supabase.from('playlist_courses').insert([
        {
          playlist_id: playlistId,
          course_id: selectedCourseForPlaylist,
        },
      ]);

      if (error) throw error;

      setPlaylistCourseIds((prev) => {
        const newMap = new Map(prev);
        const existing = newMap.get(playlistId) || new Set();
        existing.add(selectedCourseForPlaylist);
        newMap.set(playlistId, existing);
        return newMap;
      });

      setShowPlaylistModal(false);
      setSelectedCourseForPlaylist(null);
    } catch (error) {
      console.error('Error adding to playlist:', error);
    }
  };

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data, error } = await supabase
        .from('playlists')
        .insert([
          {
            student_id: profile!.id,
            name: newPlaylistName,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setPlaylists((prev) => [...prev, data]);
      setNewPlaylistName('');
      setShowNewPlaylistModal(false);

      if (selectedCourseForPlaylist && data) {
        await handleAddToPlaylist(data.id);
      }
    } catch (error) {
      console.error('Error creating playlist:', error);
    }
  };

  const isCourseInAnyPlaylist = (courseId: string) => {
    for (const courseIds of playlistCourseIds.values()) {
      if (courseIds.has(courseId)) return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {profile?.role === 'teacher' ? 'My Courses' : 'Available Courses'}
            </h1>
            <p className="text-slate-600 mt-1">
              {profile?.role === 'teacher'
                ? 'Manage and create your courses'
                : 'Browse and enroll in courses'}
            </p>
          </div>
          {profile?.role === 'teacher' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Course
            </button>
          )}
        </div>

        {loading ? (
          <p className="text-slate-600 text-center py-8">Loading courses...</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const isEnrolled = enrolledCourseIds.has(course.id);
              const isLiked = likedCourseIds.has(course.id);
              const isPinned = pinnedCourseIds.has(course.id);
              const inPlaylist = isCourseInAnyPlaylist(course.id);
              const isOwnCourse = course.teacher_id === profile?.id;

              return (
                <div
                  key={course.id}
                  className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-slate-700" />
                    </div>
                    <div className="flex gap-1">
                      {isEnrolled && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                          Enrolled
                        </span>
                      )}
                      {isPinned && (
                        <Pin className="w-5 h-5 text-slate-700 fill-slate-700" />
                      )}
                    </div>
                  </div>
                  <h3 className="font-semibold text-slate-900 text-lg mb-2">{course.title}</h3>
                  <p className="text-sm text-slate-600 mb-4 line-clamp-3">{course.description}</p>
                  <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                    <span>{course.duration}</span>
                    <span>{course.teacher?.full_name}</span>
                  </div>

                  {profile?.role === 'student' && (
                    <div className="flex gap-2 mb-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLike(course.id);
                        }}
                        className={`p-2 rounded-lg transition-colors ${
                          isLiked
                            ? 'bg-red-100 text-red-600'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                        title="Like"
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-600' : ''}`} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openPlaylistModal(course.id);
                        }}
                        className={`p-2 rounded-lg transition-colors ${
                          inPlaylist
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                        title="Save to Playlist"
                      >
                        <Bookmark className={`w-4 h-4 ${inPlaylist ? 'fill-blue-600' : ''}`} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePin(course.id);
                        }}
                        className={`p-2 rounded-lg transition-colors ${
                          isPinned
                            ? 'bg-yellow-100 text-yellow-600'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                        title="Pin to Home"
                      >
                        <Pin className={`w-4 h-4 ${isPinned ? 'fill-yellow-600' : ''}`} />
                      </button>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate('course', { id: course.id })}
                      className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      View Details
                    </button>
                    {profile?.role === 'student' && !isEnrolled && (
                      <button
                        onClick={() => handleEnroll(course.id)}
                        className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                      >
                        Enroll
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Create New Course</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 hover:bg-slate-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                  placeholder="Introduction to Computer Science"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none resize-none"
                  placeholder="Describe what students will learn in this course..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Duration
                </label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                  placeholder="8 weeks"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPlaylistModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Save to Playlist</h2>
              <button
                onClick={() => {
                  setShowPlaylistModal(false);
                  setSelectedCourseForPlaylist(null);
                }}
                className="p-1 hover:bg-slate-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {playlists.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-slate-600 mb-4">You don't have any playlists yet.</p>
                <button
                  onClick={() => setShowNewPlaylistModal(true)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Create Playlist
                </button>
              </div>
            ) : (
              <div>
                <div className="space-y-2 mb-4">
                  {playlists.map((playlist) => {
                    const hasThisCourse = playlistCourseIds
                      .get(playlist.id)
                      ?.has(selectedCourseForPlaylist || '');
                    return (
                      <button
                        key={playlist.id}
                        onClick={() => !hasThisCourse && handleAddToPlaylist(playlist.id)}
                        disabled={hasThisCourse}
                        className={`w-full text-left px-4 py-3 border rounded-lg transition-colors ${
                          hasThisCourse
                            ? 'border-green-300 bg-green-50 text-green-900 cursor-not-allowed'
                            : 'border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{playlist.name}</span>
                          {hasThisCourse && <span className="text-xs">Already added</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setShowNewPlaylistModal(true)}
                  className="w-full px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  New Playlist
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showNewPlaylistModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Create Playlist</h2>
              <button
                onClick={() => {
                  setShowNewPlaylistModal(false);
                  setNewPlaylistName('');
                }}
                className="p-1 hover:bg-slate-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePlaylist} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Playlist Name
                </label>
                <input
                  type="text"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none"
                  placeholder="My Favorite Courses"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowNewPlaylistModal(false);
                    setNewPlaylistName('');
                  }}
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
    </div>
  );
}
