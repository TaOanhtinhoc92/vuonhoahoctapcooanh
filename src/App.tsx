import React, { useState, useEffect } from 'react';
import { AppState, Student, SchoolClass, WeeklyLesson, QuizSubmission, FlowerStage } from './types';
import { loadAppState, saveAppState, clearQuizProgress } from './utils/storage';
import { sound } from './utils/audio';
import { FlowerPot } from './components/FlowerPot';
import { StudentQuiz } from './components/StudentQuiz';
import { ClassGarden } from './components/ClassGarden';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { buildStandaloneOfflineHtml } from './utils/generateSingleHtml';
import { useCloudSync } from './hooks/useCloudSync';
import { pushSubmissionToCloud, deleteSubmissionFromCloud, fetchTeacherPasswordFromCloud } from './firebase';
import { calculateStudentFlowerProgress, getStudentSemesterFlowerProgress } from './utils/flowerProgress';
import { GardenBackground } from './components/GardenBackground';
import { isLessonOpenForStudent, DEFAULT_WEEK_ACCESS_CONFIG } from './utils/weekAccess';
import {
  Flower2,
  Sparkles,
  Volume2,
  VolumeX,
  Lock,
  LogOut,
  Download,
  BookOpen,
  Calendar,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Home,
  Cloud,
  Sprout,
  X,
  Star,
  RotateCcw,
  Bell,
} from 'lucide-react';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [isTeacherMode, setIsTeacherMode] = useState(false);

  // Cloud Real-Time Online Multi-Device Synchronisation
  const { isCloudConnected, isSyncing, lastSyncTime, handleForceSyncToCloud } = useCloudSync(appState, setAppState);

  // Student navigation tabs: 'pot' | 'quiz' | 'garden'
  const [studentTab, setStudentTab] = useState<'pot' | 'quiz' | 'garden'>('pot');
  const [selectedLessonForQuiz, setSelectedLessonForQuiz] = useState<WeeklyLesson | null>(null);
  const [studentViewingSemester, setStudentViewingSemester] = useState<1 | 2>(1);
  const [studentSubjectFilter, setStudentSubjectFilter] = useState<string>('all');
  const [lockedWeekModal, setLockedWeekModal] = useState<{
    isOpen: boolean;
    lesson: WeeklyLesson;
    reason: string;
    isPrerequisiteBlocked?: boolean;
    prerequisiteWeek?: number;
    prerequisiteScore?: number;
  } | null>(null);
  const [dismissedReminderWeeks, setDismissedReminderWeeks] = useState<number[]>([]);

  const currentWeekAccessConfig = appState.weekAccessConfig || appState.settings?.weekAccessConfig || DEFAULT_WEEK_ACCESS_CONFIG;

  const handleStudentSelectLesson = (lesson: WeeklyLesson) => {
    const studentContext = currentStudent
      ? {
          studentId: currentStudent.id,
          submissions: appState.submissions,
          activeSemester: studentViewingSemester,
        }
      : undefined;

    const status = isLessonOpenForStudent(lesson, currentWeekAccessConfig, studentContext);
    const existingSub = appState.submissions.find(
      s => s.studentId === currentStudent?.id && s.lessonId === lesson.id
    );

    // If locked and either no submission OR blocked by prerequisite requirement
    if (!status.isOpen && (!existingSub || status.isPrerequisiteBlocked)) {
      sound.playPop();
      setLockedWeekModal({
        isOpen: true,
        lesson,
        reason: status.reason || currentWeekAccessConfig.lockMessage || 'Cô giáo chưa mở bài kiểm tra cho tuần này. Em hãy làm đúng bài tuần cô đã dặn nhé!',
        isPrerequisiteBlocked: status.isPrerequisiteBlocked,
        prerequisiteWeek: status.prerequisiteWeek,
        prerequisiteScore: status.prerequisiteScore,
      });
      return;
    }

    setSelectedLessonForQuiz(lesson);
    setStudentTab('quiz');
  };

  // Student re-takes a quiz (specifically allowed for scores under 5 to unlock the next week)
  const handleRetakeQuiz = (lessonId: string) => {
    if (!currentStudent) return;
    const subToReopen = appState.submissions.find(
      s => s.studentId === currentStudent.id && s.lessonId === lessonId
    );

    // 1. Remove submission from state
    setAppState(prev => ({
      ...prev,
      submissions: prev.submissions.filter(
        s => !(s.studentId === currentStudent.id && s.lessonId === lessonId)
      ),
    }));

    // 2. Delete from cloud so all devices see the retake state in real time
    if (subToReopen) {
      deleteSubmissionFromCloud(subToReopen.id).catch(e => console.warn('Cloud delete error:', e));
    }

    // 3. Clear local temporary saved answers
    clearQuizProgress(currentStudent.id, lessonId);

    // 4. Set target lesson to quiz
    const targetLesson = appState.lessons.find(l => l.id === lessonId);
    if (targetLesson) {
      setSelectedLessonForQuiz(targetLesson);
      setStudentTab('quiz');
    }

    handleAddAuditLog(
      'Học sinh làm lại bài',
      `${currentStudent.name} làm lại bài Tuần ${subToReopen?.week || targetLesson?.week} để cải thiện điểm số (điểm trước: ${subToReopen?.score}đ)`
    );
  };

  // Login inputs
  const [loginClassId, setLoginClassId] = useState<string>(appState.classes[0]?.id || 'c3a1');
  const [loginName, setLoginName] = useState('');
  const [loginPassword, setLoginPassword] = useState('123');
  const [loginError, setLoginError] = useState('');

  // Teacher Login Modal
  const [showTeacherAuthModal, setShowTeacherAuthModal] = useState(false);
  const [teacherPassInput, setTeacherPassInput] = useState('');
  const [teacherAuthError, setTeacherAuthError] = useState('');
  const [isVerifyingTeacherPass, setIsVerifyingTeacherPass] = useState(false);

  // Audio mute state
  const [isMuted, setIsMuted] = useState(!appState.settings.soundEnabled);

  // Save state on changes
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    sound.setMuted(nextMuted);
    setAppState(prev => ({
      ...prev,
      settings: { ...prev.settings, soundEnabled: !nextMuted },
    }));
  };

  const handleAddAuditLog = (action: string, details: string) => {
    const newLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      action,
      details,
    };
    setAppState(prev => ({
      ...prev,
      auditLogs: [newLog, ...prev.auditLogs],
    }));
  };

  // Student Login with whitespace normalization
  const handleStudentLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const normInput = loginName.replace(/\s+/g, ' ').trim().toLowerCase();
    if (!normInput) {
      setLoginError('Vui lòng nhập họ và tên của em.');
      return;
    }

    // Find student in selected class
    const found = appState.students.find(
      s => s.classId === loginClassId && s.name.replace(/\s+/g, ' ').trim().toLowerCase() === normInput
    );

    if (!found) {
      setLoginError('Không tìm thấy học sinh này trong danh sách của lớp. Em hãy kiểm tra lại họ tên hoặc lớp học nhé!');
      return;
    }

    const expectedPass = found.password || '123';
    if (loginPassword.trim() !== expectedPass) {
      setLoginError('Mật khẩu chưa đúng (Mật khẩu mặc định là 123).');
      return;
    }

    // Success login
    sound.playSuccess();
    setCurrentStudent(found);
    const activeSem: 1 | 2 = (found.activeSemester ?? (found.semester2Reset ? 2 : 1));
    setStudentViewingSemester(activeSem);
    setStudentTab('pot');
    setLoginName('');
  };

  const handleLogout = () => {
    setCurrentStudent(null);
    setIsTeacherMode(false);
    setSelectedLessonForQuiz(null);
    setStudentTab('pot');
  };

  const handleOpenTeacherModal = () => {
    setTeacherPassInput('');
    setTeacherAuthError('');
    setShowTeacherAuthModal(true);
    // Background refresh cloud password
    fetchTeacherPasswordFromCloud()
      .then(cloudPass => {
        if (cloudPass && cloudPass !== appState.teacherPasswordHash) {
          setAppState(prev => ({ ...prev, teacherPasswordHash: cloudPass }));
        }
      })
      .catch(() => {});
  };

  // Teacher Authentication with Real-Time Cloud Synchronization
  const handleVerifyTeacherPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherAuthError('');
    const inputPass = teacherPassInput.trim();
    if (!inputPass) {
      setTeacherAuthError('Vui lòng nhập mật khẩu giáo viên.');
      return;
    }

    setIsVerifyingTeacherPass(true);
    let targetPass = appState.teacherPasswordHash || 'cooanh2026';

    try {
      // Ensure verification against the newest cloud password in case another browser recently changed it
      const cloudPass = await fetchTeacherPasswordFromCloud();
      if (cloudPass) {
        targetPass = cloudPass;
        if (appState.teacherPasswordHash !== cloudPass) {
          setAppState(prev => ({ ...prev, teacherPasswordHash: cloudPass }));
        }
      }
    } catch (err) {
      console.warn('Direct cloud password verification check warning:', err);
    } finally {
      setIsVerifyingTeacherPass(false);
    }

    if (inputPass === targetPass) {
      sound.playSuccess();
      setIsTeacherMode(true);
      setShowTeacherAuthModal(false);
      setTeacherPassInput('');
      setCurrentStudent(null);
    } else {
      sound.playPop();
      setTeacherAuthError('Mật khẩu giáo viên chưa chính xác!');
    }
  };

  // Student finishes quiz
  const handleFinishQuiz = (newSub: QuizSubmission, nextStage: FlowerStage) => {
    // Add or update submission in local appState (avoid duplicate submission for same lesson)
    setAppState(prev => ({
      ...prev,
      submissions: [
        ...prev.submissions.filter(s => !(s.studentId === newSub.studentId && s.lessonId === newSub.lessonId)),
        newSub,
      ],
    }));

    // Immediately push to Firebase Firestore Cloud
    pushSubmissionToCloud(newSub).catch(e => console.warn('Cloud sync error:', e));

    handleAddAuditLog(
      'Học sinh nộp bài',
      `${newSub.studentName} (${newSub.className}) nộp bài Tuần ${newSub.week}: ${newSub.score} điểm - Giai đoạn ${nextStage}/15 ${newSub.isWilted ? '(Héo cần chăm sóc)' : '(Tươi tốt)'}`
    );
  };

  // Get current student's latest flower stage & stats for active viewing semester
  const getStudentFlowerStats = (semOverride?: 1 | 2) => {
    if (!currentStudent) {
      return { stage: 1 as FlowerStage, count: 0, isWilted: false, stageTitle: '', stageDesc: '', semester: 1 };
    }
    const sem = semOverride ?? studentViewingSemester;
    const progress = getStudentSemesterFlowerProgress(currentStudent, appState.submissions, sem);
    const mySubs = appState.submissions.filter(
      s => s.studentId === currentStudent.id && (sem === 2 ? s.week >= 19 : s.week < 19)
    );
    return {
      stage: progress.stage,
      count: mySubs.length,
      isWilted: progress.isWilted,
      stageTitle: progress.stageTitle,
      stageDesc: progress.stageDesc,
      semester: sem,
    };
  };

  // Class for current student
  const currentStudentClass = currentStudent
    ? appState.classes.find(c => c.id === currentStudent.classId) || appState.classes[0]
    : null;

  // Gentle reminder logic: 3+ days elapsed since active week started and student hasn't submitted quiz
  const targetActiveWeek = currentWeekAccessConfig.currentActiveWeek;
  const activeWeekLesson = currentStudent
    ? appState.lessons.find(
        l => l.grade === currentStudent.grade && l.week === targetActiveWeek
      ) || appState.lessons.find(l => l.week === targetActiveWeek)
    : undefined;

  const hasSubmittedActiveWeek = currentStudent
    ? appState.submissions.some(
        s => s.studentId === currentStudent.id && s.week === targetActiveWeek
      )
    : true;

  const weekStartDateStr =
    currentWeekAccessConfig.currentActiveWeekStartDate ||
    activeWeekLesson?.quizConfig?.openDate ||
    '2026-11-01';

  const daysSinceWeekStarted = Math.max(
    0,
    Math.floor((Date.now() - new Date(weekStartDateStr).getTime()) / (1000 * 60 * 60 * 24))
  );

  const shouldShowGentleReminder =
    Boolean(currentStudent) &&
    !hasSubmittedActiveWeek &&
    daysSinceWeekStarted >= 3 &&
    !dismissedReminderWeeks.includes(targetActiveWeek) &&
    studentTab !== 'quiz';

  // Standalone offline HTML download helper
  const handleDownloadStandaloneHtml = () => {
    const html = buildStandaloneOfflineHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vuon_hoa_hoc_tap.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden text-slate-800">
      {/* Cheerful Animated Garden Background for Elementary Students */}
      <GardenBackground />

      {/* Top Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-emerald-100 sticky top-0 z-40 px-4 md:px-8 py-3.5 shadow-xs relative">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand Wordmark (Anti-Slop Single Text Contract) */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-xs">
              <Flower2 className="w-5 h-5 fill-yellow-200 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base md:text-lg text-emerald-800 tracking-tight block">
                VƯỜN HOA HỌC TẬP
              </span>
              <span className="text-[11px] text-slate-500 block leading-none">
                Cô Oanh Tin học • Trường Tiểu học Chi Lăng
              </span>
            </div>
          </div>

          {/* Action Zone */}
          <div className="flex items-center gap-2">
            {/* Real-time Cloud Status */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                isCloudConnected
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
              title={
                isCloudConnected
                  ? `Đám mây trực tuyến: Đã kết nối. Lần đồng bộ gần nhất: ${lastSyncTime || 'vừa xong'}`
                  : 'Đang kết nối đám mây trực tuyến...'
              }
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isSyncing
                    ? 'bg-sky-500 animate-ping'
                    : isCloudConnected
                    ? 'bg-emerald-500 animate-pulse'
                    : 'bg-amber-500'
                }`}
              />
              <span className="hidden sm:inline">
                {isSyncing
                  ? 'Đang đồng bộ...'
                  : isCloudConnected
                  ? 'Đám mây online'
                  : 'Đang kết nối...'}
              </span>
            </div>

            {/* Sound toggle */}
            <button
              onClick={handleToggleSound}
              className="p-2 rounded-xl text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
              title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            </button>

            {/* Offline single file download shortcut */}
            <button
              onClick={handleDownloadStandaloneHtml}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200 transition-colors"
              title="Tải trọn bộ file HTML chạy offline không cần mạng"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tải file HTML offline</span>
            </button>

            {/* If Teacher Mode */}
            {isTeacherMode ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 hidden sm:inline">
                  Giáo viên: Cô Oanh
                </span>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Thoát</span>
                </button>
              </div>
            ) : currentStudent ? (
              <div className="flex items-center gap-2">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-slate-800 leading-tight">
                    {currentStudent.name}
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold leading-tight">
                    Lớp {currentStudentClass?.name}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1 border border-amber-200"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleOpenTeacherModal}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>Dành cho giáo viên</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 relative z-10">
        {/* VIEW 1: TEACHER DASHBOARD */}
        {isTeacherMode ? (
          <TeacherDashboard
            appState={appState}
            onUpdateState={setAppState}
            onExitTeacherMode={() => setIsTeacherMode(false)}
            onAddAuditLog={handleAddAuditLog}
            isCloudConnected={isCloudConnected}
            onForceSyncCloud={handleForceSyncToCloud}
          />
        ) : currentStudent ? (
          /* VIEW 2: STUDENT PORTAL */
          <div className="space-y-6">
            {/* Student Hero Greeting */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-emerald-100 text-xs font-semibold mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                    <span>Chào mừng em trở lại vườn hoa!</span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                    {currentStudent.name}
                  </h1>
                  <p className="text-xs md:text-sm text-emerald-100 mt-1">
                    Học sinh Lớp {currentStudentClass?.name} • Khối {currentStudent.grade}
                  </p>
                </div>

                {/* Sub-Navigation Buttons for Student */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      setStudentTab('pot');
                      setSelectedLessonForQuiz(null);
                    }}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      studentTab === 'pot'
                        ? 'bg-white text-emerald-800 shadow-sm'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    <Flower2 className="w-4 h-4" />
                    <span>Chậu hoa của em</span>
                  </button>

                  <button
                    onClick={() => {
                      setStudentTab('quiz');
                      // Pick first active week lesson for this grade
                      const target = appState.lessons.find(
                        l => l.grade === currentStudent.grade && l.week === 1
                      ) || appState.lessons[0];
                      setSelectedLessonForQuiz(target);
                    }}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      studentTab === 'quiz'
                        ? 'bg-white text-emerald-800 shadow-sm'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Làm bài tập tuần</span>
                  </button>

                  <button
                    onClick={() => {
                      setStudentTab('garden');
                      setSelectedLessonForQuiz(null);
                    }}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      studentTab === 'garden'
                        ? 'bg-white text-emerald-800 shadow-sm'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span>Vườn hoa cả lớp</span>
                  </button>
                </div>
              </div>
            </div>

            {/* TAB 1: MY FLOWER POT */}
            {studentTab === 'pot' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Flower Canvas Card */}
                <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-xs border border-emerald-100 flex flex-col items-center justify-center min-h-[440px]">
                  {/* Top Bar with Semester Tabs */}
                  <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-3 px-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-emerald-800 uppercase tracking-wider">
                        Chậu hoa tri thức cá nhân
                      </span>

                      {/* If teacher activated HK2 reset, allow student to view HK1 or HK2 */}
                      {currentStudent.semester2Reset && (
                        <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-xl text-[11px] font-bold">
                          <button
                            type="button"
                            onClick={() => setStudentViewingSemester(1)}
                            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                              studentViewingSemester === 1
                                ? 'bg-white text-purple-800 shadow-xs'
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                          >
                            🌸 Học kì 1
                          </button>
                          <button
                            type="button"
                            onClick={() => setStudentViewingSemester(2)}
                            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                              studentViewingSemester === 2
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                          >
                            🌱 Học kì 2 (Đang chăm sóc)
                          </button>
                        </div>
                      )}
                    </div>

                    <span className="font-mono">
                      Tiến độ {studentViewingSemester === 1 ? 'HK1' : 'HK2'}:{' '}
                      <strong className="text-emerald-700">{getStudentFlowerStats().count}</strong>/
                      {studentViewingSemester === 1 ? 18 : 17} tuần
                    </span>
                  </div>

                  {/* Encouragement Banner when in Semester 2 */}
                  {currentStudent.semester2Reset && studentViewingSemester === 2 && (
                    <div className="w-full mb-3 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-900 animate-in fade-in">
                      <Sprout className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <strong>Chậu hoa Học kì 2 đã sẵn sàng!</strong> Cô giáo đã tải lại chậu hoa ban đầu cho em. Hãy hoàn thành các bài học từ Tuần 19 đến Tuần 35 để nuôi hạt mầm lớn lên nhé!
                      </div>
                    </div>
                  )}

                  <FlowerPot
                    stage={getStudentFlowerStats().stage}
                    isWilted={getStudentFlowerStats().isWilted}
                    studentName={currentStudent.name}
                    className={`Lớp ${currentStudentClass?.name || ''}`}
                    flowerColor={currentStudent.flowerColor}
                    completedWeeksCount={getStudentFlowerStats().count}
                    totalWeeks={studentViewingSemester === 1 ? 18 : 17}
                    interactiveWatering={true}
                    size="lg"
                  />

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        const startWeek = studentViewingSemester === 2 ? 19 : 1;
                        const studentCtx = {
                          studentId: currentStudent.id,
                          submissions: appState.submissions,
                          activeSemester: studentViewingSemester,
                        };

                        // Check if student has any week with score < 5 in this semester that requires retake first
                        const needRetakeSub = appState.submissions
                          .filter(s => s.studentId === currentStudent.id && (studentViewingSemester === 2 ? s.week >= 19 : s.week < 19) && s.score < 5)
                          .sort((a, b) => a.week - b.week)[0];

                        if (needRetakeSub) {
                          const retakeLesson = appState.lessons.find(
                            l => l.grade === currentStudent.grade && l.week === needRetakeSub.week
                          );
                          if (retakeLesson) {
                            handleStudentSelectLesson(retakeLesson);
                            return;
                          }
                        }

                        const activeW = currentWeekAccessConfig.currentActiveWeek || 1;
                        // Prioritize active target week lesson if open and not passed
                        let target = appState.lessons.find(
                          l =>
                            l.grade === currentStudent.grade &&
                            l.week === activeW &&
                            (studentViewingSemester === 2 ? l.week >= 19 : l.week < 19) &&
                            !appState.submissions.some(s => s.studentId === currentStudent.id && s.lessonId === l.id && s.score >= 5) &&
                            isLessonOpenForStudent(l, currentWeekAccessConfig, studentCtx).isOpen
                        );
                        // If not found, find first open lesson for this semester not passed yet
                        if (!target) {
                          target = appState.lessons.find(
                            l =>
                              l.grade === currentStudent.grade &&
                              (studentViewingSemester === 2 ? l.week >= 19 : l.week < 19) &&
                              isLessonOpenForStudent(l, currentWeekAccessConfig, studentCtx).isOpen &&
                              !appState.submissions.some(s => s.studentId === currentStudent.id && s.lessonId === l.id && s.score >= 5)
                          );
                        }
                        // Fallback to active week lesson or first lesson
                        if (!target) {
                          target =
                            appState.lessons.find(l => l.grade === currentStudent.grade && l.week === activeW) ||
                            appState.lessons.find(l => l.grade === currentStudent.grade && (studentViewingSemester === 2 ? l.week >= 19 : l.week < 19)) ||
                            appState.lessons[0];
                        }
                        handleStudentSelectLesson(target);
                      }}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-2xl text-xs md:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>
                        {studentViewingSemester === 2
                          ? `Làm bài Tuần mới (HK2 • Tuần ${currentWeekAccessConfig.currentActiveWeek || 19})`
                          : `Làm bài Tuần ${currentWeekAccessConfig.currentActiveWeek || 1} cô dặn để hoa nở`}
                      </span>
                    </button>

                    <button
                      onClick={() => setStudentTab('garden')}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Flower2 className="w-4 h-4 text-emerald-600" />
                      <span>Xem vườn hoa các bạn</span>
                    </button>
                  </div>
                </div>

                {/* Sidebar: Progress & Recent Submissions */}
                <div className="space-y-4">
                  <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 shadow-xs border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-emerald-600" />
                        <span>Hành trình {studentViewingSemester === 1 ? 'Học kì 1' : 'Học kì 2'}</span>
                      </h3>
                      {currentStudent.semester2Reset && (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {studentViewingSemester === 1 ? 'Tuần 1 - 18' : 'Tuần 19 - 35'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed mb-3">
                      {studentViewingSemester === 2
                        ? 'Mỗi tuần hoàn thành tốt bài trắc nghiệm Học kì 2, chậu hoa của em sẽ vươn cao mầm xanh và trổ hoa rực rỡ qua 15 giai đoạn!'
                        : 'Mỗi tuần hoàn thành tốt bài trắc nghiệm, chậu hoa của em sẽ vươn cao thêm tán lá hoặc bung nở sắc màu rực rỡ!'}
                    </p>

                    {/* Subject Filter for Student if multiple subjects exist */}
                    {(appState.subjects && appState.subjects.length > 1) && (
                      <div className="flex flex-wrap items-center gap-1 mb-3 p-1 bg-slate-100 rounded-xl text-[11px]">
                        <button
                          type="button"
                          onClick={() => setStudentSubjectFilter('all')}
                          className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer ${
                            studentSubjectFilter === 'all'
                              ? 'bg-white text-emerald-800 shadow-2xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Tất cả môn
                        </button>
                        {appState.subjects.map(subj => (
                          <button
                            key={subj}
                            type="button"
                            onClick={() => setStudentSubjectFilter(subj)}
                            className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer ${
                              studentSubjectFilter === subj
                                ? 'bg-white text-emerald-800 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            {subj}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Notice about active focus week */}
                    <div className="mb-3 p-2 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-2 text-[11px] text-amber-900">
                      <span className="font-semibold flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-400" />
                        Tuần trọng tâm cô dặn:
                      </span>
                      <span className="font-black bg-amber-500 text-white px-2 py-0.5 rounded-md">
                        Tuần {currentWeekAccessConfig.currentActiveWeek}
                      </span>
                    </div>

                    {/* Weekly lessons list selector for student */}
                    <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                      {appState.lessons
                        .filter(
                          l =>
                            l.grade === currentStudent.grade &&
                            (studentViewingSemester === 2 ? l.week >= 19 : l.week < 19) &&
                            (studentSubjectFilter === 'all' || l.subject === studentSubjectFilter)
                        )
                        .map(lesson => {
                          const sub = appState.submissions.find(
                            s => s.studentId === currentStudent.id && s.lessonId === lesson.id
                          );
                          const studentCtx = {
                            studentId: currentStudent.id,
                            submissions: appState.submissions,
                            activeSemester: studentViewingSemester,
                          };
                          const access = isLessonOpenForStudent(lesson, currentWeekAccessConfig, studentCtx);
                          const isTargetActive = lesson.week === currentWeekAccessConfig.currentActiveWeek;
                          const isPrerequisiteBlocked = !access.isOpen && access.isPrerequisiteBlocked;
                          const isLocked = !access.isOpen && (!sub || isPrerequisiteBlocked);

                          return (
                            <button
                              key={lesson.id}
                              onClick={() => handleStudentSelectLesson(lesson)}
                              className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between text-xs transition-all cursor-pointer ${
                                isPrerequisiteBlocked
                                  ? 'bg-rose-50/80 border-rose-300 text-rose-950 hover:border-rose-400'
                                  : isLocked
                                  ? 'bg-slate-100/70 border-dashed border-slate-300 text-slate-500 hover:border-amber-300'
                                  : isTargetActive
                                  ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-200 text-amber-950 shadow-xs'
                                  : sub
                                  ? sub.score >= 5
                                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                                    : 'bg-rose-50/70 border-rose-200 text-rose-900'
                                  : 'bg-slate-50 border-slate-200 hover:border-emerald-300'
                              }`}
                            >
                              <div className="flex-1 min-w-0 pr-2">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-extrabold text-[11px] truncate">
                                    Tuần {lesson.week}: {lesson.title}
                                  </span>
                                  {isTargetActive && (
                                    <span className="text-[9px] bg-amber-500 text-white font-black px-1.5 py-0.2 rounded-full inline-flex items-center gap-0.5">
                                      ⭐ Cô dặn
                                    </span>
                                  )}
                                  {isPrerequisiteBlocked ? (
                                    <span className="text-[9px] bg-rose-200 text-rose-800 font-extrabold px-1.5 py-0.2 rounded-full inline-flex items-center gap-0.5">
                                      <Lock className="w-2.5 h-2.5" /> Chưa đạt T{access.prerequisiteWeek} (&lt;5đ)
                                    </span>
                                  ) : isLocked ? (
                                    <span className="text-[9px] bg-slate-200 text-slate-600 font-bold px-1.5 py-0.2 rounded-full inline-flex items-center gap-0.5">
                                      <Lock className="w-2.5 h-2.5" /> Đang khóa
                                    </span>
                                  ) : null}
                                </div>
                                <span className="text-[10px] text-slate-400 block mt-0.5">
                                  {lesson.subject} • {lesson.questions?.length || 0} câu
                                </span>
                              </div>

                              <div className="shrink-0 ml-1">
                                {sub ? (
                                  <div className="flex items-center gap-1">
                                    <span className={`font-mono font-bold text-xs px-2 py-1 rounded-lg border ${
                                      sub.score >= 5
                                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                        : 'bg-rose-100 text-rose-900 border-rose-300'
                                    }`}>
                                      {sub.score.toFixed(1)}đ
                                    </span>
                                    {sub.score < 5 && (
                                      <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded-md">
                                        Làm lại
                                      </span>
                                    )}
                                  </div>
                                ) : isPrerequisiteBlocked ? (
                                  <span className="text-[10px] font-bold text-rose-700 bg-rose-100/90 px-2 py-1 rounded-lg flex items-center gap-1 border border-rose-200">
                                    <Lock className="w-3 h-3 text-rose-600" /> Cần ≥ 5đ T{access.prerequisiteWeek}
                                  </span>
                                ) : isLocked ? (
                                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100/80 px-2 py-1 rounded-lg flex items-center gap-1">
                                    <Lock className="w-3 h-3 text-amber-600" /> Chưa mở
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-0.5 bg-emerald-100/70 px-2 py-1 rounded-lg">
                                    Làm bài <ChevronRight className="w-3 h-3" />
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: STUDENT QUIZ */}
            {studentTab === 'quiz' && (
              <div className="space-y-4">
                {/* Week selector toolbar if multiple lessons */}
                <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-slate-200 shadow-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-700 whitespace-nowrap">Chọn tuần làm bài:</span>
                      <span className="text-[11px] text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-600 fill-amber-500" />
                        Tuần trọng tâm cô dặn: Tuần {currentWeekAccessConfig.currentActiveWeek}
                      </span>
                    </div>

                    {/* Subject Filter in Quiz Toolbar */}
                    {(appState.subjects && appState.subjects.length > 1) && (
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-slate-400">Môn:</span>
                        <select
                          value={studentSubjectFilter}
                          onChange={e => setStudentSubjectFilter(e.target.value)}
                          className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5 font-bold cursor-pointer"
                        >
                          <option value="all">Tất cả môn</option>
                          {appState.subjects.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-thin">
                    {appState.lessons
                      .filter(
                        l =>
                          l.grade === currentStudent.grade &&
                          (studentSubjectFilter === 'all' || l.subject === studentSubjectFilter)
                      )
                      .map(l => {
                        const isSelected = selectedLessonForQuiz?.id === l.id;
                        const sub = appState.submissions.find(
                          s => s.studentId === currentStudent.id && s.lessonId === l.id
                        );
                        const hasSub = !!sub;
                        const studentCtx = {
                          studentId: currentStudent.id,
                          submissions: appState.submissions,
                          activeSemester: studentViewingSemester,
                        };
                        const access = isLessonOpenForStudent(l, currentWeekAccessConfig, studentCtx);
                        const isTargetActive = l.week === currentWeekAccessConfig.currentActiveWeek;
                        const isPrerequisiteBlocked = !access.isOpen && access.isPrerequisiteBlocked;
                        const isLocked = !access.isOpen && (!hasSub || isPrerequisiteBlocked);

                        return (
                          <button
                            key={l.id}
                            onClick={() => handleStudentSelectLesson(l)}
                            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1 shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-300'
                                : isPrerequisiteBlocked
                                ? 'bg-rose-50 text-rose-800 border border-rose-300 hover:border-rose-400'
                                : isLocked
                                ? 'bg-slate-100/80 text-slate-400 border border-dashed border-slate-300 hover:border-amber-400'
                                : isTargetActive
                                ? 'bg-amber-100 text-amber-950 border border-amber-300 ring-1 ring-amber-300'
                                : hasSub
                                ? sub.score >= 5
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-800 border border-rose-200'
                                : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-300'
                            }`}
                            title={`Tuần ${l.week}: ${l.title} (${
                              isPrerequisiteBlocked
                                ? `Chưa đạt bài Tuần ${access.prerequisiteWeek} (cần đạt ≥ 5đ)`
                                : isLocked
                                ? 'Đang khóa bởi cô giáo'
                                : isTargetActive
                                ? 'Tuần trọng tâm cô dặn làm'
                                : 'Đang mở'
                            })`}
                          >
                            <span>Tuần {l.week}</span>
                            {isTargetActive && <span className="text-[10px]">⭐</span>}
                            {isPrerequisiteBlocked ? (
                              <span className="text-[10px] text-rose-600 font-extrabold flex items-center">
                                <Lock className="w-2.5 h-2.5 text-rose-500 mr-0.5" />&lt;5đ
                              </span>
                            ) : isLocked ? (
                              <Lock className="w-2.5 h-2.5 text-slate-400" />
                            ) : null}
                            {hasSub && (
                              <span className={`font-mono text-[11px] ${sub.score >= 5 ? 'text-emerald-700' : 'text-rose-600 font-black'}`}>
                                ({sub.score.toFixed(1)}đ)
                              </span>
                            )}
                          </button>
                        );
                      })}
                  </div>
                </div>

                {selectedLessonForQuiz ? (
                  <StudentQuiz
                    student={currentStudent}
                    className={currentStudentClass?.name || ''}
                    lesson={selectedLessonForQuiz}
                    existingSubmission={appState.submissions.find(
                      s => s.studentId === currentStudent.id && s.lessonId === selectedLessonForQuiz.id
                    )}
                    currentFlowerStage={getStudentFlowerStats().stage}
                    allStudentSubmissions={appState.submissions.filter(s => s.studentId === currentStudent.id)}
                    isLocked={(() => {
                      const studentCtx = {
                        studentId: currentStudent.id,
                        submissions: appState.submissions,
                        activeSemester: studentViewingSemester,
                      };
                      const access = isLessonOpenForStudent(selectedLessonForQuiz, currentWeekAccessConfig, studentCtx);
                      const sub = appState.submissions.find(
                        s => s.studentId === currentStudent.id && s.lessonId === selectedLessonForQuiz.id
                      );
                      return !access.isOpen && (!sub || access.isPrerequisiteBlocked);
                    })()}
                    lockReason={(() => {
                      const studentCtx = {
                        studentId: currentStudent.id,
                        submissions: appState.submissions,
                        activeSemester: studentViewingSemester,
                      };
                      const access = isLessonOpenForStudent(selectedLessonForQuiz, currentWeekAccessConfig, studentCtx);
                      return access.reason || currentWeekAccessConfig.lockMessage;
                    })()}
                    isPrerequisiteBlocked={(() => {
                      const studentCtx = {
                        studentId: currentStudent.id,
                        submissions: appState.submissions,
                        activeSemester: studentViewingSemester,
                      };
                      const access = isLessonOpenForStudent(selectedLessonForQuiz, currentWeekAccessConfig, studentCtx);
                      return !access.isOpen && !!access.isPrerequisiteBlocked;
                    })()}
                    prerequisiteWeek={(() => {
                      const studentCtx = {
                        studentId: currentStudent.id,
                        submissions: appState.submissions,
                        activeSemester: studentViewingSemester,
                      };
                      const access = isLessonOpenForStudent(selectedLessonForQuiz, currentWeekAccessConfig, studentCtx);
                      return access.prerequisiteWeek;
                    })()}
                    currentActiveWeek={currentWeekAccessConfig.currentActiveWeek || 1}
                    onGoToActiveWeek={w => {
                      const target = appState.lessons.find(l => l.grade === currentStudent.grade && l.week === w);
                      if (target) {
                        handleStudentSelectLesson(target);
                      }
                    }}
                    onFinishQuiz={handleFinishQuiz}
                    onRetakeQuiz={handleRetakeQuiz}
                    onBackToGarden={() => setStudentTab('pot')}
                  />
                ) : (
                  <div className="bg-white/95 rounded-3xl p-12 text-center text-slate-400 text-xs shadow-xs border border-slate-200">
                    Vui lòng chọn một tuần học để bắt đầu làm bài.
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CLASS GARDEN */}
            {studentTab === 'garden' && currentStudentClass && (
              <ClassGarden
                currentClass={currentStudentClass}
                allClasses={appState.classes}
                students={appState.students}
                submissions={appState.submissions}
                isTeacherView={false}
                currentActiveWeek={currentWeekAccessConfig.currentActiveWeek}
              />
            )}

            {/* Gentle Corner Notification for Inactive / Pending Week Quiz (>= 3 days) */}
            {shouldShowGentleReminder && (
              <aside
                role="status"
                aria-live="polite"
                className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 max-w-sm sm:max-w-md w-[calc(100vw-2rem)] sm:w-auto bg-gradient-to-br from-amber-50 via-white to-emerald-50 rounded-2xl md:rounded-3xl p-4 md:p-5 shadow-2xl border-2 border-amber-200/80 backdrop-blur-md animate-in slide-in-from-bottom-6 duration-300 ring-4 ring-amber-100/40"
              >
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0 mt-0.5">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-300 text-amber-950 flex items-center justify-center shadow-md animate-bounce">
                      <Sprout className="w-6 h-6 text-emerald-800" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center">
                      <Bell className="w-2.5 h-2.5 text-white" />
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-200/80 text-amber-900">
                        <Bell className="w-3 h-3 text-amber-700" />
                        Lời nhắn nhẹ nhàng từ Cô Oanh
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-800 leading-snug">
                      Chào {currentStudent?.name || 'em'} ơi! 🌱
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Tuần <span className="font-bold text-amber-700">{targetActiveWeek}</span>
                      {activeWeekLesson ? ` (${activeWeekLesson.title})` : ''} đã mở được{' '}
                      <span className="font-extrabold text-amber-700">{daysSinceWeekStarted} ngày</span> rồi mà em chưa vào làm bài nè. Hãy tưới nước cho chậu hoa của mình để hoa luôn tươi thắm nhé!
                    </p>

                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setStudentTab('quiz');
                          if (activeWeekLesson) {
                            setSelectedLessonForQuiz(activeWeekLesson);
                          }
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                        Vào làm bài ngay
                      </button>
                      <button
                        type="button"
                        onClick={() => setDismissedReminderWeeks(prev => [...prev, targetActiveWeek])}
                        className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                      >
                        Để sau
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDismissedReminderWeeks(prev => [...prev, targetActiveWeek])}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
                    aria-label="Đóng thông báo"
                    title="Đóng thông báo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </aside>
            )}
          </div>
        ) : (
          /* VIEW 3: STUDENT LOGIN SCREEN */
          <div className="max-w-md mx-auto my-6">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-emerald-100">
              {/* Cute Header graphic */}
              <div className="w-16 h-16 mx-auto rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 shadow-xs">
                <Flower2 className="w-8 h-8 fill-emerald-300 text-emerald-700" />
              </div>

              <div className="text-center mb-6">
                <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
                  Đăng Nhập Học Sinh
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Nhập đúng họ tên đã được cô giáo lập danh sách để mở chậu hoa của em.
                </p>
              </div>

              <form onSubmit={handleStudentLoginSubmit} className="space-y-4">
                {/* 1. Class Selection */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Lớp học của em:
                  </label>
                  <select
                    value={loginClassId}
                    onChange={e => {
                      setLoginClassId(e.target.value);
                      setLoginName('');
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500 transition-colors"
                  >
                    {appState.classes.map(c => (
                      <option key={c.id} value={c.id}>
                        Lớp {c.name} (Khối {c.grade})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Full Name Input with Autocomplete Datalist */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Họ và tên của em:
                  </label>
                  <input
                    type="text"
                    value={loginName}
                    onChange={e => setLoginName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn An"
                    list="studentRosterDatalist"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                    required
                  />
                  <datalist id="studentRosterDatalist">
                    {appState.students
                      .filter(s => s.classId === loginClassId)
                      .map(s => (
                        <option key={s.id} value={s.name} />
                      ))}
                  </datalist>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Gõ hoặc chọn tên em trong danh sách lớp.
                  </span>
                </div>

                {/* 3. Password */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Mật khẩu:
                  </label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    placeholder="Mật khẩu mặc định: 123"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                    required
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Mật khẩu mặc định là <strong className="text-emerald-700 font-mono">123</strong>
                  </span>
                </div>

                {/* Error message */}
                {loginError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white rounded-2xl text-xs md:text-sm font-extrabold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <Flower2 className="w-4 h-4" />
                  <span>Vào Chậu Hoa Của Em</span>
                </button>
              </form>

              {/* Sample Students Quick Click Guide */}
              <div className="mt-6 pt-4 border-t border-slate-100 text-xs">
                <span className="font-semibold text-slate-600 block mb-2">
                  Học sinh mẫu sẵn có trong Lớp {appState.classes.find(c => c.id === loginClassId)?.name}:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {appState.students
                    .filter(s => s.classId === loginClassId)
                    .slice(0, 5)
                    .map(st => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setLoginName(st.name);
                          setLoginPassword('123');
                        }}
                        className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg text-[11px] font-semibold text-slate-600 transition-colors cursor-pointer"
                      >
                        {st.name}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Teacher Password Auth Modal */}
      {showTeacherAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div className="flex items-center justify-center gap-1.5 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200 flex items-center gap-1">
                <Cloud className="w-3 h-3 text-sky-600" />
                Mật khẩu dùng chung & đồng bộ mọi trình duyệt
              </span>
            </div>

            <h3 className="text-base font-bold text-slate-800">
              Đăng nhập Giáo viên
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Nhập mật khẩu quản trị của Cô Oanh để quản lý kế hoạch 35 tuần và theo dõi điểm.
            </p>

            <form onSubmit={handleVerifyTeacherPassword} className="space-y-3 text-left">
              <div>
                <input
                  type="password"
                  value={teacherPassInput}
                  onChange={e => setTeacherPassInput(e.target.value)}
                  placeholder="Mật khẩu giáo viên..."
                  disabled={isVerifyingTeacherPass}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
              </div>

              {teacherAuthError && (
                <div className="p-2 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
                  {teacherAuthError}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={isVerifyingTeacherPass}
                  onClick={() => {
                    setShowTeacherAuthModal(false);
                    setTeacherPassInput('');
                    setTeacherAuthError('');
                  }}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingTeacherPass}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isVerifyingTeacherPass ? 'Đang kiểm tra...' : 'Xác nhận'}
                </button>
              </div>
            </form>

            <div className="mt-3 text-[11px] text-slate-400 text-center">
              Mật khẩu mặc định: <code className="font-mono text-emerald-700 font-bold">cooanh2026</code>
            </div>
          </div>
        </div>
      )}

      {/* Locked Week Friendly Alert Modal for Students */}
      {lockedWeekModal && lockedWeekModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className={`bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border-2 text-center space-y-4 ${
            lockedWeekModal.isPrerequisiteBlocked ? 'border-rose-400' : 'border-amber-300'
          }`}>
            <div className={`w-16 h-16 mx-auto rounded-3xl flex items-center justify-center shadow-xs ${
              lockedWeekModal.isPrerequisiteBlocked ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {lockedWeekModal.isPrerequisiteBlocked ? (
                <AlertCircle className="w-8 h-8 text-rose-600" />
              ) : (
                <Lock className="w-8 h-8 text-amber-600" />
              )}
            </div>

            <div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border inline-block mb-2 ${
                lockedWeekModal.isPrerequisiteBlocked
                  ? 'text-rose-800 bg-rose-50 border-rose-200'
                  : 'text-amber-800 bg-amber-50 border-amber-200'
              }`}>
                Tuần {lockedWeekModal.lesson.week} • Môn {lockedWeekModal.lesson.subject}
              </span>
              <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">
                {lockedWeekModal.isPrerequisiteBlocked
                  ? `Chưa Đạt Điều Kiện Mở Bài Tuần ${lockedWeekModal.lesson.week}`
                  : `Bài Tập Tuần ${lockedWeekModal.lesson.week} Đang Khóa`}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {lockedWeekModal.lesson.title}
              </p>
            </div>

            <div className={`p-4 rounded-2xl border text-left text-xs space-y-1 ${
              lockedWeekModal.isPrerequisiteBlocked
                ? 'bg-rose-50/90 border-rose-200 text-rose-950'
                : 'bg-amber-50/80 border-amber-200 text-slate-700'
            }`}>
              <div className={`font-bold flex items-center gap-1.5 ${
                lockedWeekModal.isPrerequisiteBlocked ? 'text-rose-900' : 'text-amber-900'
              }`}>
                <span>{lockedWeekModal.isPrerequisiteBlocked ? '⚠️ Yêu cầu bắt buộc từ cô giáo:' : '💌 Lời nhắn từ cô giáo:'}</span>
              </div>
              <p className="italic leading-relaxed">
                "{lockedWeekModal.reason}"
              </p>
            </div>

            {lockedWeekModal.isPrerequisiteBlocked && lockedWeekModal.prerequisiteWeek ? (
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-center justify-center gap-2 text-xs font-bold text-amber-900">
                <RotateCcw className="w-4 h-4 text-amber-600" />
                <span>Nhiệm vụ: Cần làm lại bài Tuần {lockedWeekModal.prerequisiteWeek} đạt từ 5.0 điểm trở lên</span>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-center gap-2 text-xs font-bold text-emerald-800">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Tuần trọng tâm cô dặn làm bài:</span>
                <span className="font-mono text-sm bg-emerald-600 text-white px-2 py-0.5 rounded-lg">
                  Tuần {currentWeekAccessConfig.currentActiveWeek}
                </span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {lockedWeekModal.isPrerequisiteBlocked && lockedWeekModal.prerequisiteWeek ? (
                <button
                  type="button"
                  onClick={() => {
                    const prereqTarget = appState.lessons.find(
                      l => l.grade === currentStudent?.grade && l.week === lockedWeekModal.prerequisiteWeek
                    );
                    if (prereqTarget) {
                      setSelectedLessonForQuiz(prereqTarget);
                      setStudentTab('quiz');
                    }
                    setLockedWeekModal(null);
                  }}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-2xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer animate-pulse"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>👉 Đến làm lại bài Tuần {lockedWeekModal.prerequisiteWeek} ngay</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const target = appState.lessons.find(
                      l => l.grade === currentStudent?.grade && l.week === currentWeekAccessConfig.currentActiveWeek
                    );
                    if (target) {
                      setSelectedLessonForQuiz(target);
                      setStudentTab('quiz');
                    }
                    setLockedWeekModal(null);
                  }}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-2xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>👉 Sang làm bài Tuần {currentWeekAccessConfig.currentActiveWeek}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setLockedWeekModal(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-all cursor-pointer"
              >
                Đã hiểu & Đóng lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer (Anti-Slop Clean Brand Line) */}
      <footer className="bg-white border-t border-slate-100 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>Cô Oanh Tin học – Trường Tiểu học Chi Lăng</span>
          <span className="text-[11px] text-slate-400">
            Hệ thống Vườn Hoa Học Tập môn Tin học & Công nghệ • 35 tuần học GDPT 2018
          </span>
        </div>
      </footer>
    </div>
  );
}
