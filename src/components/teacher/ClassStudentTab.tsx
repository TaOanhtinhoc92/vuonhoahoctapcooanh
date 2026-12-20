import React, { useState } from 'react';
import { SchoolClass, Student, Grade, QuizSubmission } from '../../types';
import { parseStudentsCSV } from '../../utils/storage';
import { FlowerPot } from '../FlowerPot';
import {
  getStudentSemesterFlowerProgress,
  calculateStudentFlowerProgress,
  STAGE_DESCRIPTIONS,
} from '../../utils/flowerProgress';
import {
  Plus,
  Upload,
  Trash2,
  Edit2,
  Search,
  UserCheck,
  X,
  Check,
  Eye,
  AlertTriangle,
  UserPlus,
  ListPlus,
  CheckSquare,
  Square,
  Sprout,
  RefreshCw,
  Flower2,
  Sparkles,
} from 'lucide-react';

interface ClassStudentTabProps {
  classes: SchoolClass[];
  students: Student[];
  submissions: QuizSubmission[];
  academicYears?: string[];
  currentAcademicYear?: string;
  onAddClass: (cls: SchoolClass) => void;
  onUpdateClass: (cls: SchoolClass) => void;
  onDeleteClass: (classId: string) => void;
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string) => void;
  onBatchDeleteStudents?: (studentIds: string[]) => void;
  onResetStudentPassword: (studentId: string) => void;
  onBatchImportStudents: (students: Student[]) => void;
  onResetStudentFlowerForSemester2?: (studentId: string, resetSubmissions?: boolean) => void;
  onBatchResetStudentFlowerForSemester2?: (studentIds: string[], resetSubmissions?: boolean) => void;
  onToggleStudentActiveSemester?: (studentId: string, semester: 1 | 2) => void;
}

export const ClassStudentTab: React.FC<ClassStudentTabProps> = ({
  classes,
  students,
  submissions,
  academicYears = ['2024-2025', '2025-2026', '2026-2027', '2027-2028'],
  currentAcademicYear = '2025-2026',
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onBatchDeleteStudents,
  onResetStudentPassword,
  onBatchImportStudents,
  onResetStudentFlowerForSemester2,
  onBatchResetStudentFlowerForSemester2,
  onToggleStudentActiveSemester,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<number>(0); // 0 = all
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Selection for batch deletion & batch flower reset
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  // Class Modal
  const [showClassModal, setShowClassModal] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [classNameInput, setClassNameInput] = useState('');
  const [classGradeInput, setClassGradeInput] = useState<Grade>(3);
  const [classYearInput, setClassYearInput] = useState<string>(currentAcademicYear);
  const [classToDelete, setClassToDelete] = useState<SchoolClass | null>(null);

  // Student Add/Edit Modal
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [addMode, setAddMode] = useState<'single' | 'multiline'>('single');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentNameInput, setStudentNameInput] = useState('');
  const [studentClassInput, setStudentClassInput] = useState('');
  const [studentColorInput, setStudentColorInput] = useState<'sunflower' | 'lotus' | 'rose' | 'sky' | 'orchid'>('sunflower');
  const [multilineNamesInput, setMultilineNamesInput] = useState('');

  // Delete Confirmation Modal (In-App Modal, no window.confirm)
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [showBatchDeleteModal, setShowBatchDeleteModal] = useState(false);

  // Reset Flower Pot HK2 Modals
  const [studentToResetFlower, setStudentToResetFlower] = useState<Student | null>(null);
  const [showBatchResetFlowerModal, setShowBatchResetFlowerModal] = useState(false);
  const [classToResetFlower, setClassToResetFlower] = useState<SchoolClass | null>(null);
  const [resetSubmissionsOption, setResetSubmissionsOption] = useState(false);

  // Success Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Preview Flower Modal
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [previewSemester, setPreviewSemester] = useState<1 | 2>(1);

  // CSV Import State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importCsvText, setImportCsvText] = useState('');
  const [importError, setImportError] = useState('');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filter classes & students
  const filteredClasses = classes.filter(c => selectedGrade === 0 || c.grade === selectedGrade);

  const filteredStudents = students.filter(s => {
    if (selectedGrade !== 0 && s.grade !== selectedGrade) return false;
    if (selectedClassId !== 'all' && s.classId !== selectedClassId) return false;
    if (searchTerm.trim()) {
      return s.name.toLowerCase().includes(searchTerm.toLowerCase().trim());
    }
    return true;
  });

  // Toggle selection
  const handleToggleSelectAll = () => {
    if (selectedStudentIds.length === filteredStudents.length && filteredStudents.length > 0) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(filteredStudents.map(s => s.id));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    if (selectedStudentIds.includes(id)) {
      setSelectedStudentIds(selectedStudentIds.filter(sId => sId !== id));
    } else {
      setSelectedStudentIds([...selectedStudentIds, id]);
    }
  };

  const handleOpenAddClass = () => {
    setEditingClass(null);
    setClassNameInput('');
    setClassGradeInput(3);
    setClassYearInput(currentAcademicYear);
    setShowClassModal(true);
  };

  const handleSaveClass = () => {
    const trimmed = classNameInput.trim().toUpperCase();
    if (!trimmed) return;

    if (editingClass) {
      onUpdateClass({
        ...editingClass,
        name: trimmed,
        grade: classGradeInput,
        academicYear: classYearInput,
      });
      triggerToast(`Đã cập nhật lớp ${trimmed}`);
    } else {
      onAddClass({
        id: `cls_${Date.now()}`,
        name: trimmed,
        grade: classGradeInput,
        academicYear: classYearInput,
      });
      triggerToast(`Đã tạo mới lớp ${trimmed} (Năm học ${classYearInput})`);
    }
    setShowClassModal(false);
  };

  const handleOpenAddStudent = () => {
    setEditingStudent(null);
    setAddMode('single');
    setStudentNameInput('');
    setMultilineNamesInput('');
    // Default to currently selected class, or first class
    const defaultCls = selectedClassId !== 'all' ? selectedClassId : (classes[0]?.id || '');
    setStudentClassInput(defaultCls);
    setStudentColorInput('sunflower');
    setShowStudentModal(true);
  };

  const handleSaveStudent = () => {
    if (!studentClassInput) return;
    const targetCls = classes.find(c => c.id === studentClassInput);
    const grade = targetCls ? targetCls.grade : 3;

    if (editingStudent) {
      const trimmed = studentNameInput.trim();
      if (!trimmed) return;
      onUpdateStudent({
        ...editingStudent,
        name: trimmed,
        classId: studentClassInput,
        grade,
        flowerColor: studentColorInput,
      });
      triggerToast(`Đã cập nhật thông tin học sinh ${trimmed}`);
    } else if (addMode === 'single') {
      const trimmed = studentNameInput.trim();
      if (!trimmed) return;
      onAddStudent({
        id: `st_${Date.now()}`,
        name: trimmed,
        classId: studentClassInput,
        grade,
        password: '123',
        flowerColor: studentColorInput,
      });
      triggerToast(`Đã thêm học sinh ${trimmed} vào lớp ${targetCls?.name}`);
    } else {
      // Multiline paste
      const lines = multilineNamesInput.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length === 0) return;

      const newBatch: Student[] = lines.map((name, i) => ({
        id: `st_bulk_${Date.now()}_${i}`,
        name,
        classId: studentClassInput,
        grade,
        password: '123',
        flowerColor: 'sunflower',
      }));

      onBatchImportStudents(newBatch);
      triggerToast(`Đã thêm thành công ${newBatch.length} học sinh vào lớp ${targetCls?.name}`);
    }
    setShowStudentModal(false);
  };

  // Delete Single Student Confirmed
  const handleConfirmDeleteSingle = () => {
    if (!studentToDelete) return;
    onDeleteStudent(studentToDelete.id);
    setSelectedStudentIds(prev => prev.filter(id => id !== studentToDelete.id));
    triggerToast(`Đã xóa học sinh ${studentToDelete.name}`);
    setStudentToDelete(null);
  };

  // Delete Batch Students Confirmed
  const handleConfirmDeleteBatch = () => {
    if (selectedStudentIds.length === 0) return;
    if (onBatchDeleteStudents) {
      onBatchDeleteStudents(selectedStudentIds);
    } else {
      selectedStudentIds.forEach(id => onDeleteStudent(id));
    }
    triggerToast(`Đã xóa ${selectedStudentIds.length} học sinh được chọn.`);
    setSelectedStudentIds([]);
    setShowBatchDeleteModal(false);
  };

  // Delete Class Confirmed
  const handleConfirmDeleteClass = () => {
    if (!classToDelete) return;
    onDeleteClass(classToDelete.id);
    triggerToast(`Đã xóa lớp ${classToDelete.name}`);
    setClassToDelete(null);
  };

  // Reset Flower Pot HK2 Confirmed Handlers
  const handleConfirmResetSingleFlowerHK2 = () => {
    if (!studentToResetFlower) return;
    if (onResetStudentFlowerForSemester2) {
      onResetStudentFlowerForSemester2(studentToResetFlower.id, resetSubmissionsOption);
    }
    triggerToast(`Đã load lại chậu hoa ban đầu Học kì 2 cho em ${studentToResetFlower.name}!`);
    setStudentToResetFlower(null);
  };

  const handleConfirmResetBatchFlowerHK2 = () => {
    if (selectedStudentIds.length === 0) return;
    if (onBatchResetStudentFlowerForSemester2) {
      onBatchResetStudentFlowerForSemester2(selectedStudentIds, resetSubmissionsOption);
    }
    triggerToast(`Đã load lại chậu hoa Học kì 2 cho ${selectedStudentIds.length} học sinh được chọn!`);
    setSelectedStudentIds([]);
    setShowBatchResetFlowerModal(false);
  };

  const handleConfirmResetClassFlowerHK2 = () => {
    if (!classToResetFlower) return;
    const classStudents = students.filter(s => s.classId === classToResetFlower.id);
    if (onBatchResetStudentFlowerForSemester2 && classStudents.length > 0) {
      onBatchResetStudentFlowerForSemester2(classStudents.map(s => s.id), resetSubmissionsOption);
    }
    triggerToast(`Đã load lại chậu hoa ban đầu Học kì 2 cho toàn bộ ${classStudents.length} học sinh lớp ${classToResetFlower.name}!`);
    setClassToResetFlower(null);
  };

  const handleProcessImportCsv = () => {
    setImportError('');
    if (!importCsvText.trim()) {
      setImportError('Vui lòng dán nội dung CSV hoặc tải file.');
      return;
    }

    try {
      const parsed = parseStudentsCSV(importCsvText);
      if (parsed.length === 0) {
        setImportError('Không tìm thấy dữ liệu học sinh hợp lệ. Cột mẫu: Họ và tên, Lớp, Khối');
        return;
      }

      const newStudents: Student[] = [];
      parsed.forEach((item, idx) => {
        if (!item.name) return;
        let matchedClass = classes.find(c => c.name.toLowerCase() === (item.classId || '').toLowerCase());
        if (!matchedClass) {
          matchedClass = classes.find(c => c.grade === item.grade) || classes[0];
        }

        newStudents.push({
          id: `imp_st_${Date.now()}_${idx}`,
          name: item.name,
          classId: matchedClass ? matchedClass.id : (classes[0]?.id || 'c3a1'),
          grade: matchedClass ? matchedClass.grade : (item.grade || 3),
          password: '123',
          flowerColor: 'sunflower',
        });
      });

      onBatchImportStudents(newStudents);
      triggerToast(`Đã nhập thành công ${newStudents.length} học sinh từ file CSV.`);
      setShowImportModal(false);
      setImportCsvText('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi xử lý file CSV';
      setImportError(`Lỗi xử lý CSV: ${msg}`);
    }
  };

  const sampleCsvTemplate = `Họ và tên,Lớp,Khối
Nguyễn Văn An,3A1,3
Trần Thị Mai,3A1,3
Lê Hoàng Nam,3A2,3
Phạm Thu Hà,4A1,4`;

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-18 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-4 duration-200">
          <Check className="w-4 h-4 text-emerald-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Controls Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 flex flex-wrap items-center justify-between gap-4">
        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-semibold">Khối:</span>
            <select
              value={selectedGrade}
              onChange={e => {
                setSelectedGrade(parseInt(e.target.value, 10));
                setSelectedClassId('all');
                setSelectedStudentIds([]);
              }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-semibold"
            >
              <option value={0}>Tất cả khối (1-5)</option>
              <option value={1}>Khối 1</option>
              <option value={2}>Khối 2</option>
              <option value={3}>Khối 3</option>
              <option value={4}>Khối 4</option>
              <option value={5}>Khối 5</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-semibold">Lớp:</span>
            <select
              value={selectedClassId}
              onChange={e => {
                setSelectedClassId(e.target.value);
                setSelectedStudentIds([]);
              }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-semibold"
            >
              <option value="all">Tất cả lớp ({filteredClasses.length})</option>
              {filteredClasses.map(c => (
                <option key={c.id} value={c.id}>
                  Lớp {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Tìm theo họ tên..."
              className="pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenAddClass}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm lớp
          </button>

          <button
            onClick={() => setShowImportModal(true)}
            className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-sky-200 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Nhập danh sách CSV
          </button>

          <button
            onClick={handleOpenAddStudent}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Thêm học sinh</span>
          </button>
        </div>
      </div>

      {/* Class Pills list with delete/edit */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100">
        <h3 className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">
          Danh sách lớp học ({filteredClasses.length} lớp)
        </h3>
        <div className="flex flex-wrap gap-2">
          {filteredClasses.map(c => {
            const count = students.filter(s => s.classId === c.id).length;
            const isSelected = selectedClassId === c.id;

            return (
              <div
                key={c.id}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition-all ${
                  isSelected
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <button
                  onClick={() => {
                    setSelectedClassId(isSelected ? 'all' : c.id);
                    setSelectedStudentIds([]);
                  }}
                  className="cursor-pointer"
                >
                  Lớp {c.name} ({count} em)
                </button>
                <button
                  onClick={() => {
                    setEditingClass(c);
                    setClassNameInput(c.name);
                    setClassGradeInput(c.grade);
                    setShowClassModal(true);
                  }}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Sửa tên lớp"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setClassToDelete(c)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  title="Xóa lớp"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Batch Action Toolbar when items are selected */}
      {selectedStudentIds.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
            <CheckSquare className="w-4 h-4 text-emerald-600" />
            <span>Đã chọn {selectedStudentIds.length} học sinh</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedStudentIds([])}
              className="px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200/50 rounded-xl cursor-pointer"
            >
              Bỏ chọn
            </button>

            <button
              onClick={() => {
                setResetSubmissionsOption(false);
                setShowBatchResetFlowerModal(true);
              }}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              title="Load lại chậu hoa ban đầu cho Học kì 2 cho các học sinh đã chọn"
            >
              <Sprout className="w-3.5 h-3.5 text-yellow-200" />
              <span>Load chậu hoa HK2 ({selectedStudentIds.length} em)</span>
            </button>

            <button
              onClick={() => setShowBatchDeleteModal(true)}
              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa ({selectedStudentIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Student Roster Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-800">
              Danh sách học sinh ({filteredStudents.length} em)
            </h2>
            {selectedClassId !== 'all' && (
              <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                Lớp {classes.find(c => c.id === selectedClassId)?.name}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedClassId !== 'all' && (
              <button
                onClick={() => {
                  const cls = classes.find(c => c.id === selectedClassId);
                  if (cls) {
                    setResetSubmissionsOption(false);
                    setClassToResetFlower(cls);
                  }
                }}
                className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="Load lại chậu hoa ban đầu Học kì 2 cho toàn bộ học sinh lớp này"
              >
                <Sprout className="w-3.5 h-3.5 text-emerald-600" />
                <span>Load chậu hoa HK2 cả lớp</span>
              </button>
            )}

            <button
              onClick={handleOpenAddStudent}
              className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm học sinh
            </button>
            <span className="text-xs text-slate-400 hidden sm:inline">
              Mật khẩu mặc định: <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-700">123</code>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={filteredStudents.length > 0 && selectedStudentIds.length === filteredStudents.length}
                    onChange={handleToggleSelectAll}
                    className="w-3.5 h-3.5 rounded text-emerald-600 cursor-pointer"
                    title="Chọn tất cả"
                  />
                </th>
                <th className="py-2.5 px-3 w-12 text-center">STT</th>
                <th className="py-2.5 px-4">Họ và tên học sinh</th>
                <th className="py-2.5 px-4">Lớp</th>
                <th className="py-2.5 px-4">Khối</th>
                <th className="py-2.5 px-4 text-center">Tiến độ bài làm</th>
                <th className="py-2.5 px-4 text-center">Trạng thái hoa</th>
                <th className="py-2.5 px-4 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="max-w-xs mx-auto text-center space-y-2">
                      <p>Chưa có học sinh nào phù hợp bộ lọc.</p>
                      <button
                        onClick={handleOpenAddStudent}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Thêm học sinh ngay</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st, index) => {
                  const cls = classes.find(c => c.id === st.classId);
                  const stSubs = submissions.filter(s => s.studentId === st.id);
                  const isHK2 = !!st.semester2Reset || st.activeSemester === 2;
                  const stats = getStudentSemesterFlowerProgress(st, submissions);
                  const isChecked = selectedStudentIds.includes(st.id);

                  return (
                    <tr
                      key={st.id}
                      className={`hover:bg-slate-50/70 transition-colors ${isChecked ? 'bg-emerald-50/40' : ''}`}
                    >
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelectOne(st.id)}
                          className="w-3.5 h-3.5 rounded text-emerald-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-slate-400">{index + 1}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-800">{st.name}</td>
                      <td className="py-2.5 px-4 font-semibold text-emerald-700">{cls?.name || 'Chưa xếp'}</td>
                      <td className="py-2.5 px-4 text-slate-600">Khối {st.grade}</td>
                      <td className="py-2.5 px-4 text-center font-mono">
                        <span className="font-bold text-emerald-600">{stSubs.length}</span>/35 tuần
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          <button
                            onClick={() => {
                              setViewingStudent(st);
                              setPreviewSemester(isHK2 ? 2 : 1);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                              isHK2
                                ? stats.isWilted
                                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                                  : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                : stats.isWilted
                                ? 'bg-amber-50 text-amber-900 border-amber-200'
                                : 'bg-purple-50 text-purple-900 border-purple-200'
                            }`}
                            title={stats.stageTitle}
                          >
                            <Eye className="w-3 h-3 text-slate-500" />
                            <span>{isHK2 ? '🌱 HK2' : '🌸 HK1'}: GĐ {stats.stage}/15</span>
                          </button>
                          {stats.isWilted ? (
                            <span className="text-[10px] text-amber-700 font-semibold">🥀 Cần chăm sóc</span>
                          ) : isHK2 && stats.stage === 1 ? (
                            <span className="text-[10px] text-emerald-700 font-semibold">Hạt mầm HK2</span>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right space-x-1 whitespace-nowrap">
                        {/* LOAD LAI CHAU HOA HK2 BUTTON */}
                        <button
                          onClick={() => {
                            setStudentToResetFlower(st);
                            setResetSubmissionsOption(false);
                          }}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            isHK2
                              ? 'text-emerald-700 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300'
                              : 'text-slate-400 hover:text-emerald-700 hover:bg-emerald-50'
                          }`}
                          title={
                            isHK2
                              ? `Chậu hoa HK2 đang hoạt động (Giai đoạn ${stats.stage}/15). Bấm để tải lại chậu hoa ban đầu HK2 hoặc đổi học kì`
                              : 'Load lại chậu hoa ban đầu cho Học kì 2 để học sinh tiếp tục chăm sóc'
                          }
                        >
                          <Sprout className="w-3.5 h-3.5 text-emerald-600" />
                        </button>

                        <button
                          onClick={() => {
                            onResetStudentPassword(st.id);
                            triggerToast(`Đã đặt lại mật khẩu của ${st.name} về 123`);
                          }}
                          className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-sky-50 transition-colors cursor-pointer"
                          title="Đặt lại mật khẩu về 123"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingStudent(st);
                            setStudentNameInput(st.name);
                            setStudentClassInput(st.classId);
                            setStudentColorInput(st.flowerColor || 'sunflower');
                            setShowStudentModal(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Sửa học sinh"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setStudentToDelete(st)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Xóa học sinh này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ADD / EDIT STUDENT MODAL (Single + Multiline quick paste) */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-800">
                {editingStudent ? 'Chỉnh sửa thông tin học sinh' : 'Thêm học sinh vào danh sách'}
              </h3>
              <button
                onClick={() => setShowStudentModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode selector if adding new */}
            {!editingStudent && (
              <div className="flex gap-1 p-1 bg-slate-100 rounded-xl mb-4 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAddMode('single')}
                  className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    addMode === 'single' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Thêm 1 em</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddMode('multiline')}
                  className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    addMode === 'multiline' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <ListPlus className="w-3.5 h-3.5" />
                  <span>Dán nhiều tên cùng lúc</span>
                </button>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Xếp vào lớp học:</label>
                <select
                  value={studentClassInput}
                  onChange={e => setStudentClassInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>
                      Lớp {c.name} (Khối {c.grade})
                    </option>
                  ))}
                </select>
              </div>

              {/* Single student name input */}
              {(editingStudent || addMode === 'single') ? (
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Họ và tên học sinh:
                  </label>
                  <input
                    type="text"
                    value={studentNameInput}
                    onChange={e => setStudentNameInput(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn An"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                    autoFocus
                  />
                </div>
              ) : (
                /* Multiline student names input */
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Danh sách tên học sinh (mỗi bạn 1 dòng):
                  </label>
                  <textarea
                    rows={6}
                    value={multilineNamesInput}
                    onChange={e => setMultilineNamesInput(e.target.value)}
                    placeholder={`Nguyễn Văn An
Trần Thị Mai
Lê Hoàng Nam
Phạm Thu Hà`}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                    autoFocus
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Cô giáo có thể copy từ danh sách lớp Word/Excel và dán vào đây rất nhanh!
                  </span>
                </div>
              )}

              {/* Flower color preference (if single) */}
              {(editingStudent || addMode === 'single') && (
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Màu sắc hoa khởi đầu:
                  </label>
                  <select
                    value={studentColorInput}
                    onChange={e => setStudentColorInput(e.target.value as 'sunflower' | 'lotus' | 'rose' | 'sky' | 'orchid')}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="sunflower">Hoa hướng dương (Vàng rực rỡ)</option>
                    <option value="lotus">Hoa sen (Hồng dịu dàng)</option>
                    <option value="rose">Hoa hồng (Đỏ thắm)</option>
                    <option value="sky">Hoa lan xanh (Xanh da trời)</option>
                    <option value="orchid">Hoa phong lan tím (Tím thanh tao)</option>
                  </select>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowStudentModal(false)}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveStudent}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                {editingStudent ? 'Lưu thay đổi' : addMode === 'multiline' ? 'Thêm toàn bộ danh sách' : 'Lưu học sinh'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: IN-APP DELETE SINGLE STUDENT CONFIRMATION (NO window.confirm) */}
      {studentToDelete && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-slate-800">
              Xác nhận xóa học sinh?
            </h3>

            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Bạn có chắc chắn muốn xóa học sinh <strong>{studentToDelete.name}</strong> (Lớp {classes.find(c => c.id === studentToDelete.classId)?.name}) khỏi hệ thống?
            </p>
            <p className="text-[11px] text-rose-600 mt-1">
              Các kết quả bài làm và chậu hoa của học sinh này cũng sẽ được dọn dẹp.
            </p>

            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmDeleteSingle}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Đồng ý xóa</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: IN-APP BATCH DELETE CONFIRMATION */}
      {showBatchDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-slate-800">
              Xóa {selectedStudentIds.length} học sinh đã chọn?
            </h3>

            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Thao tác này sẽ xóa vĩnh viễn <strong>{selectedStudentIds.length} học sinh</strong> cùng dữ liệu kết quả bài làm tương ứng.
            </p>

            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                onClick={() => setShowBatchDeleteModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmDeleteBatch}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xác nhận xóa tất cả</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: IN-APP DELETE CLASS CONFIRMATION */}
      {classToDelete && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-slate-800">
              Xác nhận xóa lớp {classToDelete.name}?
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Các học sinh thuộc lớp {classToDelete.name} sẽ bị xóa khỏi danh sách. Bạn có chắc muốn tiếp tục?
            </p>

            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                onClick={() => setClassToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmDeleteClass}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Đồng ý xóa lớp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Class Modal (Add / Edit Class) */}
      {showClassModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-base font-bold text-slate-800 mb-4">
              {editingClass ? 'Chỉnh sửa lớp học' : 'Thêm lớp học mới'}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Tên lớp (VD: 3A1, 4A2):</label>
                <input
                  type="text"
                  value={classNameInput}
                  onChange={e => setClassNameInput(e.target.value)}
                  placeholder="3A1"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Khối lớp:</label>
                <select
                  value={classGradeInput}
                  onChange={e => setClassGradeInput(parseInt(e.target.value, 10) as Grade)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  <option value={1}>Khối 1</option>
                  <option value={2}>Khối 2</option>
                  <option value={3}>Khối 3</option>
                  <option value={4}>Khối 4</option>
                  <option value={5}>Khối 5</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Năm học:</label>
                <select
                  value={classYearInput}
                  onChange={e => setClassYearInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  {academicYears.map(yr => (
                    <option key={yr} value={yr}>
                      Năm học {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setShowClassModal(false)}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveClass}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Lưu lớp học
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="text-base font-bold text-slate-800">
                Nhập danh sách học sinh từ CSV
              </h3>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Dán nội dung CSV gồm các cột: <strong>Họ và tên, Lớp, Khối</strong>. Mật khẩu mặc định của học sinh sẽ tự động được đặt là <code className="text-emerald-700 font-bold">123</code>.
            </p>

            <textarea
              rows={8}
              value={importCsvText}
              onChange={e => setImportCsvText(e.target.value)}
              placeholder={sampleCsvTemplate}
              className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-emerald-500"
            />

            {importError && (
              <div className="mt-2 p-2 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
                {importError}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={() => setImportCsvText(sampleCsvTemplate)}
                className="text-xs text-sky-600 hover:underline font-semibold cursor-pointer"
              >
                Điền dữ liệu mẫu
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowImportModal(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  onClick={handleProcessImportCsv}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Xác nhận nhập danh sách
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RESET FLOWER FOR SEMESTER 2 (INDIVIDUAL) */}
      {studentToResetFlower && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Sprout className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  {studentToResetFlower.semester2Reset
                    ? 'Quản lý chậu hoa Học kì 2'
                    : 'Load lại chậu hoa ban đầu cho Học kì 2'}
                </h3>
                <p className="text-xs text-slate-500">
                  Học sinh: <strong>{studentToResetFlower.name}</strong> • Lớp{' '}
                  {classes.find(c => c.id === studentToResetFlower.classId)?.name}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-100 text-xs text-slate-700 leading-relaxed">
              <p className="font-semibold text-emerald-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Khởi tạo chậu hoa mới cho giai đoạn Học kì 2</span>
              </p>
              <p>
                • Chậu hoa của em sẽ trở về <strong>Giai đoạn 1: Hạt giống trong đất</strong> để bắt đầu chu trình chăm sóc mới trong Học kì 2.
              </p>
              <p>
                • Hoa sẽ vươn mầm và phát triển dần qua 15 giai đoạn theo từng bài tập tuần (bắt đầu từ Tuần 19 đến Tuần 35).
              </p>
              <p className="text-slate-500">
                • <em>Toàn bộ lịch sử bài làm và chậu hoa Học kì 1 của em vẫn được lưu giữ an toàn trong hệ thống.</em>
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 cursor-pointer hover:bg-slate-100/70 transition-colors">
                <input
                  type="checkbox"
                  checked={resetSubmissionsOption}
                  onChange={e => setResetSubmissionsOption(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                />
                <span>Xóa các bài làm đã nộp từ Tuần 19 trở đi (để em làm lại bài HK2 từ đầu)</span>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              {studentToResetFlower.semester2Reset && onToggleStudentActiveSemester && (
                <button
                  type="button"
                  onClick={() => {
                    const newSem = studentToResetFlower.activeSemester === 2 ? 1 : 2;
                    onToggleStudentActiveSemester(studentToResetFlower.id, newSem);
                    triggerToast(`Đã chuyển hiển thị chậu hoa của ${studentToResetFlower.name} sang Học kì ${newSem}`);
                    setStudentToResetFlower(null);
                  }}
                  className="text-xs text-sky-700 hover:underline font-semibold cursor-pointer"
                >
                  {studentToResetFlower.activeSemester === 2 ? '← Chuyển về xem chậu hoa HK1' : '→ Chuyển sang xem chậu hoa HK2'}
                </button>
              )}

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setStudentToResetFlower(null)}
                  className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleConfirmResetSingleFlowerHK2}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Sprout className="w-3.5 h-3.5" />
                  <span>Xác nhận Load chậu hoa HK2</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BATCH RESET FLOWER HK2 */}
      {showBatchResetFlowerModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Sprout className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Load chậu hoa HK2 cho {selectedStudentIds.length} học sinh
                </h3>
                <p className="text-xs text-slate-500">
                  Áp dụng cho các học sinh đang được tích chọn
                </p>
              </div>
            </div>

            <div className="space-y-2.5 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-100 text-xs text-slate-700 leading-relaxed">
              <p>
                • Khởi tạo chậu hoa ban đầu (Giai đoạn 1: Hạt giống trong đất) cho <strong>{selectedStudentIds.length} em</strong> để bắt đầu chăm sóc hoa trong Học kì 2.
              </p>
              <p>
                • Các bài làm từ Tuần 19 trở đi sẽ được tính vào tiến trình lớn lên của chậu hoa HK2.
              </p>
              <p className="text-slate-500">
                • <em>Kết quả Học kì 1 của các em vẫn được bảo toàn nguyên vẹn.</em>
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 cursor-pointer hover:bg-slate-100/70 transition-colors">
                <input
                  type="checkbox"
                  checked={resetSubmissionsOption}
                  onChange={e => setResetSubmissionsOption(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                />
                <span>Xóa các bài làm từ Tuần 19 trở đi của các em này (nếu muốn làm lại bài)</span>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowBatchResetFlowerModal(false)}
                className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmResetBatchFlowerHK2}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Sprout className="w-3.5 h-3.5" />
                <span>Load chậu hoa HK2 ({selectedStudentIds.length} em)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CLASS RESET FLOWER HK2 */}
      {classToResetFlower && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Sprout className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Load lại chậu hoa HK2 cả lớp {classToResetFlower.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Sĩ số: {students.filter(s => s.classId === classToResetFlower.id).length} học sinh
                </p>
              </div>
            </div>

            <div className="space-y-2.5 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-100 text-xs text-slate-700 leading-relaxed">
              <p>
                • Bạn có chắc chắn muốn load lại chậu hoa ban đầu Học kì 2 cho <strong>toàn bộ học sinh lớp {classToResetFlower.name}</strong>?
              </p>
              <p>
                • Chậu hoa của cả lớp sẽ trở về Giai đoạn 1 (Hạt giống trong đất) cho Học kì 2 để sẵn sàng bước vào chu trình thi đua mới từ Tuần 19 đến Tuần 35.
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 cursor-pointer hover:bg-slate-100/70 transition-colors">
                <input
                  type="checkbox"
                  checked={resetSubmissionsOption}
                  onChange={e => setResetSubmissionsOption(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                />
                <span>Xóa các bài làm từ Tuần 19 trở đi của lớp này (để làm lại từ đầu)</span>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setClassToResetFlower(null)}
                className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmResetClassFlowerHK2}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Sprout className="w-3.5 h-3.5" />
                <span>Xác nhận Load HK2 cả lớp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Individual Student Flower Preview Modal */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl text-center relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setViewingStudent(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-800 mb-0.5">
              Chậu hoa của {viewingStudent.name}
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              {classes.find(c => c.id === viewingStudent.classId)?.name || ''} • Khối {viewingStudent.grade}
            </p>

            {/* Semester Switcher Tabs */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-2xl mb-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => setPreviewSemester(1)}
                className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                  previewSemester === 1
                    ? 'bg-white text-purple-800 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🌸 Học kì 1 (Tuần 1-18)
              </button>
              <button
                type="button"
                onClick={() => setPreviewSemester(2)}
                className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                  previewSemester === 2
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🌱 Học kì 2 (Tuần 19-35)
              </button>
            </div>

            {(() => {
              const stSubs = submissions.filter(s => s.studentId === viewingStudent.id);
              const progress = calculateStudentFlowerProgress(stSubs, {
                semester: previewSemester,
                startWeek: viewingStudent.semester2StartWeek || 19,
                isSemester2Reset: !!viewingStudent.semester2Reset,
              });

              return (
                <div className="space-y-3">
                  <FlowerPot
                    stage={progress.stage}
                    isWilted={progress.isWilted}
                    studentName={viewingStudent.name}
                    className={`Lớp ${classes.find(c => c.id === viewingStudent.classId)?.name || ''}`}
                    flowerColor={viewingStudent.flowerColor}
                    completedWeeksCount={progress.totalSubmissions}
                    totalWeeks={previewSemester === 1 ? 18 : 17}
                    size="md"
                  />

                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs">
                    <span className="font-bold text-slate-700 block">{progress.stageTitle}</span>
                    <span className="text-slate-500 text-[11px] mt-0.5 block">{progress.stageDesc}</span>
                  </div>
                </div>
              );
            })()}

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = viewingStudent;
                  setViewingStudent(null);
                  setStudentToResetFlower(target);
                }}
                className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Sprout className="w-3.5 h-3.5" />
                <span>Load lại chậu hoa HK2</span>
              </button>

              <button
                onClick={() => setViewingStudent(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
