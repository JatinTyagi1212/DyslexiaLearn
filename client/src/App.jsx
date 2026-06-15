import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import StudentLayout from './pages/student/StudentLayout.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import GamesHub from './pages/student/GamesHub.jsx';
import PhonicsBlender from './pages/student/games/PhonicsBlender.jsx';
import WordTracker from './pages/student/games/WordTracker.jsx';
import SpellingMemory from './pages/student/games/SpellingMemory.jsx';
import ReadingFluency from './pages/student/games/ReadingFluency.jsx';
import VideoLessons from './pages/student/VideoLessons.jsx';
import VideoPlayer from './pages/student/VideoPlayer.jsx';
import Leaderboard from './pages/student/Leaderboard.jsx';
import LiveClass from './pages/student/LiveClass.jsx';
import TeacherLayout from './pages/teacher/TeacherLayout.jsx';
import TeacherDashboard from './pages/teacher/TeacherDashboard.jsx';
import StudentManager from './pages/teacher/StudentManager.jsx';
import LiveClassScheduler from './pages/teacher/LiveClassScheduler.jsx';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Student Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute role="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="games" element={<GamesHub />} />
          <Route path="games/phonics-blender" element={<PhonicsBlender />} />
          <Route path="games/word-tracker" element={<WordTracker />} />
          <Route path="games/spelling-memory" element={<SpellingMemory />} />
          <Route path="games/reading-fluency" element={<ReadingFluency />} />
          <Route path="lessons" element={<VideoLessons />} />
          <Route path="lessons/:id" element={<VideoPlayer />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="live" element={<LiveClass />} />
        </Route>

        {/* Teacher Routes */}
        <Route
          path="/teacher"
          element={
            <ProtectedRoute role="teacher">
              <TeacherLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<TeacherDashboard />} />
          <Route path="students" element={<StudentManager />} />
          <Route path="students/:id" element={<StudentManager />} />
          <Route path="schedule" element={<LiveClassScheduler />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
