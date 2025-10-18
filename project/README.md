# LearnHub LMS - Learning Management System

A comprehensive, production-ready Learning Management System built for modern education. This platform connects students and teachers through courses, assignments, interactive discussions, and real-time grading.

## Team Information

**Project Name:** LearnHub LMS
**Team Members:** [Your Team Name and Members]
**Hackathon:** [Event Name]

## Tech Stack

### Frontend
- **React.js** - Modern UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Vite** - Fast build tool and dev server
- **Lucide React** - Beautiful icon system

### Backend & Database
- **Supabase** - PostgreSQL database with real-time capabilities
- **Supabase Auth** - Secure authentication system
- **Row Level Security** - Database-level security policies

### Deployment
- **Frontend:** Deployed on Vercel/Netlify
- **Database:** Supabase (hosted)
- **Version Control:** Git/GitHub

## Features Implemented

### Bronze Level - Basic Functionality
- User registration and login with email/password
- Role-based authentication (Student/Teacher)
- Secure password encryption and JWT session handling
- Course creation by teachers
- Course browsing and viewing by students

### Silver Level - Intermediate Functionality
- Student course enrollment system
- "My Courses" view for enrolled students
- Teacher view of enrolled students per course

### Gold Level - Advanced Functionality
- Assignment creation with title, description, and deadlines
- Assignment submission with text and file URL support
- Teacher dashboard to view all submissions
- Student view of their submissions

### Platinum Level - Expert Functionality
- Complete grading system with letter grades and percentages
- Teacher feedback on submissions
- Automatic calculation of overall course grades
- Student grade and feedback viewing

### Bonus Features
- **Discussion Forums:** Real-time course discussions
- **Course Materials:** Document upload and sharing
- **Modern UI/UX:** Clean, responsive design
- **Dashboard Analytics:** Quick stats overview
- **Profile Management:** User profile editing

## Database Schema

### Tables
1. **profiles** - Extended user information (name, email, role)
2. **courses** - Course details (title, description, duration, teacher)
3. **enrollments** - Student-course relationships with grades
4. **assignments** - Course assignments with deadlines
5. **submissions** - Student assignment submissions
6. **grades** - Assignment grades with feedback
7. **discussions** - Course forum messages
8. **course_materials** - Uploaded learning materials

### Security
- Row Level Security (RLS) enabled on all tables
- Authentication-based access control
- Role-based permissions (student/teacher)
- Secure data isolation between users

## Pages & Routes

1. **Landing Page** - Marketing page with feature overview
2. **Login/Register** - Authentication pages
3. **Dashboard** - Role-based overview (teacher/student)
4. **Courses Page** - Browse, create, and enroll in courses
5. **Course Detail** - View course with tabs for:
   - Assignments
   - Discussions
   - Materials
   - Students (teacher only)
6. **Assignments Page** - View and submit assignments
7. **Grades Page** - Grade submissions (teacher) or view grades (student)
8. **Profile Page** - Edit user information

## Installation & Setup

### Prerequisites
- Node.js 18+ installed
- Supabase account and project

### Environment Variables
Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

### Frontend (Vercel)
1. Connect GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Database (Supabase)
- Already configured and hosted
- Migrations applied automatically
- RLS policies active

## Usage Guide

### For Teachers
1. Register with "Teacher" role
2. Create courses from dashboard
3. Add assignments with deadlines
4. Upload course materials
5. View and grade student submissions
6. Monitor student progress
7. Participate in course discussions

### For Students
1. Register with "Student" role
2. Browse available courses
3. Enroll in courses
4. View assignments and deadlines
5. Submit assignments with text/files
6. View grades and feedback
7. Download course materials
8. Participate in discussions

## Key Highlights

- **Production Ready** - Clean code, proper error handling, loading states
- **Secure** - RLS policies, authentication required, role-based access
- **Responsive** - Works on mobile, tablet, and desktop
- **Modern Design** - Professional UI with smooth animations
- **Type Safe** - Full TypeScript implementation
- **Scalable** - Modular architecture, easy to extend

## Future Enhancements

- Email notifications for assignments and grades
- Real-time updates using Supabase subscriptions
- File upload to Supabase Storage
- Video conferencing integration
- Quiz and test functionality
- Certificate generation
- Mobile app version

## License

MIT License - Free to use and modify

## Links

- **Live Demo:** [Your Deployment URL]
- **GitHub Repository:** [Your Repo URL]
- **Documentation:** This README

---

Built with care for education technology.
