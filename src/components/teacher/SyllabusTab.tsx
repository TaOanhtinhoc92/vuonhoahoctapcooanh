import React, { useState } from 'react';
import { WeeklyLesson, SchoolClass, Grade, Subject, Question } from '../../types';
import { Calendar, CheckCircle2, Clock, Eye, Edit3, Plus, Trash2, X, Sparkles, Layers, Check } from 'lucide-react';
import { AiQuizGeneratorModal, UploadedBookRef } from './AiQuizGeneratorModal';

interface SyllabusTabProps {
  lessons: WeeklyLesson[];
  classes: SchoolClass[];
  subjects?: string[];
  onUpdateLesson: (lesson: WeeklyLesson) => void;
  onAddLesson: (lesson: WeeklyLesson) => void;
  onDeleteLesson: (lessonId: string) => void;
  onUpdateLessonQuestions?: (lessonId: string, questions: Question[]) => void;
  onBatchUpdateAllLessons?: (updatedLessons: WeeklyLesson[]) => void;
  onAddAuditLog?: (action: string, details: string) => void;
  sharedBookRef?: UploadedBookRef | null;
  onUpdateSharedBookRef?: (ref: UploadedBookRef | null) => void;
}

export const SyllabusTab: React.FC<SyllabusTabProps> = ({
  lessons,
  classes,
  subjects = ['Tin học', 'Công nghệ'],
  onUpdateLesson,
  onAddLesson,
  onDeleteLesson,
  onUpdateLessonQuestions,
  onBatchUpdateAllLessons,
  onAddAuditLog,
  sharedBookRef,
  onUpdateSharedBookRef,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<Grade>(3);
  const [selectedSubject, setSelectedSubject] = useState<Subject>(subjects[0] || 'Tin học');
  const [editingLesson, setEditingLesson] = useState<WeeklyLesson | null>(null);
  const [previewLesson, setPreviewLesson] = useState<WeeklyLesson | null>(null);
  const [aiTargetLesson, setAiTargetLesson] = useState<WeeklyLesson | null>(null);
  const [aiInitialMode, setAiInitialMode] = useState<'single' | 'batch'>('single');
  const [localBookRef, setLocalBookRef] = useState<UploadedBookRef | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const effectiveBookRef = sharedBookRef !== undefined ? sharedBookRef : localBookRef;
  const setEffectiveBookRef = onUpdateSharedBookRef || setLocalBookRef;

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filter lessons
  const filteredLessons = lessons
    .filter(l => l.grade === selectedGrade && l.subject === selectedSubject)
    .sort((a, b) => a.week - b.week);

  const handleToggleTaught = (lesson: WeeklyLesson) => {
    onUpdateLesson({
      ...lesson,
      isTaught: !lesson.isTaught,
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson) return;
    onUpdateLesson(editingLesson);
    setEditingLesson(null);
  };

  const handleOpenAdd = () => {
    const nextWeek = filteredLessons.length > 0 ? Math.max(...filteredLessons.map(l => l.week)) + 1 : 1;
    const newLesson: WeeklyLesson = {
      id: `lesson_custom_${Date.now()}`,
      week: Math.min(nextWeek, 35),
      grade: selectedGrade,
      subject: selectedSubject,
      title: `Bài học Tuần ${nextWeek}`,
      description: 'Nội dung bài học và thực hành kỹ năng.',
      isTaught: false,
      hasQuiz: true,
      targetClassIds: [],
      quizConfig: {
        timeLimitMinutes: 15,
        passingScore: 7,
        totalQuestions: 4,
        openDate: '2025-09-01',
        dueDate: '2026-05-30',
      },
      questions: [
        {
          id: `q_new_${Date.now()}_1`,
          prompt: 'Thao tác nào sau đây là đúng khi sử dụng máy tính an toàn?',
          options: [
            'Thực hiện tuần tự theo hướng dẫn của giáo viên',
            'Tự ý rút dây điện nguồn',
            'Mang nước ngọt vào bàn máy',
            'Bật tắt máy tính liên tục',
          ],
          correctIndex: 0,
          explanation: 'Luôn tuân theo hướng dẫn của thầy cô để đảm bảo an toàn.',
        },
      ],
    };
    onAddLesson(newLesson);
    setEditingLesson(newLesson);
  };

  const handleApplySingleAiQuestions = (
    lessonId: string,
    newQuestions: Question[],
    mode: 'append' | 'replace'
  ) => {
    const target = lessons.find(l => l.id === lessonId);
    if (!target) return;
    const finalQuestions =
      mode === 'replace' ? newQuestions : [...(target.questions || []), ...newQuestions];

    if (onUpdateLessonQuestions) {
      onUpdateLessonQuestions(lessonId, finalQuestions);
    } else {
      onUpdateLesson({
        ...target,
        questions: finalQuestions,
        quizConfig: {
          ...target.quizConfig,
          totalQuestions: finalQuestions.length,
        },
      });
    }

    if (onAddAuditLog) {
      onAddAuditLog(
        'AI soạn câu hỏi từ Kế hoạch 35 tuần',
        `AI đã soạn ${newQuestions.length} câu hỏi cho Tuần ${target.week} (${target.title}).`
      );
    }
    triggerToast(`Đã lưu ${newQuestions.length} câu hỏi AI vào Tuần ${target.week}: ${target.title}`);
  };

  const handleApplyBatchAiQuestions = (
    updates: Array<{ lessonId: string; questions: Question[] }>,
    mode: 'append' | 'replace'
  ) => {
    const updateMap = new Map(updates.map(u => [u.lessonId, u.questions]));
    const updatedLessons = lessons.map(l => {
      const incoming = updateMap.get(l.id);
      if (!incoming) return l;
      const finalQuestions =
        mode === 'replace' ? incoming : [...(l.questions || []), ...incoming];
      return {
        ...l,
        questions: finalQuestions,
        quizConfig: {
          ...l.quizConfig,
          totalQuestions: finalQuestions.length,
        },
      };
    });

    if (onBatchUpdateAllLessons) {
      onBatchUpdateAllLessons(updatedLessons);
    } else {
      updatedLessons.forEach(l => {
        if (updateMap.has(l.id)) {
          onUpdateLesson(l);
        }
      });
    }

    const totalSaved = updates.reduce((sum, u) => sum + u.questions.length, 0);
    if (onAddAuditLog) {
      onAddAuditLog(
        'AI soạn hàng loạt câu hỏi',
        `AI đã soạn và lưu ${totalSaved} câu hỏi cho ${updates.length} tuần học từ Kế hoạch 35 tuần.`
      );
    }
    triggerToast(`Đã lưu thành công ${totalSaved} câu hỏi AI cho ${updates.length} tuần học!`);
  };

  return (
    <div className="space-y-6 relative">
      {toastMessage && (
        <div className="fixed top-18 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-xs font-bold">
          <Check className="w-4 h-4 text-emerald-200" />
          <span>{toastMessage}</span>
        </div>
      )}
      {/* Filters Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-semibold">Khối lớp:</span>
            <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
              {([1, 2, 3, 4, 5] as Grade[]).map(g => (
                <button
                  key={g}
                  onClick={() => setSelectedGrade(g)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedGrade === g
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Khối {g}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-semibold">Môn học:</span>
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl">
              {subjects.map(subj => (
                <button
                  key={subj}
                  onClick={() => setSelectedSubject(subj)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedSubject === subj
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filteredLessons.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setAiInitialMode('batch');
                setAiTargetLesson(filteredLessons[0]);
              }}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Dùng AI soạn câu hỏi trắc nghiệm hàng loạt cho nhiều tuần từ file sách"
            >
              <Layers className="w-3.5 h-3.5 text-amber-300" />
              <span>AI Soạn hàng loạt</span>
            </button>
          )}

          <button
            onClick={handleOpenAdd}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm bài học mới
          </button>
        </div>
      </div>

      {/* 35-Week Curriculum Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLessons.map(lesson => {
          const qCount = lesson.questions?.length || 0;

          return (
            <div
              key={lesson.id}
              className={`bg-white rounded-2xl p-4 border transition-all shadow-xs flex flex-col justify-between ${
                lesson.isTaught
                  ? 'border-emerald-200 bg-emerald-50/20'
                  : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="bg-emerald-100 text-emerald-800 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                    Tuần {lesson.week}
                  </span>
                  <button
                    onClick={() => handleToggleTaught(lesson)}
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-colors ${
                      lesson.isTaught
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {lesson.isTaught ? 'Đã dạy' : 'Chưa dạy'}
                  </button>
                </div>

                <h4 className="text-sm font-bold text-slate-800 line-clamp-2 mb-1">
                  {lesson.title}
                </h4>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                  {lesson.description}
                </p>
              </div>

              {/* Footer info */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-500 font-mono text-[11px]">
                  <span>{qCount} câu hỏi</span>
                  <span>•</span>
                  <span>Đạt ≥ {lesson.quizConfig?.passingScore || 7}đ</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAiInitialMode('single');
                      setAiTargetLesson(lesson);
                    }}
                    className="px-2 py-1 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title="Dùng AI đọc sách & soạn câu hỏi cho bài học này"
                  >
                    <Sparkles className="w-3 h-3 text-indigo-600" />
                    <span>AI Soạn đề</span>
                  </button>
                  <button
                    onClick={() => setPreviewLesson(lesson)}
                    className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-sky-50 transition-colors cursor-pointer"
                    title="Xem trước đề kiểm tra"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setEditingLesson(lesson)}
                    className="p-1.5 text-slate-400 hover:text-emerald-700 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer"
                    title="Chỉnh sửa bài học"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Bạn có chắc muốn xóa bài học Tuần ${lesson.week}: "${lesson.title}"?`)) {
                        onDeleteLesson(lesson.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Xóa bài học"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Lesson Modal */}
      {editingLesson && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-800">
                Chỉnh sửa bài học Tuần {editingLesson.week} - Khối {editingLesson.grade}
              </h3>
              <button onClick={() => setEditingLesson(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Tuần học (1 - 35):</label>
                  <input
                    type="number"
                    min={1}
                    max={35}
                    value={editingLesson.week}
                    onChange={e => setEditingLesson({ ...editingLesson, week: parseInt(e.target.value, 10) || 1 })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Môn học:</label>
                  <select
                    value={editingLesson.subject}
                    onChange={e => setEditingLesson({ ...editingLesson, subject: e.target.value as Subject })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    {subjects.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Tên bài học:</label>
                <input
                  type="text"
                  value={editingLesson.title}
                  onChange={e => setEditingLesson({ ...editingLesson, title: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Mô tả tóm tắt nội dung:</label>
                <textarea
                  rows={2}
                  value={editingLesson.description}
                  onChange={e => setEditingLesson({ ...editingLesson, description: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Ngưỡng điểm đạt (/10):</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    step={0.5}
                    value={editingLesson.quizConfig?.passingScore || 7}
                    onChange={e =>
                      setEditingLesson({
                        ...editingLesson,
                        quizConfig: {
                          ...editingLesson.quizConfig,
                          passingScore: parseFloat(e.target.value) || 7,
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Thời gian làm (phút, 0=vô hạn):</label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={editingLesson.quizConfig?.timeLimitMinutes || 15}
                    onChange={e =>
                      setEditingLesson({
                        ...editingLesson,
                        quizConfig: {
                          ...editingLesson.quizConfig,
                          timeLimitMinutes: parseInt(e.target.value, 10) || 0,
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLesson.isTaught}
                    onChange={e => setEditingLesson({ ...editingLesson, isTaught: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600"
                  />
                  <span>Đã dạy bài này trên lớp</span>
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingLesson(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Quiz Test Modal */}
      {previewLesson && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full mr-2">
                  Tuần {previewLesson.week}
                </span>
                <h3 className="text-base font-bold text-slate-800 inline">
                  Xem trước đề kiểm tra: {previewLesson.title}
                </h3>
              </div>
              <button onClick={() => setPreviewLesson(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {(previewLesson.questions || []).map((q, qIdx) => (
                <div key={q.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                  <div className="font-bold text-slate-800 mb-2">
                    Câu {qIdx + 1}: {q.prompt}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
                    {q.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className={`p-2 rounded-xl border ${
                          optIdx === q.correctIndex
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="font-bold mr-1">{['A', 'B', 'C', 'D'][optIdx]}.</span> {opt}
                        {optIdx === q.correctIndex && ' (Đáp án đúng)'}
                      </div>
                    ))}
                  </div>
                  {q.explanation && (
                    <div className="text-[11px] text-sky-800 bg-sky-50 p-2 rounded-xl">
                      <strong>Giải thích: </strong>{q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setPreviewLesson(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                Đóng xem trước
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Quiz Generator Modal */}
      {aiTargetLesson && (
        <AiQuizGeneratorModal
          isOpen={Boolean(aiTargetLesson)}
          onClose={() => setAiTargetLesson(null)}
          lesson={aiTargetLesson}
          allLessons={lessons}
          subjects={subjects}
          initialMode={aiInitialMode}
          cachedBookRef={effectiveBookRef}
          onUpdateCachedBookRef={setEffectiveBookRef}
          onApplyQuestions={handleApplySingleAiQuestions}
          onApplyBatchQuestions={handleApplyBatchAiQuestions}
        />
      )}
    </div>
  );
};
