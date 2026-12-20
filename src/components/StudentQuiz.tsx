import React, { useState, useEffect } from 'react';
import { WeeklyLesson, QuizSubmission, Student, FlowerStage } from '../types';
import { sound } from '../utils/audio';
import { saveQuizProgress, loadQuizProgress, clearQuizProgress } from '../utils/storage';
import { calculateStudentFlowerProgress } from '../utils/flowerProgress';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  Sparkles,
  HelpCircle,
  RotateCcw,
  Lock,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Trophy,
  Award,
  ThumbsUp,
  PartyPopper,
  Heart,
  Star,
} from 'lucide-react';

interface PraiseMessage {
  title: string;
  subtitle: string;
  badge: string;
  iconName: 'trophy' | 'award' | 'thumbsUp' | 'party' | 'star';
  bgGradient: string;
}

const HIGH_SCORE_PRAISES: PraiseMessage[] = [
  {
    title: 'Tuyệt vời!',
    subtitle: 'Em làm bài xuất sắc lắm, hãy luôn giữ vững phong độ này nhé!',
    badge: '🌟 ĐIỂM SỐ XUẤT SẮC',
    iconName: 'trophy',
    bgGradient: 'from-amber-500 via-orange-500 to-amber-600',
  },
  {
    title: 'Em thật giỏi!',
    subtitle: 'Từng câu hỏi em đều trả lời rất tự tin và chính xác. Cô rất tự hào về em!',
    badge: '🏆 BÉ GIỎI TIN HỌC',
    iconName: 'party',
    bgGradient: 'from-emerald-500 via-teal-500 to-emerald-600',
  },
  {
    title: 'Tiếp tục phát huy nhé!',
    subtitle: 'Sự chăm chỉ và tập trung của em đã đem lại kết quả thật tuyệt vời!',
    badge: '🚀 VƯỢT TRỘI MỖI NGÀY',
    iconName: 'star',
    bgGradient: 'from-sky-500 via-blue-500 to-indigo-600',
  },
  {
    title: 'Đỉnh của chóp!',
    subtitle: 'Cây hoa trong vườn vừa được tưới thêm thật nhiều nước ngọt ngào để vươn cao rực rỡ!',
    badge: '🌸 VƯỜN HOA RỰC RỠ',
    iconName: 'award',
    bgGradient: 'from-purple-500 via-pink-500 to-rose-600',
  },
  {
    title: 'Thông minh và cẩn thận!',
    subtitle: 'Khả năng tư duy và ghi nhớ kiến thức của em thật đáng khen ngợi!',
    badge: '💡 NGÔI SAO SÁNG',
    iconName: 'thumbsUp',
    bgGradient: 'from-amber-500 via-yellow-500 to-orange-500',
  },
  {
    title: 'Xuất sắc vượt mong đợi!',
    subtitle: 'Em đã chinh phục bài kiểm tra một cách trọn vẹn, xứng đáng được điểm mười yêu thương!',
    badge: '🎉 CHÚC MỪNG CHIẾN THẮNG',
    iconName: 'party',
    bgGradient: 'from-teal-500 via-emerald-600 to-green-600',
  },
];

interface StudentQuizProps {
  student: Student;
  className: string;
  lesson: WeeklyLesson;
  existingSubmission?: QuizSubmission;
  currentFlowerStage: FlowerStage;
  allStudentSubmissions?: QuizSubmission[];
  isLocked?: boolean;
  lockReason?: string;
  isPrerequisiteBlocked?: boolean;
  prerequisiteWeek?: number;
  currentActiveWeek?: number;
  onGoToActiveWeek?: (weekNum: number) => void;
  onFinishQuiz: (submission: QuizSubmission, nextStage: FlowerStage) => void;
  onRetakeQuiz?: (lessonId: string) => void;
  onBackToGarden: () => void;
}

export const StudentQuiz: React.FC<StudentQuizProps> = ({
  student,
  className,
  lesson,
  existingSubmission,
  currentFlowerStage,
  allStudentSubmissions = [],
  isLocked = false,
  lockReason,
  isPrerequisiteBlocked = false,
  prerequisiteWeek,
  currentActiveWeek = 1,
  onGoToActiveWeek,
  onFinishQuiz,
  onRetakeQuiz,
  onBackToGarden,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showRetakeConfirm, setShowRetakeConfirm] = useState(false);
  const [showPraiseModal, setShowPraiseModal] = useState(false);
  const [praiseData, setPraiseData] = useState<{
    praise: PraiseMessage;
    score: number;
    week: number;
    lessonTitle: string;
    studentName: string;
  } | null>(null);

  // If already submitted, read answers from submission
  const isAlreadySubmitted = !!existingSubmission;

  useEffect(() => {
    if (isAlreadySubmitted && existingSubmission) {
      setSelectedAnswers(existingSubmission.answers || {});
    } else {
      const saved = loadQuizProgress(student.id, lesson.id);
      if (saved) {
        setSelectedAnswers(saved);
      }
    }
  }, [isAlreadySubmitted, existingSubmission, student.id, lesson.id]);

  // Timer effect if timeLimitMinutes > 0 and not submitted yet
  useEffect(() => {
    if (isAlreadySubmitted) return;
    if (!lesson.quizConfig?.timeLimitMinutes || lesson.quizConfig.timeLimitMinutes <= 0) return;

    const totalSeconds = lesson.quizConfig.timeLimitMinutes * 60;
    setTimeLeft(totalSeconds);

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lesson.id, isAlreadySubmitted]);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (isAlreadySubmitted) return;
    sound.playPop();
    const updated = { ...selectedAnswers, [questionId]: optionIndex };
    setSelectedAnswers(updated);
    saveQuizProgress(student.id, lesson.id, updated);
  };

  const calculateScore = () => {
    let correctCount = 0;
    const questions = lesson.questions || [];
    if (questions.length === 0) return { score: 10, maxScore: 10, isPassed: true };

    questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / questions.length) * 10 * 10) / 10;
    const passingThreshold = lesson.quizConfig?.passingScore || 7;
    const isPassed = score >= passingThreshold;
    return { score, maxScore: 10, isPassed, correctCount, totalQuestions: questions.length };
  };

  const handleSubmitQuiz = () => {
    if (isAlreadySubmitted) return;
    setIsSubmitting(true);

    const { score, maxScore, isPassed } = calculateScore();

    if (isPassed) {
      sound.playCelebration();
    } else {
      sound.playEncourage();
    }

    clearQuizProgress(student.id, lesson.id);

    const newTempSub: QuizSubmission = {
      id: `sub_${student.id}_${lesson.id}_${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      classId: student.classId,
      className,
      lessonId: lesson.id,
      week: lesson.week,
      grade: lesson.grade,
      subject: lesson.subject,
      lessonTitle: lesson.title,
      answers: selectedAnswers,
      score,
      maxScore,
      isPassed,
      submittedAt: new Date().toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      flowerStageResult: currentFlowerStage,
      isWilted: !isPassed,
    };

    // Calculate updated sequential progress across all weeks respecting semester (HK1 or HK2)
    const otherSubs = (allStudentSubmissions || []).filter(s => s.week !== lesson.week);
    const isHK2Lesson = lesson.week >= 19;
    const progressResult = calculateStudentFlowerProgress([...otherSubs, newTempSub], {
      semester: isHK2Lesson ? 2 : 1,
      startWeek: student.semester2StartWeek || 19,
      isSemester2Reset: !!student.semester2Reset,
    });
    const finalStage = progressResult.stage;
    const finalWilted = progressResult.isWilted;

    const semesterLabel = isHK2Lesson ? ' Học kì 2' : '';
    let autoTeacherNote = '';
    if (isPassed) {
      if (finalStage === 2) {
        autoTeacherNote = `Tuyệt vời! Tuần ${lesson.week} này em làm bài đúng, hạt giống${semesterLabel} đã nảy mầm nhú lên khỏi mặt đất!`;
      } else {
        autoTeacherNote = `Em hoàn thành bài rất tốt! Cây hoa${semesterLabel} được tiếp thêm nước và phát triển lên Giai đoạn ${finalStage}/15 (${progressResult.stageTitle}).`;
      }
    } else {
      if (finalStage === 1) {
        autoTeacherNote = `Tuần ${lesson.week} này làm chưa đạt điểm chuẩn nên hạt giống${semesterLabel} chưa mọc mầm được. Tuần tới cùng làm đúng để nhú mầm nhé!`;
      } else {
        autoTeacherNote = `Tuần ${lesson.week} này bài chưa đạt điểm chuẩn nên cây hoa${semesterLabel} tạm thời héo ở Giai đoạn ${finalStage}/15 (${progressResult.stageTitle}). Tuần tới cùng làm đúng để cây hồi phục và lớn tiếp nhé!`;
      }
    }

    const submission: QuizSubmission = {
      ...newTempSub,
      flowerStageResult: finalStage,
      isWilted: finalWilted,
      teacherNote: autoTeacherNote,
      teacherEvaluationTag: isPassed ? 'Hoàn thành tốt nhiệm vụ' : 'Cần hỗ trợ thêm',
    };

    onFinishQuiz(submission, finalStage);
    setIsSubmitting(false);
    setShowConfirm(false);

    // If score >= 8, trigger random celebratory praise modal!
    if (score >= 8) {
      const randomIndex = Math.floor(Math.random() * HIGH_SCORE_PRAISES.length);
      const chosenPraise = HIGH_SCORE_PRAISES[randomIndex];
      setPraiseData({
        praise: chosenPraise,
        score,
        week: lesson.week,
        lessonTitle: lesson.title,
        studentName: student.name,
      });
      setShowPraiseModal(true);
    }
  };

  const questions = lesson.questions || [];
  const answeredCount = Object.keys(selectedAnswers).length;
  const totalCount = questions.length;
  const isAllAnswered = answeredCount === totalCount;

  // Format time
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const optionLetters = ['A', 'B', 'C', 'D'];

  if (isLocked && !isAlreadySubmitted) {
    return (
      <div className="max-w-xl mx-auto my-6 animate-in fade-in zoom-in-95 duration-200">
        <div className={`bg-white/95 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-md border-2 text-center space-y-4 ${
          isPrerequisiteBlocked ? 'border-rose-300' : 'border-amber-300'
        }`}>
          <div className={`w-16 h-16 mx-auto rounded-3xl flex items-center justify-center shadow-xs ${
            isPrerequisiteBlocked ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {isPrerequisiteBlocked ? (
              <AlertCircle className="w-8 h-8 text-rose-600" />
            ) : (
              <Lock className="w-8 h-8 text-amber-600" />
            )}
          </div>

          <div>
            <span className={`text-xs font-bold px-3 py-1 rounded-full border inline-block mb-2 ${
              isPrerequisiteBlocked
                ? 'text-rose-800 bg-rose-50 border-rose-200'
                : 'text-amber-800 bg-amber-50 border-amber-200'
            }`}>
              Tuần {lesson.week} • Môn {lesson.subject}
            </span>
            <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
              {isPrerequisiteBlocked
                ? `Chưa Đạt Điều Kiện Mở Bài Tuần ${lesson.week}`
                : `Bài Tập Tuần ${lesson.week} Đang Khóa`}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {lesson.title}
            </p>
          </div>

          <div className={`p-4 rounded-2xl border text-left text-xs space-y-1.5 ${
            isPrerequisiteBlocked
              ? 'bg-rose-50/90 border-rose-200 text-rose-950'
              : 'bg-amber-50/80 border-amber-200 text-slate-700'
          }`}>
            <div className={`font-bold flex items-center gap-1.5 ${
              isPrerequisiteBlocked ? 'text-rose-900' : 'text-amber-900'
            }`}>
              <span>{isPrerequisiteBlocked ? '⚠️ Yêu cầu bắt buộc từ cô giáo:' : '💌 Lời nhắn từ cô giáo:'}</span>
            </div>
            <p className="italic leading-relaxed">
              "{lockReason || 'Cô giáo chưa mở bài kiểm tra cho tuần này. Em hãy làm đúng bài tuần cô đã dặn nhé!'}"
            </p>
          </div>

          {isPrerequisiteBlocked && prerequisiteWeek ? (
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-center justify-center gap-2 text-xs font-bold text-amber-900">
              <RotateCcw className="w-4 h-4 text-amber-600" />
              <span>Nhiệm vụ: Cần làm lại bài Tuần {prerequisiteWeek} đạt từ 5.0 điểm trở lên</span>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-center gap-2 text-xs font-bold text-emerald-800">
              <span>⭐ Tuần trọng tâm cô dặn hôm nay:</span>
              <span className="font-mono text-sm bg-emerald-600 text-white px-2 py-0.5 rounded-lg">
                Tuần {currentActiveWeek}
              </span>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {isPrerequisiteBlocked && prerequisiteWeek && onGoToActiveWeek ? (
              <button
                type="button"
                onClick={() => onGoToActiveWeek(prerequisiteWeek)}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-2xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>👉 Đến làm lại bài Tuần {prerequisiteWeek} ngay</span>
              </button>
            ) : onGoToActiveWeek && currentActiveWeek !== lesson.week ? (
              <button
                type="button"
                onClick={() => onGoToActiveWeek(currentActiveWeek)}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-2xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>👉 Sang làm bài Tuần {currentActiveWeek} ngay</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={onBackToGarden}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại chậu hoa</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-16">
      {/* Lesson Header Banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
              Tuần {lesson.week}
            </span>
            <span className="bg-sky-100 text-sky-800 text-xs font-bold px-3 py-1 rounded-full">
              Môn {lesson.subject}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Khối {lesson.grade} • Lớp {className}
            </span>
          </div>

          {/* Timer if applicable */}
          {!isAlreadySubmitted && timeLeft !== null && (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-amber-800 text-xs font-bold font-mono">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Thời gian còn: {formatTimer(timeLeft)}</span>
            </div>
          )}

          {isAlreadySubmitted && (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Đã hoàn thành</span>
            </div>
          )}
        </div>

        <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
          {lesson.title}
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1">
          {lesson.description}
        </p>

        {/* Passing Rule Note */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 bg-amber-50/60 p-2.5 rounded-xl border border-amber-100">
          <span>Ngưỡng điểm đạt: <strong className="text-amber-800">{lesson.quizConfig?.passingScore || 7}/10 điểm</strong></span>
          <span>Số câu hỏi: <strong className="text-slate-800">{totalCount} câu</strong></span>
          <span>Đã trả lời: <strong className="text-emerald-700">{answeredCount}/{totalCount}</strong></span>
        </div>
      </div>

      {/* Submitted Result Card (if previously submitted) */}
      {isAlreadySubmitted && existingSubmission && (
        <div className={`mb-6 p-5 rounded-2xl border ${
          existingSubmission.score >= 5
            ? 'bg-emerald-50/90 border-emerald-200'
            : 'bg-rose-50/90 border-rose-300'
        }`}>
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-2xl ${
              existingSubmission.score >= 5 ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
            }`}>
              {existingSubmission.score >= 5 ? (
                <Sparkles className="w-6 h-6" />
              ) : (
                <AlertCircle className="w-6 h-6" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-800">
                  Kết quả bài làm: {existingSubmission.score} / 10 điểm{' '}
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-extrabold ${
                    existingSubmission.score >= 5
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-rose-200 text-rose-900'
                  }`}>
                    {existingSubmission.score >= 5 ? 'ĐẠT ĐIỀU KIỆN (≥ 5 điểm)' : 'CHƯA ĐẠT (< 5 điểm)'}
                  </span>
                </h2>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Thời gian nộp: {existingSubmission.submittedAt}
              </p>

              {/* Strict Notice if score < 5 */}
              {existingSubmission.score < 5 ? (
                <div className="mt-3 p-3.5 bg-rose-100/80 rounded-xl border border-rose-300 text-xs text-rose-950 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5 text-rose-900">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Quy định bắt buộc: Em được {existingSubmission.score} điểm (dưới 5 điểm)</span>
                  </div>
                  <p className="leading-relaxed">
                    Theo quy định của cô giáo, <strong>học sinh phải làm bài đạt từ 5 điểm trở lên mới được mở bài tuần tiếp theo</strong>. Vì bài tuần này dưới 5 điểm nên em chưa thể làm tuần sau. Em hãy nhấn nút <strong>"Làm lại bài ngay"</strong> bên dưới để cải thiện điểm số nhé!
                  </p>
                </div>
              ) : (
                <div className="mt-3 p-3 bg-white/80 rounded-xl text-xs text-slate-700 border border-slate-100">
                  <span className="font-bold text-emerald-800">Lời nhắn từ Cô Oanh: </span>
                  {existingSubmission.teacherNote || 'Em làm bài rất tốt! Tiếp tục chăm sóc vườn hoa và làm bài tuần tiếp theo nhé.'}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {/* Retake Button enabled when score < 5 or can retake */}
                {existingSubmission.score < 5 && onRetakeQuiz && (
                  <button
                    type="button"
                    onClick={() => setShowRetakeConfirm(true)}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer animate-bounce"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Làm lại bài ngay để được làm tuần tiếp theo</span>
                  </button>
                )}

                {existingSubmission.score >= 8 && (
                  <button
                    type="button"
                    onClick={() => {
                      const randomIndex = Math.floor(Math.random() * HIGH_SCORE_PRAISES.length);
                      const chosenPraise = HIGH_SCORE_PRAISES[randomIndex];
                      setPraiseData({
                        praise: chosenPraise,
                        score: existingSubmission.score,
                        week: lesson.week,
                        lessonTitle: lesson.title,
                        studentName: student.name,
                      });
                      setShowPraiseModal(true);
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-amber-200" />
                    <span>Xem lời khen ngợi ⭐</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onBackToGarden}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Quay lại xem Chậu hoa của em
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Question List */}
      <div className="space-y-6">
        {questions.map((q, qIndex) => {
          const selectedOption = selectedAnswers[q.id];
          const isAnswered = selectedOption !== undefined;

          return (
            <div
              key={q.id}
              className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 transition-all hover:border-emerald-200"
            >
              {/* Question header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {qIndex + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    Câu hỏi {qIndex + 1} / {totalCount}
                  </span>
                </div>
                {isAnswered && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Đã chọn
                  </span>
                )}
              </div>

              {/* Question Prompt */}
              <p className="text-base font-semibold text-slate-800 mb-4 leading-relaxed">
                {q.prompt}
              </p>

              {/* 4 Options A, B, C, D */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selectedOption === optIdx;

                  // If submitted, show user's choice and explanation
                  let optionClass = 'border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-slate-700';

                  if (isSelected) {
                    optionClass = 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-400/30 text-emerald-900 font-semibold';
                  }

                  if (isAlreadySubmitted) {
                    if (optIdx === q.correctIndex) {
                      optionClass = 'border-emerald-500 bg-emerald-100/70 text-emerald-900 font-bold';
                    } else if (isSelected && optIdx !== q.correctIndex) {
                      optionClass = 'border-rose-400 bg-rose-50 text-rose-800 line-through';
                    } else {
                      optionClass = 'border-slate-200 opacity-60 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAlreadySubmitted}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`text-left p-3.5 rounded-xl border transition-all duration-150 flex items-start gap-3 text-xs md:text-sm cursor-pointer ${optionClass}`}
                    >
                      <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {optionLetters[optIdx]}
                      </span>
                      <span className="mt-0.5 leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Educational Explanation (only shown if teacher has reviewed or student submitted) */}
              {isAlreadySubmitted && q.explanation && (
                <div className="mt-3 p-3 bg-sky-50 rounded-xl border border-sky-100 text-xs text-sky-900 flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold">Giải thích: </strong>
                    {q.explanation}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submission Action Bar */}
      {!isAlreadySubmitted && (
        <div className="mt-8 bg-white p-4 rounded-2xl shadow-md border border-emerald-100 sticky bottom-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            {isAllAnswered ? (
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Em đã trả lời đầy đủ {totalCount}/{totalCount} câu hỏi!
              </span>
            ) : (
              <span className="text-amber-700 font-semibold flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Còn {totalCount - answeredCount} câu chưa chọn đáp án.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onBackToGarden}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all"
            >
              Lưu & Quay lại vườn
            </button>

            <button
              onClick={() => setShowConfirm(true)}
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs md:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Nộp bài kiểm tra</span>
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
              <Sparkles className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-bold text-slate-800">
              Xác nhận nộp bài?
            </h3>

            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Mỗi học sinh chỉ được nộp bài <strong>1 lần duy nhất</strong> cho bài kiểm tra tuần này.
              Sau khi nộp, hệ thống sẽ tự động chấm điểm và cập nhật chậu hoa của em.
            </p>

            {!isAllAnswered && (
              <div className="mt-3 p-2 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
                Chú ý: Em vẫn còn <strong>{totalCount - answeredCount}</strong> câu chưa chọn.
              </div>
            )}

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Kiểm tra lại
              </button>
              <button
                onClick={handleSubmitQuiz}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Đồng ý nộp bài ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Retake Confirmation Modal */}
      {showRetakeConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-2 border-rose-300 text-center animate-in zoom-in-95 duration-200 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
              <RotateCcw className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-bold text-slate-800">
              Làm lại bài kiểm tra Tuần {lesson.week}?
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Bài làm trước đó đạt <strong>{existingSubmission?.score} điểm</strong> (chưa đạt yêu cầu ≥ 5 điểm).
              Khi chọn làm lại, bài cũ sẽ được mở lại để em làm và nộp lại điểm mới. Điểm mới đạt từ 5 điểm trở lên sẽ giúp em được làm tiếp tuần tiếp theo và chậu hoa tươi tốt trở lại!
            </p>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowRetakeConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRetakeConfirm(false);
                  if (onRetakeQuiz) {
                    onRetakeQuiz(lesson.id);
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Bắt đầu làm lại ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Random High Score Praise Popup (for score >= 8) */}
      {showPraiseModal && praiseData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-amber-300 text-center transform scale-100 transition-all">
            {/* Celebratory Gradient Header */}
            <div className={`bg-gradient-to-br ${praiseData.praise.bgGradient} p-6 text-white relative overflow-hidden`}>
              {/* Decorative floating icons */}
              <Sparkles className="w-6 h-6 text-yellow-200 absolute top-3 left-4 animate-pulse opacity-80" />
              <Star className="w-5 h-5 text-yellow-200 fill-yellow-200 absolute top-4 right-5 opacity-80 animate-pulse" />
              <Heart className="w-5 h-5 text-pink-200 fill-pink-200 absolute bottom-3 left-6 opacity-70 animate-bounce" />
              <PartyPopper className="w-6 h-6 text-amber-200 absolute bottom-3 right-6 opacity-80" />

              {/* Central Badge Icon */}
              <div className="w-20 h-20 mx-auto rounded-3xl bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center shadow-lg mb-3">
                {praiseData.praise.iconName === 'trophy' && (
                  <Trophy className="w-12 h-12 text-yellow-300 drop-shadow-md animate-bounce" />
                )}
                {praiseData.praise.iconName === 'award' && (
                  <Award className="w-12 h-12 text-yellow-200 drop-shadow-md animate-bounce" />
                )}
                {praiseData.praise.iconName === 'thumbsUp' && (
                  <ThumbsUp className="w-12 h-12 text-yellow-300 drop-shadow-md animate-bounce" />
                )}
                {praiseData.praise.iconName === 'party' && (
                  <PartyPopper className="w-12 h-12 text-yellow-200 drop-shadow-md animate-bounce" />
                )}
                {praiseData.praise.iconName === 'star' && (
                  <Star className="w-12 h-12 text-yellow-300 fill-yellow-300 drop-shadow-md animate-bounce" />
                )}
              </div>

              {/* Tag / Badge */}
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/25 backdrop-blur-xs text-[11px] font-black tracking-wider uppercase mb-2">
                {praiseData.praise.badge}
              </div>

              {/* Main Praise Title */}
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-sm">
                {praiseData.praise.title}
              </h2>
              <p className="text-xs md:text-sm text-white/90 font-medium mt-1">
                Chúc mừng em <span className="font-bold underline decoration-yellow-300">{praiseData.studentName}</span>!
              </p>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-4">
              {/* Score Highlight Box */}
              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex items-center justify-around">
                <div className="text-left">
                  <div className="text-xs text-slate-500 font-semibold">Bài tập Tuần {praiseData.week}</div>
                  <div className="text-sm font-bold text-slate-800 truncate max-w-[180px]">
                    {praiseData.lessonTitle}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-semibold">Điểm số đạt được</div>
                  <div className="text-2xl font-black text-amber-600">
                    {praiseData.score} <span className="text-xs font-bold text-slate-500">/ 10</span>
                  </div>
                </div>
              </div>

              {/* Cheerful Quote */}
              <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 p-4 rounded-2xl border border-rose-200/80">
                <p className="text-sm md:text-base text-rose-950 font-bold leading-relaxed">
                  "{praiseData.praise.subtitle}"
                </p>
                <div className="mt-2 text-xs text-emerald-700 font-semibold flex items-center justify-center gap-1">
                  <span>🌸</span>
                  <span>Chậu hoa của em đang phát triển tươi tốt và rạng rỡ!</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPraiseModal(false);
                    onBackToGarden();
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>🌸 Xem chậu hoa lớn lên ngay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPraiseModal(false)}
                  className="w-full py-2.5 px-4 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-bold transition-colors cursor-pointer"
                >
                  Xem chi tiết bài làm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
