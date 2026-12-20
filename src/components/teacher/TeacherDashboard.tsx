import React, { useState } from 'react';
import { AppState, SchoolClass, Student, WeeklyLesson, QuizSubmission, PeriodicEvaluation, Question, WeekAccessConfig } from '../../types';
import { getInitialAppState } from '../../utils/sampleData';
import { ClassStudentTab } from './ClassStudentTab';
import { SyllabusTab } from './SyllabusTab';
import { QuestionBankTab } from './QuestionBankTab';
import { ResultsTrackingTab } from './ResultsTrackingTab';
import { PeriodicEvaluationTab } from './PeriodicEvaluationTab';
import { SettingsBackupTab } from './SettingsBackupTab';
import { WeekAccessPanel } from './WeekAccessPanel';
import { UploadedBookRef } from './AiQuizGeneratorModal';
import { ClassGarden } from '../ClassGarden';
import { DEFAULT_WEEK_ACCESS_CONFIG } from '../../utils/weekAccess';
import { Users, Calendar, HelpCircle, CheckSquare, Award, Settings, ArrowLeft, Download, Cloud, CheckCircle2, ShieldCheck, Flower2 } from 'lucide-react';
import { buildStandaloneOfflineHtml } from '../../utils/generateSingleHtml';
import {
  pushClassToCloud,
  deleteClassFromCloud,
  pushStudentToCloud,
  deleteStudentFromCloud,
  pushBatchStudentsToCloud,
  pushLessonToCloud,
  pushAllLessonsToCloud,
  deleteSubmissionFromCloud,
  pushPeriodicEvaluationToCloud,
  deletePeriodicEvaluationFromCloud,
  pushSystemSettingsToCloud,
  pushWeekAccessConfigToCloud,
  uploadFullAppStateToCloud,
} from '../../firebase';

interface TeacherDashboardProps {
  appState: AppState;
  onUpdateState: (newState: AppState) => void;
  onExitTeacherMode: () => void;
  onAddAuditLog: (action: string, details: string) => void;
  isCloudConnected?: boolean;
  onForceSyncCloud?: () => Promise<void>;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  appState,
  onUpdateState,
  onExitTeacherMode,
  onAddAuditLog,
  isCloudConnected,
  onForceSyncCloud,
}) => {
  const [activeTab, setActiveTab] = useState<'classes' | 'garden' | 'syllabus' | 'questions' | 'results' | 'periodic' | 'weekAccess' | 'settings'>('classes');
  const [teacherGardenClassId, setTeacherGardenClassId] = useState<string>(appState.classes[0]?.id || '');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sharedBookRef, setSharedBookRef] = useState<UploadedBookRef | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Subject Handlers
  const handleAddSubject = (subjectName: string) => {
    const trimmed = subjectName.trim();
    if (!trimmed) return;
    const current = appState.subjects || ['Tin học', 'Công nghệ'];
    if (current.includes(trimmed)) {
      triggerToast(`Môn "${trimmed}" đã có trong danh sách!`);
      return;
    }
    const updated = {
      ...appState,
      subjects: [...current, trimmed],
    };
    onUpdateState(updated);
    pushSystemSettingsToCloud(updated.settings).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Thêm môn học', `Thêm môn học mới: ${trimmed}`);
    triggerToast(`Đã thêm môn học: ${trimmed}!`);
  };

  const handleDeleteSubject = (subjectName: string) => {
    const current = appState.subjects || ['Tin học', 'Công nghệ'];
    if (current.length <= 1) {
      triggerToast('Phải có ít nhất 1 môn học trong hệ thống!');
      return;
    }
    const updated = {
      ...appState,
      subjects: current.filter(s => s !== subjectName),
    };
    onUpdateState(updated);
    pushSystemSettingsToCloud(updated.settings).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Xóa môn học', `Xóa môn học: ${subjectName}`);
    triggerToast(`Đã xóa môn học: ${subjectName}`);
  };

  // Week Access Configuration Handler (Instant Real-Time Cloud Synchronization to all browsers)
  const handleUpdateWeekAccessConfig = (newConfig: WeekAccessConfig) => {
    const updated: AppState = {
      ...appState,
      weekAccessConfig: newConfig,
      settings: {
        ...appState.settings,
        weekAccessConfig: newConfig,
      },
    };
    onUpdateState(updated);
    pushWeekAccessConfigToCloud(newConfig).catch(e => console.warn('Cloud sync error for week access:', e));
    onAddAuditLog(
      'Cập nhật khóa tuần',
      `Cấu hình khóa tuần: Chế độ ${
        newConfig.mode === 'current_only'
          ? `Chỉ mở Tuần ${newConfig.currentActiveWeek}`
          : newConfig.mode === 'up_to_current'
          ? `Mở Tuần 1 đến Tuần ${newConfig.currentActiveWeek}`
          : newConfig.mode === 'custom'
          ? 'Tùy biến từng tuần'
          : 'Mở tất cả 35 tuần'
      }`
    );
  };

  // Classes Handlers
  const handleAddClass = (cls: SchoolClass) => {
    const updated = { ...appState, classes: [...appState.classes, cls] };
    onUpdateState(updated);
    pushClassToCloud(cls).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Thêm lớp học', `Tạo mới lớp ${cls.name}`);
  };

  const handleUpdateClass = (cls: SchoolClass) => {
    const updated = {
      ...appState,
      classes: appState.classes.map(c => (c.id === cls.id ? cls : c)),
    };
    onUpdateState(updated);
    pushClassToCloud(cls).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Cập nhật lớp học', `Cập nhật thông tin lớp ${cls.name}`);
  };

  const handleDeleteClass = (classId: string) => {
    const cls = appState.classes.find(c => c.id === classId);
    const updated = {
      ...appState,
      classes: appState.classes.filter(c => c.id !== classId),
      students: appState.students.filter(s => s.classId !== classId),
    };
    onUpdateState(updated);
    deleteClassFromCloud(classId).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Xóa lớp học', `Xóa lớp ${cls?.name || classId}`);
  };

  // Student Handlers
  const handleAddStudent = (student: Student) => {
    const updated = { ...appState, students: [...appState.students, student] };
    onUpdateState(updated);
    pushStudentToCloud(student).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Thêm học sinh', `Thêm học sinh ${student.name}`);
  };

  const handleUpdateStudent = (student: Student) => {
    const updated = {
      ...appState,
      students: appState.students.map(s => (s.id === student.id ? student : s)),
    };
    onUpdateState(updated);
    pushStudentToCloud(student).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Sửa học sinh', `Cập nhật học sinh ${student.name}`);
  };

  const handleDeleteStudent = (studentId: string) => {
    const st = appState.students.find(s => s.id === studentId);
    const updated = {
      ...appState,
      students: appState.students.filter(s => s.id !== studentId),
      submissions: appState.submissions.filter(sub => sub.studentId !== studentId),
    };
    onUpdateState(updated);
    deleteStudentFromCloud(studentId).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Xóa học sinh', `Xóa học sinh ${st?.name || studentId}`);
  };

  const handleBatchDeleteStudents = (studentIds: string[]) => {
    const updated = {
      ...appState,
      students: appState.students.filter(s => !studentIds.includes(s.id)),
      submissions: appState.submissions.filter(sub => !studentIds.includes(sub.studentId)),
    };
    onUpdateState(updated);
    studentIds.forEach(id => deleteStudentFromCloud(id).catch(e => console.warn('Cloud sync error:', e)));
    onAddAuditLog('Xóa nhiều học sinh', `Đã xóa ${studentIds.length} học sinh khỏi danh sách.`);
  };

  const handleResetStudentPassword = (studentId: string) => {
    const st = appState.students.find(s => s.id === studentId);
    const updated = {
      ...appState,
      students: appState.students.map(s => (s.id === studentId ? { ...s, password: '123' } : s)),
    };
    onUpdateState(updated);
    const updatedStudent = updated.students.find(s => s.id === studentId);
    if (updatedStudent) {
      pushStudentToCloud(updatedStudent).catch(e => console.warn('Cloud sync error:', e));
    }
    onAddAuditLog('Đặt lại mật khẩu', `Đặt lại mật khẩu học sinh ${st?.name} về 123`);
    triggerToast(`Đã đặt lại mật khẩu của ${st?.name} về 123!`);
  };

  const handleBatchImportStudents = (newStudents: Student[]) => {
    const updated = {
      ...appState,
      students: [...appState.students, ...newStudents],
    };
    onUpdateState(updated);
    pushBatchStudentsToCloud(newStudents).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Nhập CSV học sinh', `Nhập thêm ${newStudents.length} học sinh từ file CSV.`);
    triggerToast(`Đã nhập thành công ${newStudents.length} học sinh vào hệ thống!`);
  };

  // Reset Student Flower Pot For Semester 2
  const handleResetStudentFlowerForSemester2 = (studentId: string, resetSubmissions: boolean = false) => {
    const st = appState.students.find(s => s.id === studentId);
    if (!st) return;

    const updatedStudent: Student = {
      ...st,
      semester2Reset: true,
      semester2ResetDate: new Date().toISOString(),
      semester2StartWeek: 19,
      activeSemester: 2,
    };

    let newSubmissions = appState.submissions;
    if (resetSubmissions) {
      newSubmissions = appState.submissions.filter(s => !(s.studentId === studentId && s.week >= 19));
      appState.submissions
        .filter(s => s.studentId === studentId && s.week >= 19)
        .forEach(sub => deleteSubmissionFromCloud(sub.id).catch(e => console.warn(e)));
    }

    const updated = {
      ...appState,
      students: appState.students.map(s => (s.id === studentId ? updatedStudent : s)),
      submissions: newSubmissions,
    };

    onUpdateState(updated);
    pushStudentToCloud(updatedStudent).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog(
      'Load chậu hoa HK2',
      `Đã khởi tạo chậu hoa ban đầu Học kì 2 cho học sinh ${st.name} (Lớp ${appState.classes.find(c => c.id === st.classId)?.name})`
    );
  };

  const handleBatchResetStudentFlowerForSemester2 = (studentIds: string[], resetSubmissions: boolean = false) => {
    const updatedStudents: Student[] = [];
    const updatedStudentList = appState.students.map(s => {
      if (studentIds.includes(s.id)) {
        const u: Student = {
          ...s,
          semester2Reset: true,
          semester2ResetDate: new Date().toISOString(),
          semester2StartWeek: 19,
          activeSemester: 2,
        };
        updatedStudents.push(u);
        return u;
      }
      return s;
    });

    let newSubmissions = appState.submissions;
    if (resetSubmissions) {
      newSubmissions = appState.submissions.filter(s => !(studentIds.includes(s.studentId) && s.week >= 19));
      appState.submissions
        .filter(s => studentIds.includes(s.studentId) && s.week >= 19)
        .forEach(sub => deleteSubmissionFromCloud(sub.id).catch(e => console.warn(e)));
    }

    const updated = {
      ...appState,
      students: updatedStudentList,
      submissions: newSubmissions,
    };

    onUpdateState(updated);
    pushBatchStudentsToCloud(updatedStudents).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog(
      'Load chậu hoa HK2 hàng loạt',
      `Đã khởi tạo lại chậu hoa ban đầu Học kì 2 cho ${studentIds.length} học sinh`
    );
  };

  const handleToggleStudentActiveSemester = (studentId: string, semester: 1 | 2) => {
    const st = appState.students.find(s => s.id === studentId);
    if (!st) return;

    const updatedStudent: Student = {
      ...st,
      activeSemester: semester,
    };

    const updated = {
      ...appState,
      students: appState.students.map(s => (s.id === studentId ? updatedStudent : s)),
    };

    onUpdateState(updated);
    pushStudentToCloud(updatedStudent).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog(
      'Chuyển học kì chậu hoa',
      `Chuyển hiển thị chậu hoa của học sinh ${st.name} sang Học kì ${semester}`
    );
  };

  // Lessons Handlers
  const handleUpdateLesson = (lesson: WeeklyLesson) => {
    const updated = {
      ...appState,
      lessons: appState.lessons.map(l => (l.id === lesson.id ? lesson : l)),
    };
    onUpdateState(updated);
    pushLessonToCloud(lesson).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Cập nhật bài học', `Cập nhật Tuần ${lesson.week}: ${lesson.title}`);
  };

  const handleAddLesson = (lesson: WeeklyLesson) => {
    const updated = {
      ...appState,
      lessons: [...appState.lessons, lesson],
    };
    onUpdateState(updated);
    pushLessonToCloud(lesson).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Thêm bài học mới', `Thêm bài học Tuần ${lesson.week}: ${lesson.title}`);
  };

  const handleDeleteLesson = (lessonId: string) => {
    const l = appState.lessons.find(item => item.id === lessonId);
    const updated = {
      ...appState,
      lessons: appState.lessons.filter(item => item.id !== lessonId),
    };
    onUpdateState(updated);
    onAddAuditLog('Xóa bài học', `Xóa bài học Tuần ${l?.week}: ${l?.title}`);
  };

  const handleUpdateLessonQuestions = (lessonId: string, questions: Question[]) => {
    const updated = {
      ...appState,
      lessons: appState.lessons.map(l =>
        l.id === lessonId
          ? {
              ...l,
              questions,
              quizConfig: {
                ...l.quizConfig,
                totalQuestions: questions.length,
              },
            }
          : l
      ),
    };
    onUpdateState(updated);
    const target = updated.lessons.find(l => l.id === lessonId);
    if (target) {
      pushLessonToCloud(target).catch(e => console.warn('Cloud sync error:', e));
    }
    onAddAuditLog('Cập nhật câu hỏi', `Cập nhật danh sách câu hỏi cho bài học ID ${lessonId}`);
  };

  const handleBatchUpdateAllLessons = (updatedLessons: WeeklyLesson[]) => {
    const updated = {
      ...appState,
      lessons: updatedLessons,
    };
    onUpdateState(updated);
    pushAllLessonsToCloud(updatedLessons).catch(e => console.warn('Cloud sync error:', e));
  };

  // Submissions Handlers
  const handleUpdateSubmission = (sub: QuizSubmission) => {
    const updated = {
      ...appState,
      submissions: appState.submissions.map(s => (s.id === sub.id ? sub : s)),
    };
    onUpdateState(updated);
  };

  const handleReopenSubmission = (submissionId: string, reason: string) => {
    const sub = appState.submissions.find(s => s.id === submissionId);
    const updated = {
      ...appState,
      submissions: appState.submissions.filter(s => s.id !== submissionId),
    };
    onUpdateState(updated);
    deleteSubmissionFromCloud(submissionId).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog(
      'Mở lại bài làm',
      `Mở lại bài tuần ${sub?.week} cho học sinh ${sub?.studentName} (${sub?.className}). Lý do: ${reason}`
    );
    triggerToast(`Đã đồng ý xác nhận cho học sinh ${sub?.studentName || ''} làm lại bài!`);
  };

  const handleBatchReopenSubmissions = (submissionIds: string[], reason: string) => {
    const targetSubs = appState.submissions.filter(s => submissionIds.includes(s.id));
    const updated = {
      ...appState,
      submissions: appState.submissions.filter(s => !submissionIds.includes(s.id)),
    };
    onUpdateState(updated);
    submissionIds.forEach(id => {
      deleteSubmissionFromCloud(id).catch(e => console.warn('Cloud sync error:', e));
    });
    onAddAuditLog(
      'Xác nhận cho làm bài lại đồng loạt',
      `Đã đồng ý xác nhận cho ${submissionIds.length} học sinh làm lại bài. Lý do: ${reason}`
    );
    triggerToast(`Đã đồng ý xác nhận cho ${submissionIds.length} học sinh làm lại bài!`);
  };

  // Periodic Evaluations
  const handleSavePeriodicEvaluation = (record: PeriodicEvaluation) => {
    const exists = appState.periodicEvaluations.some(pe => pe.id === record.id || (pe.studentId === record.studentId && pe.period === record.period && pe.subject === record.subject));
    let updatedList: PeriodicEvaluation[] = [];

    if (exists) {
      updatedList = appState.periodicEvaluations.map(pe =>
        pe.studentId === record.studentId && pe.period === record.period && pe.subject === record.subject ? record : pe
      );
    } else {
      updatedList = [...appState.periodicEvaluations, record];
    }

    const updated = { ...appState, periodicEvaluations: updatedList };
    onUpdateState(updated);
    pushPeriodicEvaluationToCloud(record).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Lưu đánh giá định kì', `Cập nhật mức đánh giá (${record.rating}) cho học sinh ${record.studentName}`);
    triggerToast(`Đã lưu đánh giá học sinh ${record.studentName} thành công!`);
  };

  const handleDeletePeriodicEvaluation = (evalId: string, studentName?: string) => {
    const updated = {
      ...appState,
      periodicEvaluations: appState.periodicEvaluations.filter(pe => pe.id !== evalId),
    };
    onUpdateState(updated);
    deletePeriodicEvaluationFromCloud(evalId).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Xóa đánh giá định kì', `Xóa đánh giá định kì của học sinh ${studentName || evalId}`);
  };

  const handleBatchSavePeriodicEvaluations = (records: PeriodicEvaluation[]) => {
    const evalMap = new Map<string, PeriodicEvaluation>();
    appState.periodicEvaluations.forEach(pe => evalMap.set(`${pe.studentId}_${pe.period}_${pe.subject}_${pe.academicYear}`, pe));
    records.forEach(r => {
      evalMap.set(`${r.studentId}_${r.period}_${r.subject}_${r.academicYear}`, r);
      pushPeriodicEvaluationToCloud(r).catch(e => console.warn('Cloud sync error:', e));
    });
    const updated = {
      ...appState,
      periodicEvaluations: Array.from(evalMap.values()),
    };
    onUpdateState(updated);
    onAddAuditLog('Lưu hàng loạt đánh giá định kì', `Đã lưu đánh giá định kì cho ${records.length} học sinh`);
    triggerToast(`Đã lưu thành công đánh giá định kì cho ${records.length} học sinh!`);
  };

  const handleBatchDeletePeriodicEvaluations = (evalIds: string[]) => {
    const idSet = new Set(evalIds);
    const updated = {
      ...appState,
      periodicEvaluations: appState.periodicEvaluations.filter(pe => !idSet.has(pe.id)),
    };
    onUpdateState(updated);
    evalIds.forEach(id => deletePeriodicEvaluationFromCloud(id).catch(e => console.warn('Cloud sync error:', e)));
    onAddAuditLog('Xóa nhiều đánh giá định kì', `Đã xóa ${evalIds.length} bản ghi đánh giá định kì`);
    triggerToast(`Đã xóa ${evalIds.length} bản ghi đánh giá định kì của lớp!`);
  };

  const handleAddAcademicYear = (newYear: string) => {
    const trimmed = newYear.trim();
    if (!trimmed) return;
    const currentList = appState.academicYears || ['2024-2025', '2025-2026', '2026-2027', '2027-2028'];
    if (currentList.includes(trimmed)) {
      triggerToast(`Năm học ${trimmed} đã tồn tại trong hệ thống.`);
      return;
    }
    const updated = {
      ...appState,
      academicYears: [...currentList, trimmed],
    };
    onUpdateState(updated);
    pushSystemSettingsToCloud({
      schoolName: updated.schoolName,
      academicYear: updated.academicYear,
      academicYears: updated.academicYears,
      teacherPasswordHash: updated.teacherPasswordHash,
    }).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Thêm năm học mới', `Thêm năm học ${trimmed} vào hệ thống.`);
  };

  const handleSetActiveAcademicYear = (year: string) => {
    const updated = {
      ...appState,
      academicYear: year,
    };
    onUpdateState(updated);
    pushSystemSettingsToCloud({
      schoolName: updated.schoolName,
      academicYear: updated.academicYear,
      academicYears: updated.academicYears,
      teacherPasswordHash: updated.teacherPasswordHash,
    }).catch(e => console.warn('Cloud sync error:', e));
    onAddAuditLog('Đổi năm học làm việc', `Chuyển năm học làm việc sang ${year}`);
  };

  const handleChangeTeacherPassword = async (newPass: string) => {
    const trimmed = newPass.trim();
    if (!trimmed) return;
    const updated = {
      ...appState,
      teacherPasswordHash: trimmed,
    };
    onUpdateState(updated);

    try {
      await pushSystemSettingsToCloud({
        teacherPasswordHash: trimmed,
        schoolName: updated.schoolName,
        academicYear: updated.academicYear,
        academicYears: updated.academicYears,
      });
      triggerToast('Đã đổi mật khẩu thành công và đồng bộ tới TẤT CẢ các trình duyệt!');
    } catch (err) {
      console.warn('Lỗi khi đồng bộ mật khẩu giáo viên lên đám mây:', err);
      triggerToast('Đã lưu mật khẩu cục bộ (đang kết nối đồng bộ đám mây)');
    }

    onAddAuditLog('Đổi mật khẩu giáo viên', 'Mật khẩu quản trị giáo viên đã được thay đổi và đồng bộ tức thì trên toàn hệ thống.');
  };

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
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
            <span>Khu vực Quản trị Giáo viên</span>
            <span>•</span>
            <span>Cô Oanh Tin học</span>
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
            Vườn Hoa Học Tập – Trường Tiểu học Chi Lăng
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản lý kế hoạch dạy học 35 tuần, ngân hàng trắc nghiệm, theo dõi và tổng hợp đánh giá định kì theo TT 27/2020/TT-BGDĐT.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Academic Year selector */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
            <span className="font-semibold text-emerald-800">Năm học:</span>
            <select
              value={appState.academicYear}
              onChange={e => handleSetActiveAcademicYear(e.target.value)}
              className="bg-white border border-emerald-300 text-emerald-900 rounded-lg px-2 py-0.5 font-bold cursor-pointer"
            >
              {(appState.academicYears || ['2024-2025', '2025-2026', '2026-2027', '2027-2028']).map(yr => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* Cloud Sync Button */}
          {onForceSyncCloud && (
            <button
              onClick={() => {
                onForceSyncCloud();
                alert('Đang đồng bộ dữ liệu lên đám mây trực tuyến!');
              }}
              className="px-3.5 py-2 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-sky-200 cursor-pointer"
              title="Đồng bộ toàn bộ dữ liệu lên đám mây trực tuyến"
            >
              <Cloud className="w-3.5 h-3.5 text-sky-600" />
              <span>Đồng bộ Đám mây</span>
            </button>
          )}

          <button
            onClick={handleDownloadStandaloneHtml}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-emerald-200 cursor-pointer"
            title="Tải trọn gói file HTML duy nhất chạy không cần mạng"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tải file HTML offline</span>
          </button>

          <button
            onClick={onExitTeacherMode}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Khu vực Học sinh</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-1.5 p-1.5 bg-slate-200/60 rounded-2xl overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('classes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'classes'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-600" />
          <span>1. Quản lý Lớp & Học sinh</span>
        </button>

        <button
          onClick={() => setActiveTab('garden')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'garden'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Flower2 className="w-4 h-4 text-pink-500" />
          <span>Vườn hoa cả lớp</span>
        </button>

        <button
          onClick={() => setActiveTab('syllabus')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'syllabus'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4 text-sky-600" />
          <span>2. Kế hoạch 35 tuần</span>
        </button>

        <button
          onClick={() => setActiveTab('questions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'questions'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HelpCircle className="w-4 h-4 text-amber-600" />
          <span>3. Ngân hàng câu hỏi</span>
        </button>

        <button
          onClick={() => setActiveTab('results')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'results'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CheckSquare className="w-4 h-4 text-teal-600" />
          <span>4. Theo dõi kết quả & Đánh giá</span>
        </button>

        <button
          onClick={() => setActiveTab('periodic')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'periodic'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Award className="w-4 h-4 text-purple-600" />
          <span>5. Tổng hợp Đánh giá Định kì</span>
        </button>

        <button
          onClick={() => setActiveTab('weekAccess')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'weekAccess'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-amber-500" />
          <span>6. Mở/Khóa bài tập tuần</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-600" />
          <span>7. Cài đặt & Môn học</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'classes' && (
          <ClassStudentTab
            classes={appState.classes}
            students={appState.students}
            submissions={appState.submissions}
            academicYears={appState.academicYears || ['2024-2025', '2025-2026', '2026-2027', '2027-2028']}
            currentAcademicYear={appState.academicYear}
            onAddClass={handleAddClass}
            onUpdateClass={handleUpdateClass}
            onDeleteClass={handleDeleteClass}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onBatchDeleteStudents={handleBatchDeleteStudents}
            onResetStudentPassword={handleResetStudentPassword}
            onBatchImportStudents={handleBatchImportStudents}
            onResetStudentFlowerForSemester2={handleResetStudentFlowerForSemester2}
            onBatchResetStudentFlowerForSemester2={handleBatchResetStudentFlowerForSemester2}
            onToggleStudentActiveSemester={handleToggleStudentActiveSemester}
          />
        )}

        {activeTab === 'garden' && (
          <ClassGarden
            currentClass={
              appState.classes.find(c => c.id === teacherGardenClassId) ||
              appState.classes[0]
            }
            allClasses={appState.classes}
            students={appState.students}
            submissions={appState.submissions}
            isTeacherView={true}
            currentActiveWeek={
              appState.weekAccessConfig?.currentActiveWeek ||
              appState.settings?.weekAccessConfig?.currentActiveWeek ||
              1
            }
            onSelectClass={id => setTeacherGardenClassId(id)}
          />
        )}

        {activeTab === 'syllabus' && (
          <SyllabusTab
            lessons={appState.lessons}
            classes={appState.classes}
            subjects={appState.subjects || ['Tin học', 'Công nghệ']}
            onUpdateLesson={handleUpdateLesson}
            onAddLesson={handleAddLesson}
            onDeleteLesson={handleDeleteLesson}
            onUpdateLessonQuestions={handleUpdateLessonQuestions}
            onBatchUpdateAllLessons={handleBatchUpdateAllLessons}
            onAddAuditLog={onAddAuditLog}
            sharedBookRef={sharedBookRef}
            onUpdateSharedBookRef={setSharedBookRef}
          />
        )}

        {activeTab === 'questions' && (
          <QuestionBankTab
            lessons={appState.lessons}
            subjects={appState.subjects || ['Tin học', 'Công nghệ']}
            onUpdateLessonQuestions={handleUpdateLessonQuestions}
            onBatchUpdateAllLessons={handleBatchUpdateAllLessons}
            onAddAuditLog={onAddAuditLog}
            sharedBookRef={sharedBookRef}
            onUpdateSharedBookRef={setSharedBookRef}
          />
        )}

        {activeTab === 'results' && (
          <ResultsTrackingTab
            submissions={appState.submissions}
            students={appState.students}
            classes={appState.classes}
            lessons={appState.lessons}
            subjects={appState.subjects || ['Tin học', 'Công nghệ']}
            onUpdateSubmission={handleUpdateSubmission}
            onReopenSubmission={handleReopenSubmission}
            onBatchReopenSubmissions={handleBatchReopenSubmissions}
            onAddAuditLog={onAddAuditLog}
          />
        )}

        {activeTab === 'periodic' && (
          <PeriodicEvaluationTab
            classes={appState.classes}
            students={appState.students}
            lessons={appState.lessons}
            submissions={appState.submissions}
            periodicEvaluations={appState.periodicEvaluations}
            academicYears={appState.academicYears || ['2024-2025', '2025-2026', '2026-2027', '2027-2028']}
            currentAcademicYear={appState.academicYear}
            subjects={appState.subjects || ['Tin học', 'Công nghệ']}
            onSavePeriodicEvaluation={handleSavePeriodicEvaluation}
            onDeletePeriodicEvaluation={handleDeletePeriodicEvaluation}
            onBatchSavePeriodicEvaluations={handleBatchSavePeriodicEvaluations}
            onBatchDeletePeriodicEvaluations={handleBatchDeletePeriodicEvaluations}
            onAddAcademicYear={handleAddAcademicYear}
          />
        )}

        {activeTab === 'weekAccess' && (
          <WeekAccessPanel
            config={appState.weekAccessConfig || appState.settings.weekAccessConfig || DEFAULT_WEEK_ACCESS_CONFIG}
            onUpdateConfig={handleUpdateWeekAccessConfig}
            onAddAuditLog={onAddAuditLog}
            isCloudConnected={isCloudConnected}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsBackupTab
            appState={appState}
            onRestoreState={onUpdateState}
            onResetToSampleData={() => onUpdateState(loadInitialDataFallback())}
            onChangeTeacherPassword={handleChangeTeacherPassword}
            onAddAcademicYear={handleAddAcademicYear}
            onSetActiveAcademicYear={handleSetActiveAcademicYear}
            onAddSubject={handleAddSubject}
            onDeleteSubject={handleDeleteSubject}
            onUpdateWeekAccessConfig={handleUpdateWeekAccessConfig}
            onAddAuditLog={onAddAuditLog}
            isCloudConnected={isCloudConnected}
            onForceSyncCloud={onForceSyncCloud}
          />
        )}
      </div>

      {/* Floating Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

// Helper for resetting
function loadInitialDataFallback(): AppState {
  return getInitialAppState();
}
