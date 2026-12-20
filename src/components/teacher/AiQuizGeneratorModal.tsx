import React, { useState, useRef, useEffect } from 'react';
import { WeeklyLesson, Question, Grade, Subject } from '../../types';
import {
  Sparkles,
  Upload,
  FileText,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  BookOpen,
  RefreshCw,
  Edit3,
  Layers,
  ChevronDown,
  ChevronUp,
  Square,
  Play,
} from 'lucide-react';

export interface UploadedBookRef {
  id: string;
  mode: 'gemini_file' | 'extracted_text';
  fileUri?: string;
  geminiFileName?: string;
  mimeType: string;
  fileName: string;
  size: number;
  charCount?: number;
  expiresAt?: string;
}

interface BatchWeekResult {
  lessonId: string;
  week: number;
  lessonTitle: string;
  status: 'idle' | 'pending' | 'running' | 'success' | 'error';
  questions: Question[];
  matchedSection?: string;
  error?: string;
}

interface AiQuizGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  lesson: WeeklyLesson;
  allLessons?: WeeklyLesson[];
  subjects?: string[];
  initialMode?: 'single' | 'batch';
  cachedBookRef: UploadedBookRef | null;
  onUpdateCachedBookRef: (bookRef: UploadedBookRef | null) => void;
  onApplyQuestions: (lessonId: string, questions: Question[], mode: 'append' | 'replace') => void;
  onApplyBatchQuestions?: (
    updates: Array<{ lessonId: string; questions: Question[] }>,
    mode: 'append' | 'replace'
  ) => void;
}

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AiQuizGeneratorModal: React.FC<AiQuizGeneratorModalProps> = ({
  isOpen,
  onClose,
  lesson,
  allLessons = [],
  subjects = ['Tin học', 'Công nghệ'],
  initialMode = 'single',
  cachedBookRef,
  onUpdateCachedBookRef,
  onApplyQuestions,
  onApplyBatchQuestions,
}) => {
  const [activeMode, setActiveMode] = useState<'single' | 'batch'>(initialMode);

  // Single-week states
  const [lessonTitle, setLessonTitle] = useState(lesson.title);
  const [lessonDescription, setLessonDescription] = useState(lesson.description || '');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'mixed'>('mixed');
  const [bookText, setBookText] = useState('');
  const [extraPrompt, setExtraPrompt] = useState('');
  const [saveMode, setSaveMode] = useState<'append' | 'replace'>(
    lesson.questions && lesson.questions.length > 0 ? 'append' : 'replace'
  );

  // Shared upload states
  const [isUploadingBook, setIsUploadingBook] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Single-week generation output
  const [isGenerating, setIsGenerating] = useState(false);
  const [matchedSection, setMatchedSection] = useState<string>('');
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);

  // Batch multi-week states
  const [batchGrade, setBatchGrade] = useState<Grade>(lesson.grade);
  const [batchSubject, setBatchSubject] = useState<Subject>(lesson.subject);
  const [selectedBatchLessonIds, setSelectedBatchLessonIds] = useState<string[]>([]);
  const [batchQuestionsPerWeek, setBatchQuestionsPerWeek] = useState<number>(5);
  const [batchDifficulty, setBatchDifficulty] = useState<'easy' | 'medium' | 'mixed'>('mixed');
  const [batchSaveMode, setBatchSaveMode] = useState<'append' | 'replace'>('append');
  const [batchExtraPrompt, setBatchExtraPrompt] = useState('');
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [batchResults, setBatchResults] = useState<Record<string, BatchWeekResult>>({});
  const [expandedBatchLessonId, setExpandedBatchLessonId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortBatchRef = useRef<boolean>(false);

  // Sync fields when modal opens or active lesson changes
  useEffect(() => {
    if (isOpen) {
      setActiveMode(initialMode);
      setLessonTitle(lesson.title);
      setLessonDescription(lesson.description || '');
      setSaveMode(lesson.questions && lesson.questions.length > 0 ? 'append' : 'replace');
      setErrorMessage(null);
      setMatchedSection('');
      setGeneratedQuestions([]);
      setSelectedQuestionIds([]);
      setEditingDraftId(null);
      setBatchGrade(lesson.grade);
      setBatchSubject(lesson.subject);
      setExpandedBatchLessonId(null);
      abortBatchRef.current = false;
    }
  }, [isOpen, initialMode, lesson.id, lesson.title, lesson.description, lesson.questions, lesson.grade, lesson.subject]);

  const batchCandidateLessons = allLessons
    .filter(l => l.grade === batchGrade && l.subject === batchSubject)
    .sort((a, b) => a.week - b.week);

  // Auto-preselect empty lessons in batch mode when filter changes and none selected yet
  useEffect(() => {
    if (!isOpen) return;
    const emptyIds = batchCandidateLessons
      .filter(l => !l.questions || l.questions.length === 0)
      .slice(0, 5)
      .map(l => l.id);
    if (emptyIds.length > 0) {
      setSelectedBatchLessonIds(emptyIds);
    } else if (batchCandidateLessons.length > 0) {
      setSelectedBatchLessonIds([batchCandidateLessons[0].id]);
    } else {
      setSelectedBatchLessonIds([]);
    }
    setBatchResults({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchGrade, batchSubject, isOpen]);

  if (!isOpen) return null;

  const handleProcessFile = async (file: File) => {
    setErrorMessage(null);

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage(
        `File "${file.name}" (${formatFileSize(file.size)}) vượt quá giới hạn 50MB. Cô giáo vui lòng chọn file nhỏ hơn nhé.`
      );
      return;
    }

    const lower = file.name.toLowerCase();
    const isSupported =
      file.type === 'application/pdf' ||
      file.type.startsWith('image/') ||
      file.type.startsWith('text/') ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      /\.(pdf|docx|txt|md|csv|png|jpg|jpeg|webp)$/.test(lower);

    if (!isSupported) {
      setErrorMessage(
        `Định dạng file "${file.name}" chưa hỗ trợ. Vui lòng dùng file PDF (.pdf), Word (.docx), ảnh trang sách (.png/.jpg) hoặc văn bản (.txt).`
      );
      return;
    }

    setIsUploadingBook(true);
    setUploadStatusText(
      lower.endsWith('.pdf')
        ? `Đang tải file PDF (${formatFileSize(file.size)}) và lập chỉ mục AI...`
        : `Đang đọc tài liệu "${file.name}"...`
    );

    try {
      const response = await fetch('/api/ai/upload-book', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'X-File-Name': encodeURIComponent(file.name),
          'X-Mime-Type': file.type || 'application/octet-stream',
        },
        body: file,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.bookRef) {
        throw new Error(data.error || `Không thể tải lên file (${response.status})`);
      }

      onUpdateCachedBookRef(data.bookRef as UploadedBookRef);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi khi tải file sách lên máy chủ.';
      setErrorMessage(msg);
    } finally {
      setIsUploadingBook(false);
      setUploadStatusText('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleProcessFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleProcessFile(file);
    }
  };

  const requestGenerateQuizForLesson = async (params: {
    targetLessonTitle: string;
    targetLessonDescription: string;
    targetGrade: number;
    targetSubject: string;
    targetWeek: number;
    count: number;
    diff: 'easy' | 'medium' | 'mixed';
    extra: string;
    pastedBookText: string;
  }) => {
    const response = await fetch('/api/ai/generate-quiz', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        lessonTitle: params.targetLessonTitle,
        lessonDescription: params.targetLessonDescription,
        grade: params.targetGrade,
        subject: params.targetSubject,
        week: params.targetWeek,
        questionCount: params.count,
        difficulty: params.diff,
        extraPrompt: params.extra,
        bookText: params.pastedBookText,
        bookRef: cachedBookRef,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 410 && data.code === 'BOOK_REF_EXPIRED') {
      onUpdateCachedBookRef(null);
      throw new Error(data.error || 'Tài liệu sách đã hết hạn trên máy chủ. Vui lòng tải lại file sách.');
    }

    if (!response.ok) {
      throw new Error(data.error || `Lỗi máy chủ (${response.status})`);
    }

    const items: Question[] = Array.isArray(data.questions) ? data.questions : [];
    if (items.length === 0) {
      throw new Error('AI không tạo được câu hỏi nào phù hợp. Vui lòng thử bổ sung mô tả hoặc kiểm tra tên bài học.');
    }

    return {
      questions: items,
      matchedSection: typeof data.matchedSection === 'string' ? data.matchedSection : '',
    };
  };

  // Single-week generation handler
  const handleGenerateSingle = async () => {
    if (!lessonTitle.trim() && !cachedBookRef && !bookText.trim()) {
      setErrorMessage('Vui lòng nhập Tên bài học hoặc đưa lên file sách / nội dung sách để AI soạn bài.');
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const result = await requestGenerateQuizForLesson({
        targetLessonTitle: lessonTitle.trim(),
        targetLessonDescription: lessonDescription.trim(),
        targetGrade: lesson.grade,
        targetSubject: lesson.subject,
        targetWeek: lesson.week,
        count: questionCount,
        diff: difficulty,
        extra: extraPrompt.trim(),
        pastedBookText: bookText.trim(),
      });

      setMatchedSection(result.matchedSection);
      setGeneratedQuestions(result.questions);
      setSelectedQuestionIds(result.questions.map(q => q.id));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Có lỗi xảy ra khi kết nối AI.';
      setErrorMessage(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleSelectQuestion = (id: string) => {
    setSelectedQuestionIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const updateDraftQuestion = (id: string, patch: Partial<Question>) => {
    setGeneratedQuestions(prev => prev.map(q => (q.id === id ? { ...q, ...patch } : q)));
  };

  const updateDraftOption = (id: string, optIdx: number, val: string) => {
    setGeneratedQuestions(prev =>
      prev.map(q => {
        if (q.id !== id) return q;
        const nextOpts: [string, string, string, string] = [...q.options] as [string, string, string, string];
        nextOpts[optIdx] = val;
        return { ...q, options: nextOpts };
      })
    );
  };

  const handleConfirmApplySingle = () => {
    const chosen = generatedQuestions.filter(q => selectedQuestionIds.includes(q.id));
    if (chosen.length === 0) return;
    onApplyQuestions(lesson.id, chosen, saveMode);
    onClose();
  };

  // Batch multi-week handlers
  const toggleBatchLessonId = (lessonId: string) => {
    setSelectedBatchLessonIds(prev =>
      prev.includes(lessonId) ? prev.filter(id => id !== lessonId) : [...prev, lessonId]
    );
  };

  const handleStartBatchGenerate = async () => {
    const targets = batchCandidateLessons.filter(l => selectedBatchLessonIds.includes(l.id));
    if (targets.length === 0) {
      setErrorMessage('Vui lòng chọn ít nhất 1 tuần học để AI soạn đề.');
      return;
    }

    setErrorMessage(null);
    abortBatchRef.current = false;
    setIsBatchRunning(true);

    // Initialize pending status for all selected lessons (keep already succeeded if re-running? No, reset target selection)
    const initialMap: Record<string, BatchWeekResult> = {};
    targets.forEach(t => {
      initialMap[t.id] = {
        lessonId: t.id,
        week: t.week,
        lessonTitle: t.title,
        status: 'pending',
        questions: [],
      };
    });
    setBatchResults(initialMap);

    for (const target of targets) {
      if (abortBatchRef.current) {
        break;
      }

      setBatchResults(prev => ({
        ...prev,
        [target.id]: {
          ...(prev[target.id] || {
            lessonId: target.id,
            week: target.week,
            lessonTitle: target.title,
            questions: [],
          }),
          status: 'running',
          error: undefined,
        },
      }));

      try {
        const res = await requestGenerateQuizForLesson({
          targetLessonTitle: target.title,
          targetLessonDescription: target.description || '',
          targetGrade: target.grade,
          targetSubject: target.subject,
          targetWeek: target.week,
          count: batchQuestionsPerWeek,
          diff: batchDifficulty,
          extra: batchExtraPrompt.trim(),
          pastedBookText: '',
        });

        setBatchResults(prev => ({
          ...prev,
          [target.id]: {
            lessonId: target.id,
            week: target.week,
            lessonTitle: target.title,
            status: 'success',
            questions: res.questions,
            matchedSection: res.matchedSection,
          },
        }));
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Lỗi kết nối AI.';
        setBatchResults(prev => ({
          ...prev,
          [target.id]: {
            lessonId: target.id,
            week: target.week,
            lessonTitle: target.title,
            status: 'error',
            questions: [],
            error: errMsg,
          },
        }));
      }
    }

    setIsBatchRunning(false);
  };

  const handleRetrySingleBatchWeek = async (target: WeeklyLesson) => {
    setBatchResults(prev => ({
      ...prev,
      [target.id]: {
        ...(prev[target.id] || {
          lessonId: target.id,
          week: target.week,
          lessonTitle: target.title,
          questions: [],
        }),
        status: 'running',
        error: undefined,
      },
    }));

    try {
      const res = await requestGenerateQuizForLesson({
        targetLessonTitle: target.title,
        targetLessonDescription: target.description || '',
        targetGrade: target.grade,
        targetSubject: target.subject,
        targetWeek: target.week,
        count: batchQuestionsPerWeek,
        diff: batchDifficulty,
        extra: batchExtraPrompt.trim(),
        pastedBookText: '',
      });

      setBatchResults(prev => ({
        ...prev,
        [target.id]: {
          lessonId: target.id,
          week: target.week,
          lessonTitle: target.title,
          status: 'success',
          questions: res.questions,
          matchedSection: res.matchedSection,
        },
      }));
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Lỗi kết nối AI.';
      setBatchResults(prev => ({
        ...prev,
        [target.id]: {
          lessonId: target.id,
          week: target.week,
          lessonTitle: target.title,
          status: 'error',
          questions: [],
          error: errMsg,
        },
      }));
    }
  };

  const handleConfirmApplyBatch = () => {
    const succeeded = Object.values(batchResults).filter(
      r => r.status === 'success' && r.questions.length > 0
    );
    if (succeeded.length === 0) return;

    if (onApplyBatchQuestions) {
      onApplyBatchQuestions(
        succeeded.map(item => ({ lessonId: item.lessonId, questions: item.questions })),
        batchSaveMode
      );
    } else {
      succeeded.forEach(item => {
        onApplyQuestions(item.lessonId, item.questions, batchSaveMode);
      });
    }
    onClose();
  };

  const completedBatchList = Object.values(batchResults).filter(r => r.status === 'success');
  const totalBatchQuestionsCount = completedBatchList.reduce((sum, r) => sum + r.questions.length, 0);
  const totalTrackedBatch = Object.values(batchResults).length;
  const finishedOrFailedBatch = Object.values(batchResults).filter(
    r => r.status === 'success' || r.status === 'error'
  ).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl max-h-[93vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-indigo-700 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">
                AI Tự Động Soạn Câu Hỏi Trắc Nghiệm Theo Sách
              </h3>
              <p className="text-xs text-indigo-100">
                Hỗ trợ sách PDF dung lượng lớn (tối đa 50MB) · Tự dò đúng tên bài học · Tự thử lại khi AI bận
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Segmented Mode Switcher */}
            {allLessons.length > 0 && (
              <div className="flex items-center gap-1 p-1 bg-indigo-900/60 rounded-xl border border-indigo-500/40">
                <button
                  type="button"
                  disabled={isBatchRunning || isGenerating}
                  onClick={() => setActiveMode('single')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    activeMode === 'single'
                      ? 'bg-white text-indigo-800 shadow-xs'
                      : 'text-indigo-100 hover:text-white'
                  }`}
                >
                  Soạn 1 tuần
                </button>
                <button
                  type="button"
                  disabled={isBatchRunning || isGenerating}
                  onClick={() => setActiveMode('batch')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer ${
                    activeMode === 'batch'
                      ? 'bg-white text-indigo-800 shadow-xs'
                      : 'text-indigo-100 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Soạn hàng loạt</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                abortBatchRef.current = true;
                onClose();
              }}
              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              aria-label="Đóng cửa sổ AI"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50/50">
          {/* Shared Textbook Upload Section */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>File sách giáo khoa / tài liệu nguồn</span>
              </div>
              <div className="text-xs text-slate-500">
                <span>PDF (tối đa 50MB)</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>Word (.docx)</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>Ảnh trang sách</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>TXT</span>
              </div>
            </div>

            {isUploadingBook ? (
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center gap-3 text-xs text-indigo-900">
                <Loader2 className="w-5 h-5 text-indigo-600 animate-spin shrink-0" />
                <div>
                  <p className="font-bold">{uploadStatusText || 'Đang xử lý file sách...'}</p>
                  <p className="text-[11px] text-indigo-700 mt-0.5">
                    File PDF lớn chỉ cần tải lên 1 lần duy nhất và dùng chung cho tất cả 35 tuần học.
                  </p>
                </div>
              </div>
            ) : cachedBookRef ? (
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {cachedBookRef.fileName}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-emerald-800 font-medium mt-0.5 tabular-nums">
                      <span>{formatFileSize(cachedBookRef.size)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {cachedBookRef.mode === 'gemini_file'
                          ? 'Đã lập chỉ mục AI toàn bộ trang sách'
                          : `Đã trích xuất ${(cachedBookRef.charCount || 0).toLocaleString()} ký tự`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold">Sẵn sàng dùng cho mọi tuần</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={isBatchRunning || isGenerating}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Đổi file khác
                  </button>
                  <button
                    type="button"
                    disabled={isBatchRunning || isGenerating}
                    onClick={() => onUpdateCachedBookRef(null)}
                    className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-xl cursor-pointer"
                    title="Gỡ file sách"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={e => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-bold text-slate-700">
                  Bấm để chọn hoặc kéo thả file sách giáo khoa vào đây
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Tải lên 1 lần duy nhất để dùng chung cho cả tab Kế hoạch 35 tuần và Ngân hàng câu hỏi
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md,.csv,image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{errorMessage}</span>
            </div>
          )}

          {/* ==================== MODE 1: SINGLE WEEK ==================== */}
          {activeMode === 'single' && (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    Bài học mục tiêu
                  </span>
                  <div className="text-xs font-semibold text-slate-600 tabular-nums">
                    <span>Tuần {lesson.week}</span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                    <span>Khối {lesson.grade}</span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                    <span>{lesson.subject}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tên bài học (AI tự động tìm đúng bài này bên trong file sách):
                    </label>
                    <input
                      type="text"
                      value={lessonTitle}
                      onChange={e => setLessonTitle(e.target.value)}
                      placeholder="Ví dụ: Bài 1: Thông tin và quyết định..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nội dung trọng tâm / Mô tả bài học (tùy chọn):
                    </label>
                    <textarea
                      rows={2}
                      value={lessonDescription}
                      onChange={e => setLessonDescription(e.target.value)}
                      placeholder="Mô tả mục tiêu hoặc kiến thức cần kiểm tra trong bài..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Dán thêm đoạn nội dung sách (tùy chọn):
                      </label>
                      <textarea
                        rows={2}
                        value={bookText}
                        onChange={e => setBookText(e.target.value)}
                        placeholder="Dán đoạn ghi nhớ/bài tập từ sách nếu cần..."
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Yêu cầu riêng cho AI (tùy chọn):
                      </label>
                      <textarea
                        rows={2}
                        value={extraPrompt}
                        onChange={e => setExtraPrompt(e.target.value)}
                        placeholder="VD: Bám sát phần Luyện tập, có câu tình huống thực tế..."
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Count & Difficulty */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Số lượng câu hỏi cần soạn:
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[5, 8, 10, 15, 20].map(cnt => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setQuestionCount(cnt)}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                            questionCount === cnt
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {cnt} câu
                        </button>
                      ))}
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={questionCount}
                        onChange={e =>
                          setQuestionCount(Math.min(30, Math.max(1, Number(e.target.value) || 1)))
                        }
                        className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center tabular-nums"
                        title="Số lượng câu hỏi (1-30)"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Mức độ kiến thức:
                    </label>
                    <select
                      value={difficulty}
                      onChange={e => setDifficulty(e.target.value as 'easy' | 'medium' | 'mixed')}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <option value="mixed">Kết hợp hài hòa (Nhận biết + Thông hiểu + Vận dụng)</option>
                      <option value="easy">Cơ bản, dễ hiểu (Nhận biết)</option>
                      <option value="medium">Thông hiểu & Vận dụng thực hành</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isGenerating || isUploadingBook}
                  onClick={handleGenerateSingle}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
                    isGenerating || isUploadingBook
                      ? 'bg-indigo-400 text-white cursor-wait'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>AI đang tìm đúng bài trong sách & soạn {questionCount} câu...</span>
                    </>
                  ) : generatedQuestions.length > 0 ? (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      <span>Soạn lại bộ câu hỏi mới</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Nhờ AI Soạn {questionCount} Câu Trắc Nghiệm Ngay</span>
                    </>
                  )}
                </button>

                {generatedQuestions.length > 0 && !isGenerating && (
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Đã soạn xong {generatedQuestions.length} câu hỏi
                  </span>
                )}
              </div>

              {/* Matched Section Feedback */}
              {matchedSection && generatedQuestions.length > 0 && (
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex items-start gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Phần sách AI đã đối chiếu: </span>
                    <span>{matchedSection}</span>
                  </div>
                </div>
              )}

              {/* Preview & Quick Edit */}
              {generatedQuestions.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 tabular-nums">
                        Duyệt câu hỏi ({selectedQuestionIds.length}/{generatedQuestions.length} câu được chọn)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedQuestionIds(
                            selectedQuestionIds.length === generatedQuestions.length
                              ? []
                              : generatedQuestions.map(q => q.id)
                          )
                        }
                        className="text-[11px] font-bold text-indigo-700 hover:underline cursor-pointer"
                      >
                        {selectedQuestionIds.length === generatedQuestions.length
                          ? 'Bỏ chọn tất cả'
                          : 'Chọn tất cả'}
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
                      <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                        <input
                          type="radio"
                          name="aiSaveMode"
                          checked={saveMode === 'append'}
                          onChange={() => setSaveMode('append')}
                          className="text-indigo-600"
                        />
                        <span>Thêm vào bài hiện có ({lesson.questions?.length || 0} câu)</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-rose-700">
                        <input
                          type="radio"
                          name="aiSaveMode"
                          checked={saveMode === 'replace'}
                          onChange={() => setSaveMode('replace')}
                          className="text-rose-600"
                        />
                        <span>Thay thế toàn bộ</span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {generatedQuestions.map((q, idx) => {
                      const isSelected = selectedQuestionIds.includes(q.id);
                      const isEditing = editingDraftId === q.id;

                      return (
                        <div
                          key={q.id}
                          className={`p-4 rounded-2xl border transition-opacity ${
                            isSelected
                              ? 'bg-white border-slate-200 shadow-xs'
                              : 'bg-slate-100 border-slate-200 opacity-60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectQuestion(q.id)}
                                className="mt-1 w-4 h-4 text-indigo-600 rounded cursor-pointer"
                              />
                              <div className="flex-1 min-w-0">
                                {isEditing ? (
                                  <textarea
                                    rows={2}
                                    value={q.prompt}
                                    onChange={e => updateDraftQuestion(q.id, { prompt: e.target.value })}
                                    className="w-full p-2 bg-slate-50 border border-indigo-300 rounded-xl text-xs font-bold text-slate-800"
                                  />
                                ) : (
                                  <h4 className="text-xs sm:text-sm font-bold text-slate-800">
                                    <span className="text-indigo-600 mr-1.5 tabular-nums">
                                      Câu {idx + 1}:
                                    </span>
                                    {q.prompt}
                                  </h4>
                                )}
                              </div>
                            </label>

                            <button
                              type="button"
                              onClick={() => setEditingDraftId(isEditing ? null : q.id)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap ${
                                isEditing
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700'
                              }`}
                            >
                              {isEditing ? (
                                <>
                                  <Check className="w-3 h-3" /> Xong
                                </>
                              ) : (
                                <>
                                  <Edit3 className="w-3 h-3" /> Sửa nhanh
                                </>
                              )}
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pl-6 text-xs">
                            {q.options.map((opt, optIdx) => {
                              const isCorrect = q.correctIndex === optIdx;
                              return (
                                <div
                                  key={optIdx}
                                  className={`p-2 rounded-xl border flex items-center gap-2 ${
                                    isCorrect
                                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold'
                                      : 'bg-slate-50 border-slate-200 text-slate-600'
                                  }`}
                                >
                                  {isEditing ? (
                                    <>
                                      <input
                                        type="radio"
                                        name={`correct_${q.id}`}
                                        checked={isCorrect}
                                        onChange={() =>
                                          updateDraftQuestion(q.id, { correctIndex: optIdx })
                                        }
                                        className="cursor-pointer"
                                      />
                                      <span className="font-bold text-[11px]">
                                        {['A', 'B', 'C', 'D'][optIdx]}:
                                      </span>
                                      <input
                                        type="text"
                                        value={opt}
                                        onChange={e => updateDraftOption(q.id, optIdx, e.target.value)}
                                        className="flex-1 bg-white px-2 py-0.5 rounded-lg border border-slate-200 text-xs"
                                      />
                                    </>
                                  ) : (
                                    <>
                                      <span
                                        className={`w-5 h-5 rounded-md text-[11px] font-bold flex items-center justify-center shrink-0 ${
                                          isCorrect
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-slate-200 text-slate-600'
                                        }`}
                                      >
                                        {['A', 'B', 'C', 'D'][optIdx]}
                                      </span>
                                      <span className="flex-1">{opt}</span>
                                      {isCorrect && (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                      )}
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {isEditing ? (
                            <div className="mt-2 pl-6">
                              <input
                                type="text"
                                value={q.explanation}
                                onChange={e =>
                                  updateDraftQuestion(q.id, { explanation: e.target.value })
                                }
                                placeholder="Lời giải thích..."
                                className="w-full px-2.5 py-1.5 bg-sky-50 border border-sky-200 rounded-xl text-[11px] text-sky-900"
                              />
                            </div>
                          ) : (
                            q.explanation && (
                              <div className="mt-2 ml-6 p-2 bg-sky-50 rounded-xl text-[11px] text-sky-800 border border-sky-100">
                                <span className="font-bold">Giải thích: </span>
                                {q.explanation}
                              </div>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {/* ==================== MODE 2: BATCH MULTI-WEEK ==================== */}
          {activeMode === 'batch' && (
            <div className="space-y-4">
              {/* Batch Filter & Config */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-700">Khối:</span>
                      <select
                        disabled={isBatchRunning}
                        value={batchGrade}
                        onChange={e => setBatchGrade(Number(e.target.value) as Grade)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 font-bold text-slate-800 cursor-pointer"
                      >
                        {([1, 2, 3, 4, 5] as Grade[]).map(g => (
                          <option key={g} value={g}>
                            Khối {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-700">Môn học:</span>
                      <select
                        disabled={isBatchRunning}
                        value={batchSubject}
                        onChange={e => setBatchSubject(e.target.value as Subject)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 font-bold text-slate-800 cursor-pointer"
                      >
                        {subjects.map(s => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Quick Week Selection Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBatchRunning}
                      onClick={() =>
                        setSelectedBatchLessonIds(
                          batchCandidateLessons
                            .filter(l => !l.questions || l.questions.length === 0)
                            .map(l => l.id)
                        )
                      }
                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Tuần chưa có câu hỏi
                    </button>
                    <button
                      type="button"
                      disabled={isBatchRunning}
                      onClick={() =>
                        setSelectedBatchLessonIds(
                          batchCandidateLessons.filter(l => l.week <= 18).map(l => l.id)
                        )
                      }
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Học kì 1 (T1–18)
                    </button>
                    <button
                      type="button"
                      disabled={isBatchRunning}
                      onClick={() =>
                        setSelectedBatchLessonIds(
                          batchCandidateLessons.filter(l => l.week >= 19).map(l => l.id)
                        )
                      }
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Học kì 2 (T19–35)
                    </button>
                    <button
                      type="button"
                      disabled={isBatchRunning}
                      onClick={() =>
                        setSelectedBatchLessonIds(
                          selectedBatchLessonIds.length === batchCandidateLessons.length
                            ? []
                            : batchCandidateLessons.map(l => l.id)
                        )
                      }
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      {selectedBatchLessonIds.length === batchCandidateLessons.length
                        ? 'Bỏ chọn tất cả'
                        : 'Chọn tất cả'}
                    </button>
                  </div>
                </div>

                {/* Batch Generation Params */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Số câu mỗi tuần:
                    </label>
                    <select
                      disabled={isBatchRunning}
                      value={batchQuestionsPerWeek}
                      onChange={e => setBatchQuestionsPerWeek(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 cursor-pointer"
                    >
                      {[5, 8, 10, 12, 15].map(n => (
                        <option key={n} value={n}>
                          {n} câu / tuần
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Mức độ:</label>
                    <select
                      disabled={isBatchRunning}
                      value={batchDifficulty}
                      onChange={e =>
                        setBatchDifficulty(e.target.value as 'easy' | 'medium' | 'mixed')
                      }
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 cursor-pointer"
                    >
                      <option value="mixed">Kết hợp hài hòa</option>
                      <option value="easy">Cơ bản, dễ hiểu</option>
                      <option value="medium">Thông hiểu & Vận dụng</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Chế độ lưu:
                    </label>
                    <select
                      disabled={isBatchRunning}
                      value={batchSaveMode}
                      onChange={e => setBatchSaveMode(e.target.value as 'append' | 'replace')}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 cursor-pointer"
                    >
                      <option value="append">Thêm vào câu hỏi hiện có</option>
                      <option value="replace">Thay thế câu hỏi của các tuần</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Ghi chú chung cho AI (tùy chọn):
                  </label>
                  <input
                    type="text"
                    disabled={isBatchRunning}
                    value={batchExtraPrompt}
                    onChange={e => setBatchExtraPrompt(e.target.value)}
                    placeholder="VD: Câu hỏi ngắn gọn cho học sinh lớp 3, bám sát phần Ghi nhớ trong sách..."
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Start / Stop Batch Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {!isBatchRunning ? (
                    <button
                      type="button"
                      disabled={selectedBatchLessonIds.length === 0 || isUploadingBook}
                      onClick={handleStartBatchGenerate}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
                        selectedBatchLessonIds.length > 0 && !isUploadingBook
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Play className="w-4 h-4" />
                      <span>
                        Bắt đầu soạn {selectedBatchLessonIds.length} tuần đã chọn ({selectedBatchLessonIds.length * batchQuestionsPerWeek} câu)
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        abortBatchRef.current = true;
                      }}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Dừng hàng đợi</span>
                    </button>
                  )}
                </div>

                {totalTrackedBatch > 0 && (
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-700 tabular-nums">
                    <span>
                      Tiến độ: {finishedOrFailedBatch}/{totalTrackedBatch} tuần
                    </span>
                    <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 transition-all duration-300"
                        style={{
                          width: `${Math.round((finishedOrFailedBatch / totalTrackedBatch) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Weeks List with Checkboxes + Real-Time Status */}
              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {batchCandidateLessons.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    Chưa có bài học nào trong Khối {batchGrade} · {batchSubject}.
                  </div>
                ) : (
                  batchCandidateLessons.map(item => {
                    const isChecked = selectedBatchLessonIds.includes(item.id);
                    const result = batchResults[item.id];
                    const isExpanded = expandedBatchLessonId === item.id;

                    return (
                      <div key={item.id} className="p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              disabled={isBatchRunning}
                              checked={isChecked}
                              onChange={() => toggleBatchLessonId(item.id)}
                              className="w-4 h-4 text-indigo-600 rounded cursor-pointer shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-800 truncate">
                                <span className="tabular-nums text-indigo-700">Tuần {item.week}</span>
                                <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                                <span>{item.title}</span>
                              </div>
                              <div className="text-[11px] text-slate-500 tabular-nums">
                                Hiện có: {item.questions?.length || 0} câu hỏi
                                {result?.matchedSection && (
                                  <>
                                    <span aria-hidden="true" className="mx-1.5">·</span>
                                    <span className="text-indigo-700 font-medium">
                                      Sách: {result.matchedSection}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </label>

                          {/* Per-week Status & Controls */}
                          <div className="flex items-center gap-2 shrink-0 text-xs">
                            {result?.status === 'pending' && (
                              <span className="text-slate-500 font-semibold">Đang chờ lượt...</span>
                            )}
                            {result?.status === 'running' && (
                              <span className="text-indigo-700 font-bold flex items-center gap-1.5">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Đang soạn đề...
                              </span>
                            )}
                            {result?.status === 'success' && (
                              <div className="flex items-center gap-2">
                                <span className="text-emerald-700 font-bold flex items-center gap-1 tabular-nums">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  Hoàn tất · {result.questions.length} câu
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedBatchLessonId(isExpanded ? null : item.id)
                                  }
                                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <span>{isExpanded ? 'Thu gọn' : 'Xem câu hỏi'}</span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-3 h-3" />
                                  ) : (
                                    <ChevronDown className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                            )}
                            {result?.status === 'error' && (
                              <div className="flex items-center gap-2">
                                <span className="text-rose-700 font-bold flex items-center gap-1">
                                  <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                                  Lỗi
                                </span>
                                <button
                                  type="button"
                                  disabled={isBatchRunning}
                                  onClick={() => handleRetrySingleBatchWeek(item)}
                                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <RefreshCw className="w-3 h-3" /> Thử lại
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {result?.status === 'error' && result.error && (
                          <p className="text-[11px] text-rose-700 pl-6">{result.error}</p>
                        )}

                        {isExpanded && result?.questions.length > 0 && (
                          <div className="ml-6 mt-2 space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                            {result.questions.map((q, qIdx) => (
                              <div key={q.id} className="text-xs border-b last:border-b-0 border-slate-200 pb-2 last:pb-0">
                                <p className="font-bold text-slate-800">
                                  Câu {qIdx + 1}: {q.prompt}
                                </p>
                                <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                                  Đáp án đúng: {['A', 'B', 'C', 'D'][q.correctIndex]}. {q.options[q.correctIndex]}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] text-slate-500">
            Câu hỏi sau khi lưu sẽ tự động đồng bộ lên đám mây cho tất cả trình duyệt học sinh.
          </p>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => {
                abortBatchRef.current = true;
                onClose();
              }}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer whitespace-nowrap"
            >
              Đóng
            </button>

            {activeMode === 'single' && generatedQuestions.length > 0 && (
              <button
                type="button"
                disabled={selectedQuestionIds.length === 0}
                onClick={handleConfirmApplySingle}
                className={`px-5 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  selectedQuestionIds.length > 0
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  Lưu {selectedQuestionIds.length} câu vào Tuần {lesson.week}
                </span>
              </button>
            )}

            {activeMode === 'batch' && completedBatchList.length > 0 && !isBatchRunning && (
              <button
                type="button"
                onClick={handleConfirmApplyBatch}
                className="px-5 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>
                  Lưu {completedBatchList.length} tuần ({totalBatchQuestionsCount} câu hỏi)
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
