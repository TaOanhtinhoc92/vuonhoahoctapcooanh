import React, { useState, useMemo, useEffect } from 'react';
import { Student, SchoolClass, QuizSubmission } from '../types';
import { FlowerPot } from './FlowerPot';
import { calculateStudentFlowerProgress, getStudentSemesterFlowerProgress } from '../utils/flowerProgress';
import {
  Sparkles,
  Heart,
  Users,
  Search,
  Flower2,
  AlertCircle,
  Sprout,
  BarChart3,
  TrendingUp,
  Award,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
  Trophy,
  Crown,
  Medal,
  Flame,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';

interface ClassGardenProps {
  currentClass: SchoolClass;
  allClasses: SchoolClass[];
  students: Student[];
  submissions: QuizSubmission[];
  isTeacherView?: boolean;
  currentActiveWeek?: number;
  onSelectClass?: (classId: string) => void;
  onSelectStudent?: (student: Student) => void;
}

export const ClassGarden: React.FC<ClassGardenProps> = ({
  currentClass,
  allClasses,
  students,
  submissions,
  isTeacherView = false,
  currentActiveWeek,
  onSelectClass,
  onSelectStudent,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'blooming' | 'growing' | 'wilted'>('all');
  const [gardenSemester, setGardenSemester] = useState<1 | 2>(1);
  const [isChartExpanded, setIsChartExpanded] = useState(true);
  const [chartScope, setChartScope] = useState<string>('latest');

  // Filter students belonging to this class
  const classStudents = students.filter(s => s.classId === currentClass.id);

  // Map each student's current flower progress respecting the selected semester
  const getStudentStats = (student: Student) => {
    const studentSubs = submissions.filter(s => s.studentId === student.id);
    const progress = getStudentSemesterFlowerProgress(student, submissions, gardenSemester);
    const semSubs = studentSubs.filter(s => (gardenSemester === 2 ? s.week >= 19 : s.week < 19));
    return {
      completedWeeks: semSubs.length,
      stage: progress.stage,
      isWilted: progress.isWilted,
      stageTitle: progress.stageTitle,
      stageDesc: progress.stageDesc,
      badgeColor: progress.badgeColor,
    };
  };

  const filteredStudents = classStudents.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase().trim());
    if (!matchesSearch) return false;

    const stats = getStudentStats(s);
    if (filterMode === 'blooming') return stats.stage >= 10 && !stats.isWilted;
    if (filterMode === 'growing') return stats.stage >= 2 && stats.stage <= 9 && !stats.isWilted;
    if (filterMode === 'wilted') return stats.isWilted;
    return true;
  });

  const totalClass = classStudents.length;
  const bloomingCount = classStudents.filter(s => getStudentStats(s).stage >= 10 && !getStudentStats(s).isWilted).length;
  const growingCount = classStudents.filter(s => getStudentStats(s).stage >= 2 && getStudentStats(s).stage <= 9 && !getStudentStats(s).isWilted).length;
  const wiltedCount = classStudents.filter(s => getStudentStats(s).isWilted).length;

  // Submissions filtered by class students and active semester
  const classStudentIds = useMemo(() => new Set(classStudents.map(s => s.id)), [classStudents]);
  const classSubmissions = useMemo(
    () => submissions.filter(s => classStudentIds.has(s.studentId)),
    [submissions, classStudentIds]
  );
  const semSubmissions = useMemo(
    () => classSubmissions.filter(s => (gardenSemester === 2 ? s.week >= 19 : s.week < 19)),
    [classSubmissions, gardenSemester]
  );
  const availableWeeks = useMemo(
    () => Array.from(new Set(semSubmissions.map(s => s.week))).sort((a, b) => a - b),
    [semSubmissions]
  );

  // Leaderboard active week state (default to currentActiveWeek or latest week)
  const defaultLeaderboardWeek = useMemo(() => {
    if (currentActiveWeek) return currentActiveWeek;
    if (availableWeeks.length > 0) return availableWeeks[availableWeeks.length - 1];
    return gardenSemester === 2 ? 19 : 1;
  }, [currentActiveWeek, availableWeeks, gardenSemester]);

  const [leaderboardWeek, setLeaderboardWeek] = useState<number>(defaultLeaderboardWeek);

  useEffect(() => {
    setLeaderboardWeek(defaultLeaderboardWeek);
  }, [defaultLeaderboardWeek]);

  // Top 3 highest scoring students for the selected week in this class
  const top3Students = useMemo(() => {
    const weekSubs = semSubmissions.filter(s => s.week === leaderboardWeek);

    // Group by studentId, keeping their highest score
    const studentBestMap = new Map<string, QuizSubmission>();
    weekSubs.forEach(sub => {
      const existing = studentBestMap.get(sub.studentId);
      if (!existing || sub.score > existing.score) {
        studentBestMap.set(sub.studentId, sub);
      }
    });

    const uniqueSubs = Array.from(studentBestMap.values());

    // Sort descending by score, then earlier submission time
    uniqueSubs.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (a.submittedAt || '').localeCompare(b.submittedAt || '');
    });

    return uniqueSubs.slice(0, 3).map((sub, index) => {
      const studentObj = classStudents.find(s => s.id === sub.studentId);
      return {
        rank: (index + 1) as 1 | 2 | 3,
        sub,
        student: studentObj,
        score: sub.score,
        name: sub.studentName,
      };
    });
  }, [semSubmissions, leaderboardWeek, classStudents]);

  // Score distribution data for recharts BarChart
  const chartScoreData = useMemo(() => {
    const scores: { studentName: string; score: number }[] = [];

    if (chartScope === 'average') {
      classStudents.forEach(st => {
        const stSubs = semSubmissions.filter(s => s.studentId === st.id);
        if (stSubs.length > 0) {
          const sum = stSubs.reduce((acc, curr) => acc + curr.score, 0);
          scores.push({
            studentName: st.name,
            score: Math.round((sum / stSubs.length) * 10) / 10,
          });
        }
      });
    } else if (chartScope === 'latest') {
      classStudents.forEach(st => {
        const stSubs = semSubmissions
          .filter(s => s.studentId === st.id)
          .sort((a, b) => b.week - a.week);
        if (stSubs.length > 0) {
          scores.push({
            studentName: st.name,
            score: stSubs[0].score,
          });
        }
      });
    } else if (chartScope === 'all') {
      semSubmissions.forEach(sub => {
        scores.push({
          studentName: sub.studentName,
          score: sub.score,
        });
      });
    } else {
      // Specific week number
      const weekNum = Number(chartScope);
      const weekSubs = semSubmissions.filter(s => s.week === weekNum);
      weekSubs.forEach(sub => {
        scores.push({
          studentName: sub.studentName,
          score: sub.score,
        });
      });
    }

    const totalGraded = scores.length;
    const avgScore =
      totalGraded > 0
        ? Math.round((scores.reduce((a, b) => a + b.score, 0) / totalGraded) * 10) / 10
        : 0;
    const passCount = scores.filter(s => s.score >= 5).length;
    const highScoreCount = scores.filter(s => s.score >= 8).length;
    const passRate = totalGraded > 0 ? Math.round((passCount / totalGraded) * 100) : 0;
    const highScoreRate = totalGraded > 0 ? Math.round((highScoreCount / totalGraded) * 100) : 0;

    // 4 Score Distribution Categories
    const b1 = scores.filter(s => s.score < 5).length;
    const b2 = scores.filter(s => s.score >= 5 && s.score < 7).length;
    const b3 = scores.filter(s => s.score >= 7 && s.score < 8).length;
    const b4 = scores.filter(s => s.score >= 8).length;

    const brackets = [
      {
        rangeName: 'Dưới 5 điểm',
        label: '< 5đ (Chưa đạt)',
        count: b1,
        percent: totalGraded > 0 ? Math.round((b1 / totalGraded) * 100) : 0,
        fill: '#f43f5e',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
        note: 'Cần làm lại & cô hỗ trợ',
      },
      {
        rangeName: '5.0 - 6.9 điểm',
        label: '5 - 6.9đ (Đạt chuẩn)',
        count: b2,
        percent: totalGraded > 0 ? Math.round((b2 / totalGraded) * 100) : 0,
        fill: '#f59e0b',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        note: 'Đạt yêu cầu mở tuần kế',
      },
      {
        rangeName: '7.0 - 7.9 điểm',
        label: '7 - 7.9đ (Khá tốt)',
        count: b3,
        percent: totalGraded > 0 ? Math.round((b3 / totalGraded) * 100) : 0,
        fill: '#0284c7',
        badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
        note: 'Hiểu bài vững vàng',
      },
      {
        rangeName: '8.0 - 10 điểm',
        label: '8 - 10đ (Xuất sắc)',
        count: b4,
        percent: totalGraded > 0 ? Math.round((b4 / totalGraded) * 100) : 0,
        fill: '#10b981',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        note: 'Nhận popup khen ngợi',
      },
    ];

    return {
      scores,
      totalGraded,
      avgScore,
      passRate,
      highScoreRate,
      brackets,
    };
  }, [classStudents, semSubmissions, chartScope]);

  return (
    <div className="space-y-6">
      {/* Garden Header */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-green-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-yellow-300/15 blur-lg pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-100 text-xs font-semibold mb-1">
              <Flower2 className="w-4 h-4 text-yellow-300" />
              <span>Vườn Hoa Chung • Trường Tiểu học Chi Lăng</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
              <span>Khu Vườn Lớp {currentClass.name}</span>
              <span className="text-sm font-bold bg-white/20 px-3 py-1 rounded-full border border-white/30">
                {gardenSemester === 1 ? '🌸 Học kì 1' : '🌱 Học kì 2'}
              </span>
            </h1>
            <p className="text-xs md:text-sm text-emerald-50 mt-1 max-w-xl">
              {gardenSemester === 1
                ? 'Nơi lưu giữ thành quả 18 tuần đầu năm học của cả lớp qua 15 giai đoạn sinh trưởng tươi tốt.'
                : 'Chặng đường Học kì 2 bắt đầu từ Tuần 19 đến Tuần 35! Cùng nhau thi đua làm bài đúng để chậu hoa mới nở rộ nhé!'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Semester Switcher */}
            <div className="flex items-center gap-1 p-1 bg-white/20 backdrop-blur-md rounded-2xl border border-white/25">
              <button
                type="button"
                onClick={() => setGardenSemester(1)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  gardenSemester === 1
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                🌸 Học kì 1
              </button>
              <button
                type="button"
                onClick={() => setGardenSemester(2)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  gardenSemester === 2
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                🌱 Học kì 2
              </button>
            </div>

            {/* If teacher view, allow switching class */}
            {isTeacherView && onSelectClass && (
              <div className="flex items-center gap-2 bg-white/15 backdrop-blur-md p-2 rounded-2xl border border-white/20">
                <span className="text-xs font-semibold text-white">Đổi lớp:</span>
                <select
                  value={currentClass.id}
                  onChange={e => onSelectClass(e.target.value)}
                  className="bg-white text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl border-none outline-none cursor-pointer"
                >
                  {allClasses.map(c => (
                    <option key={c.id} value={c.id}>
                      Lớp {c.name} (Khối {c.grade})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Garden Quick Stats */}
        <div className="relative z-10 mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/20 text-xs">
          <div
            onClick={() => setFilterMode('all')}
            className={`rounded-2xl p-2.5 backdrop-blur-xs cursor-pointer transition-all ${
              filterMode === 'all' ? 'bg-white/25 ring-2 ring-white' : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            <div className="text-emerald-100 font-medium">Sĩ số lớp</div>
            <div className="text-xl font-bold font-mono">{totalClass} bạn</div>
          </div>

          <div
            onClick={() => setFilterMode('blooming')}
            className={`rounded-2xl p-2.5 backdrop-blur-xs cursor-pointer transition-all ${
              filterMode === 'blooming' ? 'bg-white/25 ring-2 ring-white' : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            <div className="text-emerald-100 font-medium">Hoa nở rực rỡ (GĐ 10-15)</div>
            <div className="text-xl font-bold font-mono">{bloomingCount} chậu</div>
          </div>

          <div
            onClick={() => setFilterMode('growing')}
            className={`rounded-2xl p-2.5 backdrop-blur-xs cursor-pointer transition-all ${
              filterMode === 'growing' ? 'bg-white/25 ring-2 ring-white' : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            <div className="text-emerald-100 font-medium">Mầm xanh đang lớn (GĐ 2-9)</div>
            <div className="text-xl font-bold font-mono">{growingCount} chậu</div>
          </div>

          <div
            onClick={() => setFilterMode('wilted')}
            className={`rounded-2xl p-2.5 backdrop-blur-xs cursor-pointer transition-all ${
              filterMode === 'wilted' ? 'bg-amber-400/30 ring-2 ring-amber-300' : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            <div className="text-yellow-200 font-medium">Cần chăm sóc (Tuần này chưa đạt)</div>
            <div className="text-xl font-bold font-mono text-yellow-100">{wiltedCount} chậu</div>
          </div>
        </div>
      </div>

      {/* Top 3 High Score Leaderboard Podium */}
      <div className="bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60 rounded-3xl p-5 md:p-6 border border-amber-200/90 shadow-xs relative overflow-hidden">
        {/* Soft decorative background glows */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-amber-200/25 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-36 h-36 bg-orange-200/20 rounded-full blur-xl pointer-events-none" />

        {/* Header & Week Selector */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-white flex items-center justify-center shadow-xs shrink-0">
              <Trophy className="w-5 h-5 fill-amber-200 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-extrabold text-amber-700 uppercase tracking-wider bg-amber-100 px-2 py-0.5 rounded-md">
                  Bảng Vinh Danh • Top 3
                </span>
                {currentActiveWeek === leaderboardWeek && (
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                    <Sparkles className="w-3 h-3 text-emerald-600" /> Tuần hiện tại
                  </span>
                )}
              </div>
              <h2 className="text-base md:text-lg font-extrabold text-slate-800 mt-0.5 flex items-center gap-2 flex-wrap">
                <span>Gương Mặt Xuất Sắc Tuần {leaderboardWeek}</span>
                <span className="text-xs font-bold text-amber-900 bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Lớp {currentClass.name}
                </span>
              </h2>
            </div>
          </div>

          {/* Week Selector */}
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 bg-white border border-amber-200 rounded-xl px-2.5 py-1.5 shadow-2xs">
              <span className="text-slate-500 font-medium">Chọn tuần:</span>
              <select
                value={leaderboardWeek}
                onChange={e => setLeaderboardWeek(Number(e.target.value))}
                className="bg-transparent text-slate-800 font-bold border-none outline-none cursor-pointer text-xs"
              >
                {Array.from(
                  { length: gardenSemester === 1 ? 18 : 17 },
                  (_, i) => (gardenSemester === 1 ? i + 1 : i + 19)
                ).map(w => (
                  <option key={w} value={w}>
                    Tuần {w} {w === currentActiveWeek ? '⭐ (Hiện tại)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Podium Content */}
        <div className="relative z-10 pt-4">
          {top3Students.length === 0 ? (
            <div className="p-8 text-center bg-white/70 rounded-2xl border border-dashed border-amber-200 space-y-2">
              <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center animate-bounce">
                <Sprout className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold text-slate-700">
                Chưa có học sinh nào nộp bài trong Tuần {leaderboardWeek} của Lớp {currentClass.name}
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Hãy là những bạn đầu tiên làm bài trắc nghiệm của tuần này để vươn lên dẫn đầu Bảng vinh danh và nhận những đóa hoa tươi thắm nhé!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* RANK 1: QUÁN QUÂN (GOLD) */}
              {top3Students[0] ? (
                <div
                  onClick={() => top3Students[0].student && onSelectStudent && onSelectStudent(top3Students[0].student)}
                  className={`relative bg-gradient-to-b from-amber-100/90 via-yellow-50/70 to-white rounded-3xl p-4 border-2 border-amber-400 shadow-sm hover:shadow-md transition-all flex flex-col items-center text-center ${
                    onSelectStudent ? 'cursor-pointer hover:border-amber-500' : ''
                  }`}
                >
                  <div className="absolute -top-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-white font-black text-[11px] px-3 py-0.5 rounded-full shadow-xs uppercase tracking-wider flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 fill-yellow-200" />
                    <span>Hạng 1 • Quán Quân</span>
                  </div>

                  <div className="mt-3 mb-2 w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-white flex items-center justify-center shadow-md">
                    <Crown className="w-8 h-8 fill-yellow-200" />
                  </div>

                  <div className="font-extrabold text-slate-800 text-base line-clamp-1">
                    {top3Students[0].name}
                  </div>
                  <div className="text-[11px] text-amber-700 font-bold bg-amber-100/80 px-2 py-0.5 rounded-full mt-1 border border-amber-200">
                    🌻 Hoa Trạng Nguyên
                  </div>

                  <div className="mt-3 w-full pt-2 border-t border-amber-200/60 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Điểm số:</span>
                    <span className="text-lg font-black font-mono text-amber-600">
                      {top3Students[0].score} <span className="text-xs font-normal text-slate-400">/ 10đ</span>
                    </span>
                  </div>
                </div>
              ) : null}

              {/* RANK 2: Á QUÂN (SILVER) */}
              {top3Students[1] ? (
                <div
                  onClick={() => top3Students[1].student && onSelectStudent && onSelectStudent(top3Students[1].student)}
                  className={`relative bg-gradient-to-b from-slate-100/90 via-sky-50/50 to-white rounded-3xl p-4 border-2 border-slate-300 shadow-xs hover:shadow-md transition-all flex flex-col items-center text-center ${
                    onSelectStudent ? 'cursor-pointer hover:border-sky-400' : ''
                  }`}
                >
                  <div className="absolute -top-3.5 bg-gradient-to-r from-slate-500 to-sky-500 text-white font-black text-[11px] px-3 py-0.5 rounded-full shadow-xs uppercase tracking-wider flex items-center gap-1">
                    <Medal className="w-3.5 h-3.5 fill-slate-200" />
                    <span>Hạng 2 • Á Quân</span>
                  </div>

                  <div className="mt-3 mb-2 w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-400 to-sky-300 text-white flex items-center justify-center shadow-sm">
                    <Medal className="w-7 h-7 text-white" />
                  </div>

                  <div className="font-extrabold text-slate-800 text-base line-clamp-1">
                    {top3Students[1].name}
                  </div>
                  <div className="text-[11px] text-sky-800 font-bold bg-sky-100/80 px-2 py-0.5 rounded-full mt-1 border border-sky-200">
                    ⭐ Ngôi Sao Chăm Chỉ
                  </div>

                  <div className="mt-3 w-full pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Điểm số:</span>
                    <span className="text-lg font-black font-mono text-sky-700">
                      {top3Students[1].score} <span className="text-xs font-normal text-slate-400">/ 10đ</span>
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border-2 border-dashed border-amber-200/80 bg-white/40 p-4 flex flex-col items-center justify-center text-center text-xs text-amber-800/70 min-h-[160px]">
                  <Sparkles className="w-6 h-6 text-amber-400 mb-1 animate-pulse" />
                  <span className="font-bold text-slate-700">Đang chờ vị trí Á Quân!</span>
                  <span className="text-[11px] text-slate-400 mt-0.5">Làm bài tập Tuần {leaderboardWeek} để ghi tên</span>
                </div>
              )}

              {/* RANK 3: QUÝ QUÂN (BRONZE) */}
              {top3Students[2] ? (
                <div
                  onClick={() => top3Students[2].student && onSelectStudent && onSelectStudent(top3Students[2].student)}
                  className={`relative bg-gradient-to-b from-orange-100/90 via-amber-50/50 to-white rounded-3xl p-4 border-2 border-orange-300 shadow-xs hover:shadow-md transition-all flex flex-col items-center text-center ${
                    onSelectStudent ? 'cursor-pointer hover:border-orange-400' : ''
                  }`}
                >
                  <div className="absolute -top-3.5 bg-gradient-to-r from-orange-600 to-amber-500 text-white font-black text-[11px] px-3 py-0.5 rounded-full shadow-xs uppercase tracking-wider flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-white" />
                    <span>Hạng 3 • Quý Quân</span>
                  </div>

                  <div className="mt-3 mb-2 w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 text-white flex items-center justify-center shadow-sm">
                    <Award className="w-7 h-7 text-white" />
                  </div>

                  <div className="font-extrabold text-slate-800 text-base line-clamp-1">
                    {top3Students[2].name}
                  </div>
                  <div className="text-[11px] text-orange-800 font-bold bg-orange-100/80 px-2 py-0.5 rounded-full mt-1 border border-orange-200">
                    🌱 Mầm Xanh Bứt Phá
                  </div>

                  <div className="mt-3 w-full pt-2 border-t border-orange-200/80 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Điểm số:</span>
                    <span className="text-lg font-black font-mono text-orange-700">
                      {top3Students[2].score} <span className="text-xs font-normal text-slate-400">/ 10đ</span>
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border-2 border-dashed border-amber-200/80 bg-white/40 p-4 flex flex-col items-center justify-center text-center text-xs text-amber-800/70 min-h-[160px]">
                  <Sparkles className="w-6 h-6 text-amber-400 mb-1 animate-pulse" />
                  <span className="font-bold text-slate-700">Đang chờ vị trí Quý Quân!</span>
                  <span className="text-[11px] text-slate-400 mt-0.5">Làm bài tập Tuần {leaderboardWeek} để ghi tên</span>
                </div>
              )}
            </div>
          )}

          {/* Encouraging Footer Note */}
          <div className="mt-4 pt-3 border-t border-amber-200/60 flex items-center justify-between flex-wrap gap-2 text-xs text-amber-900">
            <div className="flex items-center gap-1.5 font-medium">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-400 shrink-0" />
              <span>Mỗi học sinh đều là một đóa hoa thơm ngát. Cùng nhau thi đua tích cực để vườn hoa lớp mình luôn rực rỡ nhé!</span>
            </div>
            <span className="text-[11px] text-amber-800 font-semibold bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-200">
              🌸 Thi đua lành mạnh
            </span>
          </div>
        </div>
      </div>

      {/* Score Distribution Chart Card (Using recharts) */}
      <div className="bg-white rounded-3xl p-5 md:p-6 border border-slate-100 shadow-xs transition-all">
        {/* Card Header & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-2xs shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-bold text-slate-800 flex items-center gap-2 flex-wrap">
                <span>Phân Bổ Điểm Số Học Sinh</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Lớp {currentClass.name}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Biểu đồ cột trực quan kết quả học tập để giáo viên có cái nhìn tổng quan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Scope selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
              <span className="text-slate-400 font-medium">Xem theo:</span>
              <select
                value={chartScope}
                onChange={e => setChartScope(e.target.value)}
                className="bg-transparent text-slate-700 font-bold border-none outline-none cursor-pointer text-xs"
              >
                <option value="latest">Bài mới nhất (mỗi bạn)</option>
                <option value="average">Điểm trung bình cả kì</option>
                <option value="all">Tất cả bài đã nộp</option>
                {availableWeeks.map(w => (
                  <option key={w} value={String(w)}>
                    Chỉ riêng Tuần {w}
                  </option>
                ))}
              </select>
            </div>

            {/* Toggle collapse */}
            <button
              type="button"
              onClick={() => setIsChartExpanded(!isChartExpanded)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title={isChartExpanded ? 'Thu gọn biểu đồ' : 'Mở rộng biểu đồ'}
            >
              {isChartExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Collapsible Content */}
        {isChartExpanded && (
          <div className="pt-4 space-y-4">
            {/* Quick KPI stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="text-slate-500 font-medium flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Đã có điểm</span>
                </div>
                <div className="text-lg md:text-xl font-bold font-mono text-slate-800 mt-0.5">
                  {chartScoreData.totalGraded} <span className="text-xs text-slate-400 font-normal">/ {classStudents.length} bạn</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <div className="text-emerald-700 font-medium flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Điểm trung bình</span>
                </div>
                <div className="text-lg md:text-xl font-bold font-mono text-emerald-800 mt-0.5">
                  {chartScoreData.avgScore} <span className="text-xs text-slate-400 font-normal">/ 10đ</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100">
                <div className="text-teal-700 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                  <span>Tỉ lệ đạt (≥ 5đ)</span>
                </div>
                <div className="text-lg md:text-xl font-bold font-mono text-teal-800 mt-0.5">
                  {chartScoreData.passRate}%
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-purple-50/60 border border-purple-100">
                <div className="text-purple-700 font-medium flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-purple-600" />
                  <span>Giỏi & khen ngợi (≥ 8đ)</span>
                </div>
                <div className="text-lg md:text-xl font-bold font-mono text-purple-800 mt-0.5">
                  {chartScoreData.highScoreRate}%
                </div>
              </div>
            </div>

            {/* Recharts BarChart Canvas */}
            {chartScoreData.totalGraded === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                Chưa có dữ liệu bài làm trong phạm vi này. Học sinh làm bài tập tuần sẽ được thống kê ngay tại đây.
              </div>
            ) : (
              <div className="w-full">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartScoreData.brackets}
                      margin={{ top: 20, right: 20, left: -15, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-white p-3 rounded-2xl shadow-xl border border-slate-200 text-xs z-50 min-w-[170px]">
                                <div className="font-extrabold text-slate-800 text-sm mb-0.5">{data.rangeName}</div>
                                <div className="text-slate-500 text-[11px] mb-2">{data.note}</div>
                                <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-mono font-bold">
                                  <span style={{ color: data.fill }}>Số lượng: {data.count} bạn</span>
                                  <span className="text-slate-600">({data.percent}%)</span>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} name="Số học sinh">
                        {chartScoreData.brackets.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* 4 Score Bracket Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                  {chartScoreData.brackets.map(b => (
                    <div
                      key={b.rangeName}
                      className={`p-2.5 rounded-2xl border text-xs flex flex-col justify-between ${b.badgeClass}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-extrabold text-[11px] truncate">{b.label}</span>
                        <span className="font-mono font-black text-sm">{b.count}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] opacity-85">
                        <span>{b.percent}% lớp</span>
                        <span className="truncate">{b.note}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-xs">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Tìm tên học sinh..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1 rounded-xl font-bold transition-all ${
              filterMode === 'all'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tất cả ({totalClass})
          </button>
          <button
            onClick={() => setFilterMode('blooming')}
            className={`px-3 py-1 rounded-xl font-bold transition-all ${
              filterMode === 'blooming'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Nở rộ ({bloomingCount})
          </button>
          <button
            onClick={() => setFilterMode('growing')}
            className={`px-3 py-1 rounded-xl font-bold transition-all ${
              filterMode === 'growing'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Đang lớn ({growingCount})
          </button>
          <button
            onClick={() => setFilterMode('wilted')}
            className={`px-3 py-1 rounded-xl font-bold transition-all ${
              filterMode === 'wilted'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Cần chăm sóc ({wiltedCount})
          </button>
        </div>
      </div>

      {/* Flower Pots Lawn Grid */}
      <div className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100 min-h-[400px]">
        {filteredStudents.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            Chưa có chậu hoa nào trong lớp này hoặc không khớp với bộ lọc tìm kiếm.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredStudents.map(student => {
              const stats = getStudentStats(student);

              return (
                <div
                  key={student.id}
                  onClick={() => onSelectStudent && onSelectStudent(student)}
                  className={`bg-white rounded-3xl p-4 shadow-sm border border-emerald-100 hover:shadow-md hover:border-emerald-300 transition-all flex flex-col items-center justify-between text-center relative group ${
                    onSelectStudent ? 'cursor-pointer' : ''
                  }`}
                >
                  <FlowerPot
                    stage={stats.stage}
                    isWilted={stats.isWilted}
                    studentName={student.name}
                    className={`Lớp ${currentClass.name}`}
                    flowerColor={student.flowerColor}
                    completedWeeksCount={stats.completedWeeks}
                    totalWeeks={gardenSemester === 1 ? 18 : 17}
                    interactiveWatering={false}
                    size="sm"
                  />

                  {/* Gentle Status Tag */}
                  <div className="mt-2 w-full pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-mono">
                      {gardenSemester === 1 ? '🌸 HK1' : '🌱 HK2'}: GĐ <strong>{stats.stage}/15</strong>
                    </span>

                    {stats.isWilted ? (
                      <span className="text-amber-700 font-bold flex items-center gap-0.5">
                        <AlertCircle className="w-3 h-3 text-amber-600" /> Cần chăm sóc
                      </span>
                    ) : stats.stage >= 12 ? (
                      <span className="text-purple-700 font-bold flex items-center gap-0.5">
                        <Sparkles className="w-3 h-3 text-yellow-500" /> Nở rộ
                      </span>
                    ) : stats.stage >= 2 ? (
                      <span className="text-emerald-700 font-medium">Đang lớn tươi</span>
                    ) : (
                      <span className="text-amber-800 font-medium">
                        {gardenSemester === 2 ? 'Hạt mầm HK2' : 'Hạt trong đất'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
