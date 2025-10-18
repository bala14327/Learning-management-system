/*
  # Add Student Features Tables

  ## New Tables

  ### 1. course_likes
  Track which courses students have liked
  - `id` (uuid, primary key)
  - `student_id` (uuid) - References profiles.id
  - `course_id` (uuid) - References courses.id
  - `created_at` (timestamptz)

  ### 2. playlists
  Student-created playlists to organize courses
  - `id` (uuid, primary key)
  - `student_id` (uuid) - References profiles.id
  - `name` (text) - Playlist name
  - `created_at` (timestamptz)

  ### 3. playlist_courses
  Courses saved to playlists
  - `id` (uuid, primary key)
  - `playlist_id` (uuid) - References playlists.id
  - `course_id` (uuid) - References courses.id
  - `added_at` (timestamptz)

  ### 4. pinned_courses
  Courses pinned to student's home dashboard
  - `id` (uuid, primary key)
  - `student_id` (uuid) - References profiles.id
  - `course_id` (uuid) - References courses.id
  - `pinned_at` (timestamptz)

  ## Security
  - All tables have RLS enabled
  - Students can only access their own likes, playlists, and pins
*/

-- Create course_likes table
CREATE TABLE IF NOT EXISTS course_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, course_id)
);

ALTER TABLE course_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own likes"
  ON course_likes FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Students can like courses"
  ON course_likes FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

CREATE POLICY "Students can unlike courses"
  ON course_likes FOR DELETE
  TO authenticated
  USING (student_id = auth.uid());

-- Create playlists table
CREATE TABLE IF NOT EXISTS playlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own playlists"
  ON playlists FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Students can create playlists"
  ON playlists FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

CREATE POLICY "Students can update own playlists"
  ON playlists FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can delete own playlists"
  ON playlists FOR DELETE
  TO authenticated
  USING (student_id = auth.uid());

-- Create playlist_courses table
CREATE TABLE IF NOT EXISTS playlist_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  playlist_id uuid NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  added_at timestamptz DEFAULT now(),
  UNIQUE(playlist_id, course_id)
);

ALTER TABLE playlist_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own playlist courses"
  ON playlist_courses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM playlists
      WHERE playlists.id = playlist_courses.playlist_id
      AND playlists.student_id = auth.uid()
    )
  );

CREATE POLICY "Students can add to own playlists"
  ON playlist_courses FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM playlists
      WHERE playlists.id = playlist_id
      AND playlists.student_id = auth.uid()
    )
  );

CREATE POLICY "Students can remove from own playlists"
  ON playlist_courses FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM playlists
      WHERE playlists.id = playlist_courses.playlist_id
      AND playlists.student_id = auth.uid()
    )
  );

-- Create pinned_courses table
CREATE TABLE IF NOT EXISTS pinned_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  pinned_at timestamptz DEFAULT now(),
  UNIQUE(student_id, course_id)
);

ALTER TABLE pinned_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own pinned courses"
  ON pinned_courses FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Students can pin courses"
  ON pinned_courses FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

CREATE POLICY "Students can unpin courses"
  ON pinned_courses FOR DELETE
  TO authenticated
  USING (student_id = auth.uid());

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_course_likes_student ON course_likes(student_id);
CREATE INDEX IF NOT EXISTS idx_course_likes_course ON course_likes(course_id);
CREATE INDEX IF NOT EXISTS idx_playlists_student ON playlists(student_id);
CREATE INDEX IF NOT EXISTS idx_playlist_courses_playlist ON playlist_courses(playlist_id);
CREATE INDEX IF NOT EXISTS idx_pinned_courses_student ON pinned_courses(student_id);