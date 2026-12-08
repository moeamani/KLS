// Everything behind /login, /me, /examiner, /author and /admin, loaded on first visit so the
// landing page and the exam never download the dashboards.
export { DashLayout } from '@/features/dash/Shell';
export { LoginPage } from './Login';
export { CandidateExams, CandidateHome, CandidateResults } from './Candidate';
export { ExaminerHome, ExaminerSpeaking, ExaminerSpeakingGrade, ExaminerWriting, ExaminerWritingGrade } from './Examiner';
export { AuthorEditor, AuthorHome, AuthorTests } from './Author';
export { AdminBookings, AdminCandidates, AdminHome, AdminSessions, AdminSettings, AdminTeam } from './Admin';
