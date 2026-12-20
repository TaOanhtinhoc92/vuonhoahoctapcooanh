import React, { useState } from 'react';
import { AppState, AuditLog } from '../../types';
import { exportBackupJSON } from '../../utils/storage';
import { buildStandaloneOfflineHtml } from '../../utils/generateSingleHtml';
import { Download, Upload, Shield, RotateCcw, AlertOctagon, FileCode2, Check, KeyRound, Cloud, Share2, Copy, CheckCheck, BookOpen, Plus, Trash2, ShieldCheck, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { WeekAccessPanel } from './WeekAccessPanel';
import { WeekAccessConfig } from '../../types';
import { DEFAULT_WEEK_ACCESS_CONFIG, PRESET_SUBJECT_SUGGESTIONS } from '../../utils/weekAccess';

interface SettingsBackupTabProps {
  appState: AppState;
  onRestoreState: (state: AppState) => void;
  onResetToSampleData: () => void;
  onChangeTeacherPassword: (newPass: string) => void | Promise<void>;
  onAddAcademicYear: (year: string) => void;
  onSetActiveAcademicYear: (year: string) => void;
  onAddSubject?: (subjectName: string) => void;
  onDeleteSubject?: (subjectName: string) => void;
  onUpdateWeekAccessConfig?: (config: WeekAccessConfig) => void;
  onAddAuditLog: (action: string, details: string) => void;
  isCloudConnected?: boolean;
  onForceSyncCloud?: () => Promise<void>;
}

export const SettingsBackupTab: React.FC<SettingsBackupTabProps> = ({
  appState,
  onRestoreState,
  onResetToSampleData,
  onChangeTeacherPassword,
  onAddAcademicYear,
  onSetActiveAcademicYear,
  onAddSubject,
  onDeleteSubject,
  onUpdateWeekAccessConfig,
  onAddAuditLog,
  isCloudConnected = true,
  onForceSyncCloud,
}) => {
  const [newPassInput, setNewPassInput] = useState('');
  const [confirmPassInput, setConfirmPassInput] = useState('');
  const [isSavingPass, setIsSavingPass] = useState(false);
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);

  // Subject inputs
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [subjectSuccessMsg, setSubjectSuccessMsg] = useState<string | null>(null);

  // Academic year inputs
  const [customYearInput, setCustomYearInput] = useState('');
  const [yearSuccessMsg, setYearSuccessMsg] = useState<string | null>(null);

  const handleCopyShareLink = () => {
    const url = window.location.origin;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    }).catch(() => {
      alert(`Đường link chia sẻ cho học sinh: ${url}`);
    });
  };

  const handleSyncNow = async () => {
    if (onForceSyncCloud) {
      setSyncStatusMsg('Đang tải và đồng bộ toàn bộ dữ liệu lên Đám mây...');
      try {
        await onForceSyncCloud();
        setSyncStatusMsg('Đồng bộ thành công! Tất cả máy học sinh sẽ nhìn thấy bài tập ngay lập tức.');
        setTimeout(() => setSyncStatusMsg(null), 4000);
      } catch (err) {
        setSyncStatusMsg('Đã có lỗi khi đồng bộ, vui lòng thử lại.');
      }
    }
  };

  const handleDownloadOfflineHtml = () => {
    const htmlString = buildStandaloneOfflineHtml();
    const blob = new Blob([htmlString], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vuon_hoa_hoc_tap.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    onAddAuditLog('Tải file HTML offline', 'Giáo viên tải về file vuon_hoa_hoc_tap.html để cài trên các máy tính phòng Tin học.');
  };

  const handleBackupJson = () => {
    exportBackupJSON(appState);
    onAddAuditLog('Sao lưu dữ liệu JSON', 'Giáo viên xuất file sao lưu dữ liệu toàn bộ hệ thống.');
  };

  const handleRestoreJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.classes && parsed.students && parsed.lessons) {
          onRestoreState(parsed);
          onAddAuditLog('Khôi phục dữ liệu', `Khôi phục thành công từ file ${file.name}`);
          alert('Khôi phục dữ liệu thành công!');
        } else {
          alert('File JSON không hợp lệ hoặc thiếu cấu trúc Vườn Hoa Học Tập.');
        }
      } catch (err) {
        alert('Lỗi đọc file JSON. Vui lòng kiểm tra lại định dạng file.');
      }
    };
    reader.readAsText(file);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    const trimmed = newPassInput.trim();
    if (!trimmed || trimmed.length < 4) {
      setPassMsg({ text: 'Mật khẩu giáo viên mới phải có ít nhất 4 ký tự.', type: 'error' });
      return;
    }
    if (trimmed !== confirmPassInput.trim()) {
      setPassMsg({ text: 'Mật khẩu xác nhận không khớp.', type: 'error' });
      return;
    }

    setIsSavingPass(true);
    try {
      await onChangeTeacherPassword(trimmed);
      setNewPassInput('');
      setConfirmPassInput('');
      setPassMsg({
        text: 'Đã đổi mật khẩu thành công! Mật khẩu mới đã đồng bộ tức thì đến tất cả các trình duyệt đang mở.',
        type: 'success',
      });
      onAddAuditLog('Đổi mật khẩu giáo viên', 'Mật khẩu quản trị giáo viên đã được đổi và đồng bộ tức thì lên đám mây.');
    } catch (err) {
      setPassMsg({ text: 'Đã lưu mật khẩu cục bộ (đang kết nối đồng bộ đám mây).', type: 'error' });
    } finally {
      setIsSavingPass(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Cloud Online Database & Multi-Device Sharing Section */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-sky-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-800">
                  Lưu Trữ Đám Mây Trực Tuyến & Chia Sẻ Nhiều Máy
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Đã kết nối Firebase Cloud
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Tất cả học sinh làm bài trên các máy tính khác nhau trong phòng Tin học hoặc ở nhà đều tự động lưu chung về một hệ thống duy nhất!
              </p>
            </div>
          </div>

          <button
            onClick={handleSyncNow}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Đồng bộ dữ liệu lên Đám mây ngay</span>
          </button>
        </div>

        {/* Share Link for Students Box */}
        <div className="p-4 bg-sky-50/60 rounded-2xl border border-sky-200 space-y-2">
          <label className="text-xs font-bold text-sky-950 flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5 text-sky-700" />
            <span>Đường link trang web gửi cho học sinh làm bài trên các máy khác:</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={typeof window !== 'undefined' ? window.location.origin : ''}
              className="flex-1 px-3 py-2 bg-white border border-sky-200 rounded-xl text-xs font-mono font-semibold text-slate-700 select-all"
            />
            <button
              onClick={handleCopyShareLink}
              className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
            >
              {copiedLink ? <CheckCheck className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Đã sao chép link!' : 'Sao chép link'}</span>
            </button>
          </div>
          <p className="text-[11px] text-sky-800 leading-relaxed">
            💡 <strong>Hướng dẫn cho giáo viên:</strong> Cô giáo chỉ cần gửi đường link trên cho các máy tính của học sinh trong phòng máy Tin học. Học sinh mở link, chọn tên và làm bài, kết quả và điểm số sẽ tức thì đồng bộ về máy của cô giáo trong thời gian thực!
          </p>
        </div>

        {syncStatusMsg && (
          <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{syncStatusMsg}</span>
          </div>
        )}
      </div>

      {/* Download standalone offline single HTML box */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-3xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold mb-1">
              <FileCode2 className="w-4 h-4" />
              <span>GÓI CÀI ĐẶT OFFLINE KHÔNG CẦN INTERNET</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">
              Tải file chạy trực tiếp: vuon_hoa_hoc_tap.html
            </h2>
            <p className="text-xs text-emerald-100 mt-1 leading-relaxed">
              File HTML duy nhất chứa đầy đủ HTML, CSS, JavaScript, bộ âm thanh Web Audio và dữ liệu mẫu. Thầy cô chỉ cần sao chép vào USB và mở bằng Chrome trên bất kỳ máy tính Windows nào trong phòng máy Tin học của trường, hoàn toàn không cần kết nối mạng hay cài đặt thêm phần mềm!
            </p>
          </div>

          <button
            onClick={handleDownloadOfflineHtml}
            className="px-5 py-3 bg-white hover:bg-emerald-50 text-emerald-800 rounded-2xl text-xs md:text-sm font-extrabold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Tải file vuon_hoa_hoc_tap.html</span>
          </button>
        </div>
      </div>

      {/* Backup and Restore Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Backup Card */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
              <Download className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              Sao lưu toàn bộ dữ liệu (JSON)
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Xuất toàn bộ danh sách lớp, học sinh, kế hoạch 35 tuần, câu hỏi, điểm số và trạng thái chậu hoa ra một file JSON an toàn trên máy tính.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              onClick={handleBackupJson}
              className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border border-emerald-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải file sao lưu JSON ngay</span>
            </button>
          </div>
        </div>

        {/* Restore Card */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              Khôi phục dữ liệu từ JSON
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Nhập lại dữ liệu đã sao lưu trước đó hoặc chuyển dữ liệu từ máy tính khác sang.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <label className="w-full py-2 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border border-sky-200 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Chọn file JSON để khôi phục</span>
              <input
                type="file"
                accept=".json"
                onChange={handleRestoreJsonFile}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Academic Year Management */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Quản lý Năm học & Niên khóa
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Thêm các năm học mới (ví dụ 2026-2027, 2027-2028...) để tiếp tục lưu trữ và theo dõi học sinh cho các năm tiếp theo.
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
            Năm hiện tại: {appState.academicYear}
          </span>
        </div>

        {/* Existing Years Pills */}
        <div className="mb-4">
          <label className="text-xs font-semibold text-slate-600 block mb-1.5">
            Danh sách các năm học trong hệ thống:
          </label>
          <div className="flex flex-wrap gap-2">
            {(appState.academicYears || ['2024-2025', '2025-2026', '2026-2027', '2027-2028']).map(yr => {
              const isActive = appState.academicYear === yr;
              return (
                <div
                  key={yr}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>Năm học {yr}</span>
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => {
                        onSetActiveAcademicYear(yr);
                        setYearSuccessMsg(`Đã chuyển sang năm học ${yr}`);
                        setTimeout(() => setYearSuccessMsg(null), 3000);
                      }}
                      className="text-[10px] bg-white text-slate-700 px-1.5 py-0.5 rounded-md hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 cursor-pointer"
                      title="Chọn làm năm học hiện tại"
                    >
                      Kích hoạt
                    </button>
                  )}
                  {isActive && <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-md">Đang chọn</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Add Year Form */}
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 max-w-lg">
          <label className="text-xs font-semibold text-slate-700 block mb-1">
            Thêm năm học mới:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customYearInput}
              onChange={e => setCustomYearInput(e.target.value)}
              placeholder="VD: 2026-2027, 2027-2028"
              className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
            />
            <button
              type="button"
              onClick={() => {
                const trimmed = customYearInput.trim();
                if (!trimmed) return;
                onAddAcademicYear(trimmed);
                setCustomYearInput('');
                setYearSuccessMsg(`Đã thêm thành công năm học ${trimmed}!`);
                setTimeout(() => setYearSuccessMsg(null), 3000);
              }}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
            >
              + Thêm năm học
            </button>
          </div>

          {/* Quick Suggestions */}
          <div className="mt-2 flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400">Gợi ý nhanh:</span>
            {['2026-2027', '2027-2028', '2028-2029', '2029-2030'].map(yr => (
              <button
                key={yr}
                type="button"
                onClick={() => setCustomYearInput(yr)}
                className="px-2 py-0.5 text-[11px] bg-white hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 rounded-md border border-slate-200 cursor-pointer"
              >
                {yr}
              </button>
            ))}
          </div>

          {yearSuccessMsg && (
            <div className="mt-2 text-xs font-bold text-emerald-700 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>{yearSuccessMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Subject Management Card */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-emerald-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                Quản lý Môn học trong Vườn hoa (Thêm môn học mới)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Thầy cô có thể bổ sung các môn học như <strong>Toán, Tiếng Việt, Tiếng Anh, Khoa học...</strong> để quản lý toàn diện các môn học trong trường.
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
            Tổng số: {(appState.subjects || ['Tin học', 'Công nghệ']).length} môn học
          </span>
        </div>

        {/* Existing Subjects Pills */}
        <div className="mb-4">
          <label className="text-xs font-semibold text-slate-600 block mb-1.5">
            Danh sách môn học đang có trong hệ thống:
          </label>
          <div className="flex flex-wrap gap-2">
            {(appState.subjects || ['Tin học', 'Công nghệ']).map(subj => {
              const isDefault = subj === 'Tin học' || subj === 'Công nghệ';
              return (
                <div
                  key={subj}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 text-emerald-950 text-xs font-bold shadow-2xs"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{subj}</span>
                  {!isDefault && onDeleteSubject && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Bạn có chắc muốn xóa môn "${subj}" khỏi hệ thống?`)) {
                          onDeleteSubject(subj);
                          setSubjectSuccessMsg(`Đã xóa môn "${subj}"`);
                          setTimeout(() => setSubjectSuccessMsg(null), 3000);
                        }
                      }}
                      className="text-slate-400 hover:text-rose-600 p-0.5 rounded cursor-pointer"
                      title={`Xóa môn ${subj}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Add Subject Form */}
        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 max-w-lg">
          <label className="text-xs font-semibold text-slate-700 block mb-1">
            Thêm môn học mới:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customSubjectInput}
              onChange={e => setCustomSubjectInput(e.target.value)}
              placeholder="VD: Toán, Tiếng Việt, Tiếng Anh..."
              className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
            />
            <button
              type="button"
              onClick={() => {
                const trimmed = customSubjectInput.trim();
                if (!trimmed) return;
                if (onAddSubject) {
                  onAddSubject(trimmed);
                }
                setCustomSubjectInput('');
                setSubjectSuccessMsg(`Đã thêm thành công môn học "${trimmed}"!`);
                setTimeout(() => setSubjectSuccessMsg(null), 3000);
              }}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm môn học</span>
            </button>
          </div>

          {/* Quick Subject Suggestions */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400">Gợi ý nhanh:</span>
            {PRESET_SUBJECT_SUGGESTIONS.map(sb => {
              const alreadyExists = (appState.subjects || ['Tin học', 'Công nghệ']).includes(sb);
              if (alreadyExists) return null;
              return (
                <button
                  key={sb}
                  type="button"
                  onClick={() => setCustomSubjectInput(sb)}
                  className="px-2 py-0.5 text-[11px] bg-white hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 rounded-md border border-slate-200 cursor-pointer"
                >
                  + {sb}
                </button>
              );
            })}
          </div>

          {subjectSuccessMsg && (
            <div className="mt-2 text-xs font-bold text-emerald-700 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>{subjectSuccessMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Week Access Control Panel */}
      {onUpdateWeekAccessConfig && (
        <WeekAccessPanel
          config={appState.weekAccessConfig || appState.settings.weekAccessConfig || DEFAULT_WEEK_ACCESS_CONFIG}
          onUpdateConfig={onUpdateWeekAccessConfig}
          onAddAuditLog={onAddAuditLog}
        />
      )}

      {/* Security & Password */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-emerald-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-800">
                  Mật Khẩu Quản Lý Giáo Viên (Duy Nhất & Tự Động Đồng Bộ)
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 flex items-center gap-1">
                  <Cloud className="w-3 h-3 text-sky-600" />
                  Đồng bộ tất cả trình duyệt
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Khi cô giáo đổi mật khẩu, tất cả các trình duyệt và máy tính khác đang mở đều nhận ngay mật khẩu mới này trong thời gian thực.
              </p>
            </div>
          </div>
        </div>

        {/* Current Password Display */}
        <div className="mb-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-semibold text-slate-600">Mật khẩu đang sử dụng chung trên hệ thống:</span>
            <code className="bg-white px-2.5 py-1 rounded-lg border border-slate-200 font-mono text-xs font-extrabold text-emerald-700 tracking-wider">
              {showCurrentPass ? (appState.teacherPasswordHash || 'cooanh2026') : '••••••••'}
            </code>
          </div>
          <button
            type="button"
            onClick={() => setShowCurrentPass(!showCurrentPass)}
            className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-600 rounded-lg border border-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {showCurrentPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showCurrentPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}</span>
          </button>
        </div>

        {/* Sync Reassurance Box */}
        <div className="p-3.5 mb-5 bg-sky-50/70 rounded-2xl border border-sky-200 text-xs text-sky-900 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-sky-950">
            <span>🌐 Cơ chế đồng bộ duy nhất:</span>
          </div>
          <p className="leading-relaxed text-[11px] text-sky-800">
            Hệ thống sử dụng cơ sở dữ liệu Firebase Cloud trực tuyến. Ngay khi cô giáo nhấn <strong>"Lưu mật khẩu mới & Đồng bộ ngay"</strong>, mọi máy tính trong phòng Tin học hoặc máy ở nhà có mở ứng dụng sẽ tự động cập nhật ngay lập tức. Thầy cô chỉ cần ghi nhớ duy nhất một mật khẩu mới này.
          </p>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-3.5 max-w-md">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Nhập mật khẩu giáo viên mới (tối thiểu 4 ký tự):
            </label>
            <input
              type="password"
              value={newPassInput}
              onChange={e => setNewPassInput(e.target.value)}
              placeholder="VD: cooanh2026 hoặc mật khẩu mới..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
              disabled={isSavingPass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Xác nhận lại mật khẩu mới:
            </label>
            <input
              type="password"
              value={confirmPassInput}
              onChange={e => setConfirmPassInput(e.target.value)}
              placeholder="Gõ lại chính xác mật khẩu mới..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
              disabled={isSavingPass}
            />
          </div>

          {passMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                passMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {passMsg.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{passMsg.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSavingPass}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer ${
              isSavingPass
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-md'
            }`}
          >
            {isSavingPass ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Đang đồng bộ mật khẩu lên đám mây...</span>
              </>
            ) : (
              <>
                <Cloud className="w-3.5 h-3.5" />
                <span>Lưu mật khẩu mới & Đồng bộ tất cả trình duyệt</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* System Audit Logs */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-100">
        <h3 className="text-sm font-bold text-slate-800 mb-3">
          Nhật ký thao tác hệ thống (Audit Logs)
        </h3>
        <p className="text-xs text-slate-500 mb-3">
          Ghi nhận các thao tác quan trọng như mở lại bài cho học sinh, sửa điểm, đổi mật khẩu và xuất dữ liệu.
        </p>

        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {appState.auditLogs.map(log => (
            <div key={log.id} className="p-2.5 bg-slate-50 rounded-xl text-xs border border-slate-200 flex items-start justify-between gap-3">
              <div>
                <div className="font-bold text-slate-800">{log.action}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{log.details}</div>
              </div>
              <div className="font-mono text-[10px] text-slate-400 shrink-0">{log.timestamp}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone: Reset Sample Data */}
      <div className="bg-rose-50/50 rounded-2xl p-5 border border-rose-200">
        <div className="flex items-center gap-2 text-rose-800 font-bold text-xs mb-1">
          <AlertOctagon className="w-4 h-4 text-rose-600" />
          <span>VÙNG THAO TÁC CẨN TRỌNG</span>
        </div>
        <p className="text-xs text-slate-600 mb-3 leading-relaxed">
          Thầy cô có thể nạp lại toàn bộ dữ liệu mẫu ban đầu (gồm 15 lớp, ngân hàng câu hỏi 35 tuần và các học sinh mẫu) để thử nghiệm lại từ đầu.
        </p>

        <button
          onClick={() => {
            if (confirm('CẢNH BÁO: Thao tác này sẽ đặt lại toàn bộ học sinh, kết quả bài làm về trạng thái mẫu ban đầu. Bạn có chắc chắn muốn thực hiện?')) {
              onResetToSampleData();
              onAddAuditLog('Khôi phục dữ liệu mẫu', 'Giáo viên đặt lại dữ liệu hệ thống về mặc định.');
              alert('Đã khôi phục dữ liệu mẫu ban đầu thành công!');
            }
          }}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Khôi phục dữ liệu mẫu ban đầu</span>
        </button>
      </div>
    </div>
  );
};
