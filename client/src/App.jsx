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
import EducatorDashboard from './pages/teacher/EducatorDashboard.jsx';
import { SensoryProvider } from './context/SensoryContext.jsx';
import DeepSeaSpelling from './pages/student/games/DeepSeaSpelling.jsx';
import ParentLayout from './pages/parent/ParentLayout.jsx';
import ParentDashboard from './pages/parent/ParentDashboard.jsx';
import AIReport from './pages/parent/AIReport.jsx';
import CountingFun from './pages/student/games/CountingFun.jsx';
import WaterCycle from './pages/student/games/WaterCycle.jsx';
import LetterFormation from './pages/student/games/LetterFormation.jsx';
import WordFruits from './pages/student/games/WordFruits.jsx';
import CalmingBreath from './pages/student/games/CalmingBreath.jsx';
import BubbleGame from './pages/student/games/BubbleGame.jsx';
import MyClass from './pages/student/MyClass.jsx';
import ComingSoon from './pages/student/games/ComingSoon.jsx';

function App() {
  return (
    <AuthProvider>
      <SensoryProvider>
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
          <Route path="games/deep-sea-spelling" element={<DeepSeaSpelling />} />
          <Route path="games/counting-fun" element={<CountingFun />} />
          <Route path="games/water-cycle" element={<WaterCycle />} />
          <Route path="games/letter-formation" element={<LetterFormation />} />
          <Route path="games/word-fruits" element={<WordFruits />} />
          <Route path="games/calming-breath" element={<CalmingBreath />} />
          <Route path="games/bubble-pop"     element={<BubbleGame />} />
          {/* Catch-all for class-specific games not yet built */}
          <Route path="games/:gameId" element={<ComingSoon />} />
          <Route path="class" element={<MyClass />} />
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
          <Route path="educator" element={<EducatorDashboard />} />
        </Route>

        {/* Parent Routes */}
        <Route
          path="/parent"
          element={
            <ProtectedRoute role="parent">
              <ParentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ParentDashboard />} />
          <Route path="report" element={<AIReport />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </SensoryProvider>
    </AuthProvider>
  );
}

export default App;
