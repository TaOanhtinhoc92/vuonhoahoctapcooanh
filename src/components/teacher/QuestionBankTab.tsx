import React, { useState, useRef } from 'react';
import { WeeklyLesson, Question, Grade, Subject } from '../../types';
import {
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Upload,
  Download,
  Search,
  X,
  FileSpreadsheet,
  Layers,
  AlertCircle,
  Check,
  Eye,
  FileText,
  Sparkles,
} from 'lucide-react';
import { AiQuizGeneratorModal, UploadedBookRef } from './AiQuizGeneratorModal';

interface QuestionBankTabProps {
  lessons: WeeklyLesson[];
  subjects?: string[];
  onUpdateLessonQuestions: (lessonId: string, questions: Question[]) => void;
  onBatchUpdateAllLessons?: (updatedLessons: WeeklyLesson[]) => void;
  onAddAuditLog?: (action: string, details: string) => void;
  sharedBookRef?: UploadedBookRef | null;
  onUpdateSharedBookRef?: (ref: UploadedBookRef | null) => void;
}

export const QuestionBankTab: React.FC<QuestionBankTabProps> = ({
  lessons,
  subjects = ['Tin học', 'Công nghệ'],
  onUpdateLessonQuestions,
  onBatchUpdateAllLessons,
  onAddAuditLog,
  sharedBookRef,
  onUpdateSharedBookRef,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<Grade | 0>(3);
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'all'>('all');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(lessons[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');

  // Question editing modal
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [promptInput, setPromptInput] = useState('');
  const [option0, setOption0] = useState('');
  const [option1, setOption1] = useState('');
  const [option2, setOption2] = useState('');
  const [option3, setOption3] = useState('');
  const [correctIdxInput, setCorrectIdxInput] = useState<number>(0);
  const [explanationInput, setExplanationInput] = useState('');

  // Batch Multi-Week Import Modal
  const [showBatchUploadModal, setShowBatchUploadModal] = useState(false);
  const [importMode, setImportMode] = useState<'all_weeks' | 'current_week'>('all_weeks');
  const [replaceMode, setReplaceMode] = useState<'append' | 'replace'>('append');
  const [rawInputContent, setRawInputContent] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<{
    totalCount: number;
    weekSummary: Record<number, number>;
    items: Array<{
      week: number;
      grade: number;
      subject: Subject;
      lessonTitle: string;
      question: Question;
    }>;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiInitialMode, setAiInitialMode] = useState<'single' | 'batch'>('single');
  const [localBookRef, setLocalBookRef] = useState<UploadedBookRef | null>(null);

  const effectiveBookRef = sharedBookRef !== undefined ? sharedBookRef : localBookRef;
  const setEffectiveBookRef = onUpdateSharedBookRef || setLocalBookRef;

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filter lessons according to selected grade & subject
  const gradeFilteredLessons = lessons
    .filter(l => {
      if (selectedGrade !== 0 && l.grade !== selectedGrade) return false;
      if (selectedSubject !== 'all' && l.subject !== selectedSubject) return false;
      return true;
    })
    .sort((a, b) => a.week - b.week);

  // Auto-select first lesson when grade or subject changes if current is not in filtered list
  React.useEffect(() => {
    if (gradeFilteredLessons.length > 0) {
      const exists = gradeFilteredLessons.some(l => l.id === selectedLessonId);
      if (!exists) {
        setSelectedLessonId(gradeFilteredLessons[0].id);
      }
    }
  }, [selectedGrade, selectedSubject, gradeFilteredLessons, selectedLessonId]);

  const currentLesson = lessons.find(l => l.id === selectedLessonId) || gradeFilteredLessons[0] || lessons[0];
  const questions = currentLesson?.questions || [];

  const filteredQuestions = questions.filter(q =>
    q.prompt.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  // 1. Download Standard Template
  const handleDownloadTemplate = () => {
    const headers = [
      'Tuần',
      'Khối',
      'Môn học',
      'Tên bài học',
      'Câu hỏi',
      'Phương án A',
      'Phương án B',
      'Phương án C',
      'Phương án D',
      'Đáp án đúng',
      'Giải thích',
    ];

    const sampleRows = [
      [
        '1',
        '3',
        'Tin học',
        'Làm quen với máy tính và các bộ phận cơ bản',
        'Máy tính để bàn gồm những bộ phận chính nào sau đây?',
        'Thân máy; Màn hình; Bàn phím; Chuột',
        'Màn hình; Loa; Máy in; Đèn học',
        'Bàn phím; Thước kẻ; Chuột; Bút chì',
        'Thân máy; Tai nghe; Điện thoại; Sách vở',
        'A',
        'Máy tính để bàn cơ bản gồm 4 bộ phận chính: Thân máy (CPU); Màn hình; Bàn phím và Chuột.',
      ],
      [
        '1',
        '3',
        'Tin học',
        'Làm quen với máy tính và các bộ phận cơ bản',
        'Bộ phận nào của máy tính có chức năng hiển thị kết quả làm việc và hình ảnh cho em xem?',
        'Bàn phím',
        'Chuột máy tính',
        'Màn hình máy tính',
        'Thân máy',
        'C',
        'Màn hình hiển thị hình ảnh; chữ và số cho học sinh quan sát.',
      ],
      [
        '2',
        '3',
        'Tin học',
        'Chuột máy tính và các thao tác nhấp chuột',
        'Chuột máy tính thông thường gồm những bộ phận nào?',
        'Nút trái; nút phải và con lăn ở giữa',
        'Nút nguồn và màn hình nhỏ',
        'Bàn phím số và con lăn',
        'Nút trái và dây nguồn',
        'A',
        'Chuột máy tính có nút trái; nút phải và bánh lăn (con lăn).',
      ],
      [
        '2',
        '3',
        'Tin học',
        'Chuột máy tính và các thao tác nhấp chuột',
        'Thao tác "Nhấp đúp chuột" (Double click) được thực hiện như thế nào?',
        'Nhấn nút phải chuột 1 lần',
        'Nhấn nhanh nút trái chuột 2 lần liên tiếp',
        'Lăn con lăn chuột về phía trước',
        'Nhấn giữ nút trái rồi kéo rê',
        'B',
        'Nhấp đúp chuột là nhấn nhanh nút trái chuột hai lần liên tiếp.',
      ],
      [
        '3',
        '3',
        'Tin học',
        'Bàn phím máy tính và hàng phím cơ sở',
        'Hai phím có gờ định vị trên hàng phím cơ sở là hai phím nào?',
        'Phím F và phím J',
        'Phím A và phím L',
        'Phím G và phím H',
        'Phím Enter và phím Space',
        'A',
        'Hai phím F và J có gờ nổi để ngón trỏ hai bàn tay đặt đúng vị trí xuất phát.',
      ],
    ];

    // CSV format with UTF-8 BOM
    const csvContent =
      '\uFEFF' +
      [
        headers.join(','),
        ...sampleRows.map(row => row.map(col => `"${col.replace(/"/g, '""')}"`).join(',')),
      ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Mau_Ngan_Hang_Cau_Hoi_TinHoc_CongNghe.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();

    triggerToast('Đã tải về file mẫu: Mau_Ngan_Hang_Cau_Hoi_TinHoc_CongNghe.csv');
  };

  // Export all weekly questions of the selected grade to CSV
  const handleExportGradeQuestions = () => {
    const targetLessons = gradeFilteredLessons;
    if (targetLessons.length === 0) {
      triggerToast('Không có bài học nào trong khối đã chọn để xuất.');
      return;
    }

    const headers = [
      'Tuần',
      'Khối',
      'Môn học',
      'Tên bài học',
      'Câu hỏi',
      'Phương án A',
      'Phương án B',
      'Phương án C',
      'Phương án D',
      'Đáp án đúng',
      'Giải thích',
    ];

    const rows: string[][] = [];

    targetLessons.forEach(l => {
      const qList = l.questions || [];
      if (qList.length === 0) {
        rows.push([
          l.week.toString(),
          l.grade.toString(),
          `"${l.subject}"`,
          `"${l.title.replace(/"/g, '""')}"`,
          '""',
          '""',
          '""',
          '""',
          '""',
          '"A"',
          '""',
        ]);
      } else {
        qList.forEach(q => {
          const optA = (q.options[0] || '').replace(/"/g, '""');
          const optB = (q.options[1] || '').replace(/"/g, '""');
          const optC = (q.options[2] || '').replace(/"/g, '""');
          const optD = (q.options[3] || '').replace(/"/g, '""');
          const ansLetter = q.correctIndex === 1 ? 'B' : q.correctIndex === 2 ? 'C' : q.correctIndex === 3 ? 'D' : 'A';
          const promptEscaped = q.prompt.replace(/"/g, '""');
          const explEscaped = (q.explanation || '').replace(/"/g, '""');

          rows.push([
            l.week.toString(),
            l.grade.toString(),
            `"${l.subject}"`,
            `"${l.title.replace(/"/g, '""')}"`,
            `"${promptEscaped}"`,
            `"${optA}"`,
            `"${optB}"`,
            `"${optC}"`,
            `"${optD}"`,
            `"${ansLetter}"`,
            `"${explEscaped}"`,
          ]);
        });
      }
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const gradeLabel = selectedGrade === 0 ? 'Tat_Ca_Khoi' : `Khoi_${selectedGrade}`;
    link.download = `De_thi_trac_nghiem_${gradeLabel}_cac_tuan.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    triggerToast(`Đã xuất trọn bộ câu hỏi các tuần của ${selectedGrade === 0 ? 'tất cả các khối' : `Khối ${selectedGrade}`} ra file CSV!`);
  };

  const handleExportSingleWeekQuestions = () => {
    if (!currentLesson) return;
    const headers = [
      'Tuần',
      'Khối',
      'Môn học',
      'Tên bài học',
      'Câu hỏi',
      'Phương án A',
      'Phương án B',
      'Phương án C',
      'Phương án D',
      'Đáp án đúng',
      'Giải thích',
    ];

    const qList = currentLesson.questions || [];
    const rows = qList.map(q => {
      const optA = (q.options[0] || '').replace(/"/g, '""');
      const optB = (q.options[1] || '').replace(/"/g, '""');
      const optC = (q.options[2] || '').replace(/"/g, '""');
      const optD = (q.options[3] || '').replace(/"/g, '""');
      const ansLetter = q.correctIndex === 1 ? 'B' : q.correctIndex === 2 ? 'C' : q.correctIndex === 3 ? 'D' : 'A';
      return [
        currentLesson.week.toString(),
        currentLesson.grade.toString(),
        `"${currentLesson.subject}"`,
        `"${currentLesson.title.replace(/"/g, '""')}"`,
        `"${q.prompt.replace(/"/g, '""')}"`,
        `"${optA}"`,
        `"${optB}"`,
        `"${optC}"`,
        `"${optD}"`,
        `"${ansLetter}"`,
        `"${(q.explanation || '').replace(/"/g, '""')}"`,
      ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `De_thi_Tuan_${currentLesson.week}_Khoi_${currentLesson.grade}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    triggerToast(`Đã xuất đề thi Tuần ${currentLesson.week} ra file CSV!`);
  };

  // 2. Parse CSV / TSV helper
  const parseQuestionsData = (text: string) => {
    setParseError(null);
    if (!text.trim()) {
      setParsedPreview(null);
      return;
    }

    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      setParseError('Dữ liệu tải lên quá ngắn hoặc chưa có dòng tiêu đề.');
      setParsedPreview(null);
      return;
    }

    // Detect separator: comma or tab
    const firstLine = lines[0];
    const isTab = firstLine.includes('\t');
    const separator = isTab ? '\t' : ',';

    const items: Array<{
      week: number;
      grade: number;
      subject: Subject;
      lessonTitle: string;
      question: Question;
    }> = [];

    const weekSummary: Record<number, number> = {};

    for (let i = 1; i < lines.length; i++) {
      let cols: string[] = [];
      if (isTab) {
        cols = lines[i].split('\t').map(c => c.trim().replace(/^"|"$/g, ''));
      } else {
        // Simple regex CSV line parse taking into account quoted strings
        const matches = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
        if (matches) {
          cols = matches.map(m => m.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
        } else {
          cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        }
      }

      // Check if format has Week column (11 columns) or is single-week format (7 columns)
      if (cols.length >= 10) {
        // Multi-week format: Tuần, Khối, Môn học, Tên bài, Câu hỏi, A, B, C, D, Đáp án, Giải thích
        const weekNum = parseInt(cols[0], 10) || 1;
        const gradeNum = parseInt(cols[1], 10) || 3;
        const subjectVal: Subject = cols[2]?.trim() || (currentLesson?.subject || 'Tin học');
        const lessonTitleVal = cols[3] || `Tuần ${weekNum}`;
        const prompt = cols[4];
        const optA = cols[5] || 'Lựa chọn A';
        const optB = cols[6] || 'Lựa chọn B';
        const optC = cols[7] || 'Lựa chọn C';
        const optD = cols[8] || 'Lựa chọn D';
        const ansLetter = (cols[9] || 'A').toUpperCase().trim();
        const correctIndex = ansLetter === 'B' ? 1 : ansLetter === 'C' ? 2 : ansLetter === 'D' ? 3 : 0;
        const explanation = cols[10] || '';

        if (prompt) {
          const qObj: Question = {
            id: `q_bulk_${Date.now()}_${i}`,
            prompt,
            options: [optA, optB, optC, optD],
            correctIndex,
            explanation,
          };

          items.push({
            week: weekNum,
            grade: gradeNum,
            subject: subjectVal,
            lessonTitle: lessonTitleVal,
            question: qObj,
          });

          weekSummary[weekNum] = (weekSummary[weekNum] || 0) + 1;
        }
      } else if (cols.length >= 6) {
        // Single-week format: Câu hỏi, A, B, C, D, Đáp án, Giải thích
        const prompt = cols[0];
        const optA = cols[1] || 'Lựa chọn A';
        const optB = cols[2] || 'Lựa chọn B';
        const optC = cols[3] || 'Lựa chọn C';
        const optD = cols[4] || 'Lựa chọn D';
        const ansLetter = (cols[5] || 'A').toUpperCase().trim();
        const correctIndex = ansLetter === 'B' ? 1 : ansLetter === 'C' ? 2 : ansLetter === 'D' ? 3 : 0;
        const explanation = cols[6] || '';

        if (prompt) {
          const qObj: Question = {
            id: `q_bulk_${Date.now()}_${i}`,
            prompt,
            options: [optA, optB, optC, optD],
            correctIndex,
            explanation,
          };

          items.push({
            week: currentLesson.week,
            grade: currentLesson.grade,
            subject: currentLesson.subject,
            lessonTitle: currentLesson.title,
            question: qObj,
          });

          weekSummary[currentLesson.week] = (weekSummary[currentLesson.week] || 0) + 1;
        }
      }
    }

    if (items.length === 0) {
      setParseError('Không phân tích được câu hỏi nào từ dữ liệu. Vui lòng đối chiếu với mẫu file CSV chuẩn.');
      setParsedPreview(null);
    } else {
      setParsedPreview({
        totalCount: items.length,
        weekSummary,
        items,
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = evt => {
      const content = evt.target?.result as string;
      setRawInputContent(content);
      parseQuestionsData(content);
    };
    reader.readAsText(file, 'utf-8');
  };

  // 3. Confirm Batch Multi-Week Import
  const handleConfirmBatchImport = () => {
    if (!parsedPreview || parsedPreview.items.length === 0) return;

    if (importMode === 'current_week') {
      // Import only into current selected week
      const newQuestions = parsedPreview.items.map(item => item.question);
      let updatedList: Question[] = [];
      if (replaceMode === 'replace') {
        updatedList = newQuestions;
      } else {
        updatedList = [...questions, ...newQuestions];
      }
      onUpdateLessonQuestions(currentLesson.id, updatedList);
      triggerToast(`Đã nạp ${newQuestions.length} câu hỏi vào Tuần ${currentLesson.week}: ${currentLesson.title}`);
    } else {
      // Import across ALL weeks (1-click upload for all assignments!)
      const updatedLessons = lessons.map(lesson => {
        // Find questions belonging to this lesson
        const matched = parsedPreview.items.filter(
          item => item.week === lesson.week && (item.grade === lesson.grade || !item.grade)
        );

        if (matched.length === 0) return lesson;

        const newQList = matched.map(m => m.question);
        const finalQuestions = replaceMode === 'replace' ? newQList : [...(lesson.questions || []), ...newQList];

        return {
          ...lesson,
          questions: finalQuestions,
          quizConfig: {
            ...lesson.quizConfig,
            totalQuestions: finalQuestions.length,
          },
        };
      });

      if (onBatchUpdateAllLessons) {
        onBatchUpdateAllLessons(updatedLessons);
      } else {
        // Fallback update one by one
        updatedLessons.forEach(l => onUpdateLessonQuestions(l.id, l.questions));
      }

      if (onAddAuditLog) {
        onAddAuditLog(
          'Upload trọn bộ câu hỏi',
          `Giáo viên đã upload thành công ${parsedPreview.totalCount} câu hỏi cho các tuần từ file CSV mẫu.`
        );
      }

      triggerToast(`🎉 Thành công! Đã nạp ${parsedPreview.totalCount} câu hỏi phân bổ cho các tuần học.`);
    }

    setShowBatchUploadModal(false);
    setRawInputContent('');
    setParsedPreview(null);
  };

  // Single question handlers
  const handleOpenAdd = () => {
    setEditingQuestion(null);
    setPromptInput('');
    setOption0('');
    setOption1('');
    setOption2('');
    setOption3('');
    setCorrectIdxInput(0);
    setExplanationInput('');
    setShowModal(true);
  };

  const handleOpenEdit = (q: Question) => {
    setEditingQuestion(q);
    setPromptInput(q.prompt);
    setOption0(q.options[0] || '');
    setOption1(q.options[1] || '');
    setOption2(q.options[2] || '');
    setOption3(q.options[3] || '');
    setCorrectIdxInput(q.correctIndex);
    setExplanationInput(q.explanation || '');
    setShowModal(true);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim() || !option0.trim() || !option1.trim()) return;

    const newQuestion: Question = {
      id: editingQuestion ? editingQuestion.id : `q_${Date.now()}`,
      prompt: promptInput.trim(),
      options: [option0.trim(), option1.trim(), option2.trim(), option3.trim()],
      correctIndex: correctIdxInput,
      explanation: explanationInput.trim(),
    };

    let updatedQuestions: Question[] = [];
    if (editingQuestion) {
      updatedQuestions = questions.map(q => (q.id === editingQuestion.id ? newQuestion : q));
      triggerToast('Đã cập nhật câu hỏi');
    } else {
      updatedQuestions = [...questions, newQuestion];
      triggerToast('Đã thêm 1 câu hỏi mới vào đề thi');
    }

    onUpdateLessonQuestions(currentLesson.id, updatedQuestions);
    setShowModal(false);
  };

  const handleDeleteQuestion = (questionId: string) => {
    const updated = questions.filter(q => q.id !== questionId);
    onUpdateLessonQuestions(currentLesson.id, updated);
    triggerToast('Đã xóa câu hỏi khỏi bài học này.');
  };

  const handleApplyAiQuestions = (
    lessonId: string,
    newQuestions: Question[],
    mode: 'append' | 'replace'
  ) => {
    const target = lessons.find(l => l.id === lessonId) || currentLesson;
    if (!target) return;
    const finalQuestions =
      mode === 'replace' ? newQuestions : [...(target.questions || []), ...newQuestions];
    onUpdateLessonQuestions(target.id, finalQuestions);
    if (onAddAuditLog) {
      onAddAuditLog(
        'AI soạn câu hỏi trắc nghiệm',
        `AI đã soạn ${newQuestions.length} câu hỏi cho Tuần ${target.week} (${target.title}${effectiveBookRef ? ` - từ file ${effectiveBookRef.fileName}` : ''}).`
      );
    }
    triggerToast(
      `Đã lưu ${newQuestions.length} câu hỏi AI vào Tuần ${target.week}: ${target.title}`
    );
  };

  const handleApplyBatchAiQuestions = (
    updates: Array<{ lessonId: string; questions: Question[] }>,
    mode: 'append' | 'replace'
  ) => {
    const updateMap = new Map(updates.map(u => [u.lessonId, u.questions]));
    const updatedLessons = lessons.map(lesson => {
      const incoming = updateMap.get(lesson.id);
      if (!incoming) return lesson;
      const finalQuestions =
        mode === 'replace' ? incoming : [...(lesson.questions || []), ...incoming];
      return {
        ...lesson,
        questions: finalQuestions,
        quizConfig: {
          ...lesson.quizConfig,
          totalQuestions: finalQuestions.length,
        },
      };
    });

    if (onBatchUpdateAllLessons) {
      onBatchUpdateAllLessons(updatedLessons);
    } else {
      updatedLessons.forEach(l => {
        if (updateMap.has(l.id)) {
          onUpdateLessonQuestions(l.id, l.questions);
        }
      });
    }

    const totalSaved = updates.reduce((sum, u) => sum + u.questions.length, 0);
    if (onAddAuditLog) {
      onAddAuditLog(
        'AI soạn hàng loạt câu hỏi',
        `AI đã soạn ${totalSaved} câu hỏi cho ${updates.length} tuần học${effectiveBookRef ? ` từ file ${effectiveBookRef.fileName}` : ''}.`
      );
    }
    triggerToast(`Đã lưu thành công ${totalSaved} câu hỏi AI cho ${updates.length} tuần học!`);
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-18 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-4 duration-200">
          <Check className="w-4 h-4 text-emerald-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner Guide for Teacher */}
      <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 rounded-3xl p-6 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-emerald-100 text-xs font-bold uppercase tracking-wider mb-1">
            <FileSpreadsheet className="w-4 h-4 text-yellow-300" />
            <span>NGÂN HÀNG BÀI TẬP & ĐỀ TRẮC NGHIỆM</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">
            Tải Mẫu Excel & Upload Trọn Bộ Câu Hỏi 35 Tuần
          </h2>
          <p className="text-xs text-emerald-50 mt-1 leading-relaxed">
            Cô giáo có thể tải file mẫu Excel/CSV có sẵn về máy, chỉnh sửa hoặc soạn thảo trọn bộ đề thi các tuần, sau đó nhấn upload <strong>1 lần duy nhất</strong> để hệ thống tự động phân bổ bài tập về đúng từng tuần học!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleDownloadTemplate}
            className="px-4 py-2.5 bg-white hover:bg-emerald-50 text-emerald-800 rounded-2xl text-xs font-extrabold shadow-sm hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            title="Tải về file CSV mẫu tương thích Excel"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Tải file Excel mẫu (.csv)</span>
          </button>

          <button
            onClick={() => {
              setRawInputContent('');
              setParsedPreview(null);
              setParseError(null);
              setShowBatchUploadModal(true);
            }}
            className="px-4 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-amber-950 rounded-2xl text-xs font-extrabold shadow-sm hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            title="Upload 1 lần tất cả bài tập cho 35 tuần"
          >
            <Upload className="w-4 h-4 text-amber-900" />
            <span>Upload 1 lần trọn bộ bài tập</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAiInitialMode('batch');
              setShowAiModal(true);
            }}
            className="px-4 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-2xl text-xs font-extrabold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer border border-indigo-400/50"
            title="Nhờ AI tự động đọc tên bài học & file sách để soạn câu trắc nghiệm (1 tuần hoặc hàng loạt)"
          >
            <Sparkles className="w-4 h-4 text-yellow-300" />
            <span>AI Soạn Câu Hỏi Từ Sách</span>
          </button>
        </div>
      </div>

      {/* Main Filter & Action Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Grade selection */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-700 whitespace-nowrap">Chọn Khối lớp:</span>
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl">
              {([0, 1, 2, 3, 4, 5] as const).map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGrade(g)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedGrade === g
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  {g === 0 ? 'Tất cả khối' : `Khối ${g}`}
                </button>
              ))}
            </div>
          </div>

          {/* Subject selection */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Môn học:</span>
            <select
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <option value="all">Tất cả môn ({subjects.length})</option>
              {subjects.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Week Selector Dropdown & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 flex-1">
              <span className="font-bold text-slate-700 whitespace-nowrap">Xem đề thi tuần:</span>
              <select
                value={selectedLessonId}
                onChange={e => setSelectedLessonId(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 w-full max-w-md cursor-pointer"
              >
                {gradeFilteredLessons.length === 0 ? (
                  <option value="">(Không có bài học nào trong khối này)</option>
                ) : (
                  gradeFilteredLessons.map(l => (
                    <option key={l.id} value={l.id}>
                      Tuần {l.week}: {l.title} ({l.questions?.length || 0} câu - {l.subject} Khối {l.grade})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Tìm câu hỏi..."
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500 w-44"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportGradeQuestions}
              className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              title={`Xuất tất cả câu hỏi các tuần của ${selectedGrade === 0 ? 'tất cả các khối' : `Khối ${selectedGrade}`} ra file Excel/CSV`}
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" />
              <span>Xuất các tuần {selectedGrade === 0 ? 'tất cả khối' : `Khối ${selectedGrade}`} (.csv)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAiInitialMode('single');
                setShowAiModal(true);
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              title="AI tự động soạn câu trắc nghiệm từ tên bài học và file sách"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>AI Soạn Đề</span>
            </button>

            <button
              onClick={handleOpenAdd}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Thêm câu hỏi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Quick Week Strip for Selected Grade */}
      {gradeFilteredLessons.length > 0 && (
        <div className="bg-slate-50/80 p-3 rounded-2xl border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-slate-700 flex items-center gap-2">
              <span>Các tuần học của {selectedGrade === 0 ? 'tất cả khối' : `Khối ${selectedGrade}`} ({gradeFilteredLessons.length} tuần):</span>
              <span className="text-[11px] font-normal text-slate-500 hidden sm:inline">
                (Bấm vào tuần để chuyển nhanh bộ đề thi)
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              Tổng số: <strong>{gradeFilteredLessons.reduce((acc, l) => acc + (l.questions?.length || 0), 0)}</strong> câu hỏi
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 scrollbar-thin">
            {gradeFilteredLessons.map(l => {
              const isSelected = l.id === currentLesson?.id;
              const qCount = l.questions?.length || 0;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedLessonId(l.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-400'
                      : qCount === 0
                      ? 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50'
                  }`}
                  title={`Tuần ${l.week}: ${l.title} (${qCount} câu hỏi - Khối ${l.grade})`}
                >
                  <span>T{l.week}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected
                        ? 'bg-white/25 text-white'
                        : qCount === 0
                        ? 'bg-amber-200 text-amber-900 font-bold'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {qCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Questions List for Selected Lesson */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1 bg-white p-3 rounded-2xl border border-slate-100 shadow-xs">
          <div>
            <span className="text-slate-500">Đang xem: </span>
            <strong className="text-slate-900 text-sm">Tuần {currentLesson.week}: {currentLesson.title}</strong>
            <span className="ml-2 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
              Khối {currentLesson.grade} • {currentLesson.subject}
            </span>
            <span className="ml-2 text-slate-400">
              ({filteredQuestions.length} câu hỏi)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportSingleWeekQuestions}
              className="px-2.5 py-1 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-slate-200 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
              title="Xuất file câu hỏi riêng của tuần này"
            >
              <Download className="w-3 h-3" />
              <span>Xuất Tuần {currentLesson.week} (.csv)</span>
            </button>
            <span className="text-slate-300">|</span>
            <span>Ngưỡng đạt: <strong className="text-emerald-700">{currentLesson.quizConfig?.passingScore || 7}/10đ</strong></span>
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-400 text-xs border border-slate-100 space-y-3">
            <p>Chưa có câu hỏi nào cho bài học tuần này.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAiInitialMode('single');
                  setShowAiModal(true);
                }}
                className="px-4 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" /> AI Soạn câu hỏi từ sách
              </button>
              <button
                onClick={handleOpenAdd}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm câu hỏi
              </button>
              <button
                onClick={() => {
                  setImportMode('current_week');
                  setShowBatchUploadModal(true);
                }}
                className="px-3.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-xl text-xs font-bold border border-sky-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" /> Nạp câu hỏi từ file/text
              </button>
            </div>
          </div>
        ) : (
          filteredQuestions.map((q, idx) => (
            <div
              key={q.id}
              className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 transition-all hover:border-emerald-200"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <h4 className="text-xs md:text-sm font-bold text-slate-800">
                    {q.prompt}
                  </h4>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(q)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
                    title="Sửa câu hỏi"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                    title="Xóa câu hỏi"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 4 Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = optIdx === q.correctIndex;
                  return (
                    <div
                      key={optIdx}
                      className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-md text-[11px] font-bold flex items-center justify-center shrink-0 ${
                        isCorrect ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {['A', 'B', 'C', 'D'][optIdx]}
                      </span>
                      <span>{opt}</span>
                      {isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-auto shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>

              {q.explanation && (
                <div className="mt-2.5 p-2 bg-sky-50 rounded-xl text-[11px] text-sky-800 border border-sky-100">
                  <span className="font-bold">Lời giải/Giải thích: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* ==================== BATCH MULTI-WEEK UPLOAD MODAL ==================== */}
      {showBatchUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-yellow-100 text-amber-800 flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    Upload Câu Hỏi Bài Tập (1 Lần Cho Tất Cả Các Tuần)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tự động nhận diện và phân phối câu hỏi về đúng từng tuần học.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowBatchUploadModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scope & Mode Choice */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  1. Phạm vi nhập câu hỏi:
                </label>
                <div className="space-y-1.5 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer font-medium">
                    <input
                      type="radio"
                      name="importScope"
                      checked={importMode === 'all_weeks'}
                      onChange={() => setImportMode('all_weeks')}
                      className="text-emerald-600"
                    />
                    <span>Tất cả các tuần (phân phối theo cột Tuần)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium">
                    <input
                      type="radio"
                      name="importScope"
                      checked={importMode === 'current_week'}
                      onChange={() => setImportMode('current_week')}
                      className="text-emerald-600"
                    />
                    <span>Chỉ nạp vào Tuần {currentLesson.week}: {currentLesson.title}</span>
                  </label>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  2. Chế độ nạp dữ liệu:
                </label>
                <div className="space-y-1.5 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer font-medium">
                    <input
                      type="radio"
                      name="replaceMode"
                      checked={replaceMode === 'append'}
                      onChange={() => setReplaceMode('append')}
                      className="text-emerald-600"
                    />
                    <span>Thêm vào câu hỏi đang có (không xóa bài cũ)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium">
                    <input
                      type="radio"
                      name="replaceMode"
                      checked={replaceMode === 'replace'}
                      onChange={() => setReplaceMode('replace')}
                      className="text-emerald-600"
                    />
                    <span className="text-rose-700 font-semibold">Thay thế mới đề thi các tuần có trong file</span>
                  </label>
                </div>
              </div>
            </div>

            {/* File Upload Button + Paste Area */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  Chọn file CSV từ máy hoặc dán nội dung từ Excel vào bên dưới:
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-slate-300"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Chọn file .CSV từ máy tính</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <textarea
                rows={6}
                value={rawInputContent}
                onChange={e => {
                  setRawInputContent(e.target.value);
                  parseQuestionsData(e.target.value);
                }}
                placeholder={`Dán nội dung từ file Excel/CSV vào đây...
Tuần,Khối,Môn học,Tên bài học,Câu hỏi,Phương án A,Phương án B,Phương án C,Phương án D,Đáp án đúng,Giải thích
1,3,Tin học,Làm quen với máy tính,Máy tính để bàn gồm các bộ phận nào?,Thân máy; Màn hình; Phím; Chuột,Màn hình; Loa,Phím; Thước,Chuột; Sách,A,Gồm 4 bộ phận chính
2,3,Tin học,Chuột máy tính,Thao tác nhấp đúp là gì?,Nhấn chuột phải 1 lần,Nhấn nhanh nút trái 2 lần liên tiếp,Lăn con lăn,Kéo rê chuột,B,Nhấn nhanh 2 lần liên tiếp`}
                className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Error message */}
            {parseError && (
              <div className="mt-3 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            {/* Parsed Preview Summary Card */}
            {parsedPreview && (
              <div className="mt-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2 animate-in fade-in duration-150">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Đã phân tích thành công: {parsedPreview.totalCount} câu hỏi hợp lệ
                  </span>
                  <span className="text-emerald-700 font-semibold">
                    {Object.keys(parsedPreview.weekSummary).length} tuần học sẽ được cập nhật
                  </span>
                </div>

                {/* Week badges summary */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {Object.entries(parsedPreview.weekSummary).map(([week, count]) => (
                    <span
                      key={week}
                      className="px-2 py-0.5 bg-white text-emerald-800 text-[11px] font-bold rounded-lg border border-emerald-300 shadow-2xs"
                    >
                      Tuần {week}: {count} câu
                    </span>
                  ))}
                </div>

                {/* Preview first 3 questions */}
                <div className="mt-2 text-[11px] text-slate-600 bg-white/70 p-2.5 rounded-xl border border-emerald-200/50 max-h-32 overflow-y-auto space-y-1.5">
                  <span className="font-bold text-emerald-900 block">Ví dụ các câu hỏi được nhận diện:</span>
                  {parsedPreview.items.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="truncate">
                      <strong>[Tuần {item.week}]</strong> {item.question.prompt} → <em>Đáp án: {['A', 'B', 'C', 'D'][item.question.correctIndex]}</em>
                    </div>
                  ))}
                  {parsedPreview.items.length > 3 && (
                    <div className="italic text-slate-400">...và {parsedPreview.items.length - 3} câu hỏi khác</div>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="text-xs text-emerald-700 hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải lại file mẫu CSV nếu cần</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBatchUploadModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={!parsedPreview || parsedPreview.totalCount === 0}
                  onClick={handleConfirmBatchImport}
                  className={`px-5 py-2 rounded-xl text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 ${
                    parsedPreview && parsedPreview.totalCount > 0
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer hover:scale-102 active:scale-98'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>Xác nhận nạp trọn bộ ({parsedPreview?.totalCount || 0} câu)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SINGLE QUESTION EDIT MODAL ==================== */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-800">
                {editingQuestion ? 'Chỉnh sửa câu hỏi' : `Thêm câu hỏi mới vào Tuần ${currentLesson.week}`}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Nội dung câu hỏi:</label>
                <textarea
                  rows={3}
                  value={promptInput}
                  onChange={e => setPromptInput(e.target.value)}
                  placeholder="Nhập nội dung câu hỏi trắc nghiệm..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              {/* 4 Options */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 block">Các phương án trả lời & Chọn đáp án đúng:</label>

                {[
                  { label: 'A', val: option0, set: setOption0, idx: 0 },
                  { label: 'B', val: option1, set: setOption1, idx: 1 },
                  { label: 'C', val: option2, set: setOption2, idx: 2 },
                  { label: 'D', val: option3, set: setOption3, idx: 3 },
                ].map(opt => (
                  <div key={opt.label} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctIdx"
                      checked={correctIdxInput === opt.idx}
                      onChange={() => setCorrectIdxInput(opt.idx)}
                      className="w-4 h-4 text-emerald-600 cursor-pointer"
                      title="Chọn phương án này làm đáp án đúng"
                    />
                    <span className="w-5 text-xs font-bold text-slate-500">{opt.label}:</span>
                    <input
                      type="text"
                      value={opt.val}
                      onChange={e => opt.set(e.target.value)}
                      placeholder={`Nội dung phương án ${opt.label}`}
                      className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                      required={opt.idx < 2}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Lời giải thích cho học sinh:</label>
                <textarea
                  rows={2}
                  value={explanationInput}
                  onChange={e => setExplanationInput(e.target.value)}
                  placeholder="Giải thích ngắn gọn để học sinh hiểu bài..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Lưu câu hỏi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== AI QUIZ GENERATOR MODAL ==================== */}
      {currentLesson && (
        <AiQuizGeneratorModal
          isOpen={showAiModal}
          onClose={() => setShowAiModal(false)}
          lesson={currentLesson}
          allLessons={lessons}
          subjects={subjects}
          initialMode={aiInitialMode}
          cachedBookRef={effectiveBookRef}
          onUpdateCachedBookRef={setEffectiveBookRef}
          onApplyQuestions={handleApplyAiQuestions}
          onApplyBatchQuestions={handleApplyBatchAiQuestions}
        />
      )}
    </div>
  );
};
