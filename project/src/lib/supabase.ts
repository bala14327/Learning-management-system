import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: 'student' | 'teacher';
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  teacher_id: string;
  created_at: string;
  teacher?: Profile;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  enrolled_at: string;
  overall_grade: number | null;
  course?: Course;
}

export interface Assignment {
  id: string;
  course_id: string;
  title: string;
  description: string;
  deadline: string;
  created_at: string;
  course?: Course;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  text_content: string | null;
  file_url: string | null;
  submitted_at: string;
  assignment?: Assignment;
  student?: Profile;
  grade?: Grade;
}

export interface Grade {
  id: string;
  submission_id: string;
  grade: string;
  percentage: number | null;
  feedback: string | null;
  graded_at: string;
  graded_by: string;
}

export interface Discussion {
  id: string;
  course_id: string;
  user_id: string;
  message: string;
  created_at: string;
  user?: Profile;
}

export interface CourseMaterial {
  id: string;
  course_id: string;
  title: string;
  file_url: string;
  file_type: string;
  uploaded_at: string;
  uploaded_by: string;
}

export interface CourseLike {
  id: string;
  student_id: string;
  course_id: string;
  created_at: string;
}

export interface Playlist {
  id: string;
  student_id: string;
  name: string;
  created_at: string;
}

export interface PlaylistCourse {
  id: string;
  playlist_id: string;
  course_id: string;
  added_at: string;
}

export interface PinnedCourse {
  id: string;
  student_id: string;
  course_id: string;
  pinned_at: string;
}

export const sampleCourses = [
  {
    title: 'Introduction to Software Engineering',
    description: 'Learn the fundamentals of software engineering including design patterns, SOLID principles, and best practices for building scalable applications. Perfect for beginners who want to understand professional software development.',
    duration: '10 weeks',
  },
  {
    title: 'Advanced Data Structures & Algorithms',
    description: 'Master complex data structures and algorithms essential for technical interviews and building efficient software. Covers trees, graphs, dynamic programming, and algorithmic problem-solving techniques.',
    duration: '12 weeks',
  },
  {
    title: 'Full Stack Web Development',
    description: 'Build modern web applications from scratch using React, Node.js, and PostgreSQL. Learn frontend development, backend APIs, database design, and deployment strategies.',
    duration: '16 weeks',
  },
  {
    title: 'Machine Learning Fundamentals',
    description: 'Dive into machine learning with hands-on projects. Learn supervised and unsupervised learning, neural networks, and how to build predictive models using Python and scikit-learn.',
    duration: '14 weeks',
  },
  {
    title: 'Deep Learning with PyTorch',
    description: 'Advanced deep learning course covering CNNs, RNNs, transformers, and GANs. Build state-of-the-art AI models using PyTorch. Includes computer vision and NLP projects.',
    duration: '12 weeks',
  },
  {
    title: 'Natural Language Processing',
    description: 'Learn to process and understand human language with AI. Covers text classification, sentiment analysis, language models, and building chatbots using transformers and BERT.',
    duration: '10 weeks',
  },
  {
    title: 'Computer Vision & Image Processing',
    description: 'Master computer vision techniques for image recognition, object detection, and segmentation. Build real-world applications using OpenCV and deep learning frameworks.',
    duration: '11 weeks',
  },
  {
    title: 'Cloud Computing with AWS',
    description: 'Learn cloud infrastructure, serverless computing, and DevOps practices. Deploy scalable applications using AWS services including EC2, Lambda, S3, and RDS.',
    duration: '8 weeks',
  },
  {
    title: 'Mobile App Development with React Native',
    description: 'Build cross-platform mobile applications for iOS and Android using React Native. Learn mobile UI/UX, navigation, state management, and app deployment.',
    duration: '10 weeks',
  },
  {
    title: 'Database Design & Optimization',
    description: 'Master database design, SQL, indexing, query optimization, and database administration. Learn to build efficient, scalable database systems for enterprise applications.',
    duration: '9 weeks',
  },
  {
    title: 'AI Ethics & Responsible AI',
    description: 'Explore the ethical implications of artificial intelligence. Learn about bias, fairness, transparency, and building responsible AI systems that benefit society.',
    duration: '6 weeks',
  },
  {
    title: 'DevOps & CI/CD Practices',
    description: 'Learn modern DevOps practices including Docker, Kubernetes, Jenkins, and GitLab CI/CD. Automate deployments and maintain reliable production systems.',
    duration: '8 weeks',
  },
];
