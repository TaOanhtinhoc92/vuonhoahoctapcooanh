import React, { useState } from 'react';
import { WeekAccessConfig, Grade } from '../../types';
import { Lock, Unlock, CheckCircle2, AlertCircle, Sparkles, Calendar, ShieldCheck, ChevronRight, Cloud, RefreshCw, Bell } from 'lucide-react';

interface WeekAccessPanelProps {
  config: WeekAccessConfig;
  onUpdateConfig: (newConfig: WeekAccessConfig) => void;
  onAddAuditLog?: (action: string, details: string) => void;
  isCloudConnected?: boolean;
}

export const WeekAccessPanel: React.FC<WeekAccessPanelProps> = ({
  config,
  onUpdateConfig,
  onAddAuditLog,
  isCloudConnected = true,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<Grade | 0>(3);
  const [activeWeekInput, setActiveWeekInput] = useState<number>(config.currentActiveWeek || 1);
  const [lockMsgInput, setLockMsgInput] = useState<string>(
    config.lockMessage || 'Cô giáo chưa mở bài kiểm tra cho tuần này. Em hãy làm đúng bài tuần cô đã dặn nhé!'
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const currentMode = config.mode || 'all';

  // Get allowed weeks array for the currently viewed grade
  const getAllowedWeeksForGrade = (grade: Grade | 0): number[] => {
    if (grade === 0) {
      return config.customAllowedWeeks || Array.from({ length: 35 }, (_, i) => i + 1);
    }
    return (
      config.allowedWeeksByGrade?.[grade] ||
      config.customAllowedWeeks ||
      Array.from({ length: 35 }, (_, i) => i + 1)
    );
  };

  const allowedWeeks = getAllowedWeeksForGrade(selectedGrade);

  const handleModeChange = (newMode: WeekAccessConfig['mode']) => {
    const updated: WeekAccessConfig = {
      ...config,
      mode: newMode,
      currentActiveWeek: activeWeekInput,
      lockMessage: lockMsgInput.trim(),
    };
    onUpdateConfig(updated);
    onAddAuditLog?.('Cập nhật chế độ mở bài tập', `Chuyển sang chế độ: ${newMode}`);
    triggerToast(`Đã lưu chế độ: ${
      newMode === 'current_only'
        ? `Chỉ mở Tuần ${activeWeekInput}`
        : newMode === 'up_to_current'
        ? `Mở từ Tuần 1 đến Tuần ${activeWeekInput}`
        : newMode === 'custom'
        ? 'Tùy chọn mở/khóa từng tuần'
        : 'Mở tất cả 35 tuần'
    }`);
  };

  const handleActiveWeekChange = (w: number) => {
    const clamped = Math.max(1, Math.min(35, w));
    setActiveWeekInput(clamped);
    const updated: WeekAccessConfig = {
      ...config,
      currentActiveWeek: clamped,
    };
    onUpdateConfig(updated);
    triggerToast(`Đã đặt tuần học trọng tâm: Tuần ${clamped}`);
  };

  const handleToggleWeek = (weekNum: number) => {
    const currentList = getAllowedWeeksForGrade(selectedGrade);
    const exists = currentList.includes(weekNum);
    const newList = exists
      ? currentList.filter(w => w !== weekNum)
      : [...currentList, weekNum].sort((a, b) => a - b);

    let updatedAllowedByGrade = { ...(config.allowedWeeksByGrade || {}) };

    if (selectedGrade === 0) {
      // Apply to all grades
      updatedAllowedByGrade = {
        1: newList,
        2: newList,
        3: newList,
        4: newList,
        5: newList,
      };
    } else {
      updatedAllowedByGrade[selectedGrade] = newList;
    }

    const updated: WeekAccessConfig = {
      ...config,
      mode: 'custom',
      allowedWeeksByGrade: updatedAllowedByGrade,
      customAllowedWeeks: newList,
    };

    onUpdateConfig(updated);
    triggerToast(`Đã ${exists ? 'khóa' : 'mở'} bài tập Tuần ${weekNum}!`);
  };

  // Quick Presets
  const handlePresetAllOpen = () => {
    const allWeeks = Array.from({ length: 35 }, (_, i) => i + 1);
    const updated: WeekAccessConfig = {
      ...config,
      mode: 'all',
      customAllowedWeeks: allWeeks,
      allowedWeeksByGrade: {
        1: allWeeks,
        2: allWeeks,
        3: allWeeks,
        4: allWeeks,
        5: allWeeks,
      },
    };
    onUpdateConfig(updated);
    onAddAuditLog?.('Mở tất cả bài tập', 'Giáo viên mở tất cả 35 tuần cho học sinh.');
    triggerToast('Đã mở tất cả 35 tuần làm bài cho học sinh!');
  };

  const handlePresetLockAll = () => {
    const updated: WeekAccessConfig = {
      ...config,
      mode: 'custom',
      customAllowedWeeks: [],
      allowedWeeksByGrade: { 1: [], 2: [], 3: [], 4: [], 5: [] },
    };
    onUpdateConfig(updated);
    onAddAuditLog?.('Khóa tất cả bài tập', 'Giáo viên tạm khóa toàn bộ 35 tuần bài tập.');
    triggerToast('Đã tạm khóa tất cả 35 tuần làm bài!');
  };

  const handlePresetSemester1 = () => {
    const sem1Weeks = Array.from({ length: 18 }, (_, i) => i + 1);
    const updated: WeekAccessConfig = {
      ...config,
      mode: 'custom',
      customAllowedWeeks: sem1Weeks,
      allowedWeeksByGrade: {
        1: sem1Weeks,
        2: sem1Weeks,
        3: sem1Weeks,
        4: sem1Weeks,
        5: sem1Weeks,
      },
    };
    onUpdateConfig(updated);
    triggerToast('Đã mở các bài tập Học kì 1 (Tuần 1 đến Tuần 18)!');
  };

  const handlePresetSemester2 = () => {
    const sem2Weeks = Array.from({ length: 17 }, (_, i) => i + 19);
    const updated: WeekAccessConfig = {
      ...config,
      mode: 'custom',
      customAllowedWeeks: sem2Weeks,
      allowedWeeksByGrade: {
        1: sem2Weeks,
        2: sem2Weeks,
        3: sem2Weeks,
        4: sem2Weeks,
        5: sem2Weeks,
      },
    };
    onUpdateConfig(updated);
    triggerToast('Đã mở các bài tập Học kì 2 (Tuần 19 đến Tuần 35)!');
  };

  const handleSaveLockMessage = () => {
    const updated: WeekAccessConfig = {
      ...config,
      lockMessage: lockMsgInput.trim(),
    };
    onUpdateConfig(updated);
    triggerToast('Đã cập nhật lời nhắn khóa bài cho học sinh!');
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Banner with Real-Time Multi-Browser Sync Badge */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-3xl p-6 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 flex-wrap text-amber-100 text-xs font-bold uppercase tracking-wider mb-1">
            <div className="flex items-center gap-1.5 bg-black/20 px-2.5 py-1 rounded-full text-white">
              <span className={`w-2 h-2 rounded-full ${isCloudConnected ? 'bg-emerald-300 animate-pulse' : 'bg-amber-300'}`} />
              <Cloud className="w-3.5 h-3.5" />
              <span>Đồng bộ tức thì toàn bộ trình duyệt</span>
            </div>
            <span>•</span>
            <span className="flex items-center gap-1 text-yellow-200">
              <ShieldCheck className="w-4 h-4" />
              KIỂM SOÁT BÀI TẬP THEO TUẦN
            </span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">
            Cài Đặt Học Sinh Được Làm Bài Tuần Nào & Khóa Tuần Nào
          </h2>
          <p className="text-xs text-amber-50 mt-1 leading-relaxed">
            Quy định chính xác tuần học sinh được phép làm bài, khóa các tuần chưa học để <strong>tránh trường hợp học sinh nhấn nhầm tuần</strong> làm sai lệch tiến độ hoa.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/15 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 text-center">
            <span className="text-[11px] text-amber-100 block font-semibold">Tuần trọng tâm cô dặn:</span>
            <span className="text-2xl font-black font-mono text-yellow-200">Tuần {activeWeekInput}</span>
          </div>
        </div>
      </div>

      {/* Real-time synchronization notice card */}
      <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-3xl flex items-start gap-3 text-xs text-emerald-950">
        <div className="p-2 bg-emerald-100 text-emerald-700 rounded-2xl shrink-0 mt-0.5">
          <RefreshCw className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <div className="font-extrabold text-emerald-900 flex items-center gap-1.5">
            <span>🌐 Cơ chế khóa tuần đồng bộ thời gian thực:</span>
            <span className="text-[10px] bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
              Tất cả trình duyệt khóa giống nhau 100%
            </span>
          </div>
          <p className="text-[11px] text-emerald-800/90 leading-relaxed">
            Ngay khi cô giáo chuyển chế độ hoặc bấm khóa/mở bất kỳ tuần nào, cài đặt sẽ lập tức truyền qua Firebase Cloud và áp dụng tức thì trên <strong>tất cả các tab, trình duyệt và máy tính học sinh đang mở</strong>. Học sinh không thể lách qua bằng cách mở lại trang, và các bài tuần bị khóa sẽ hiển thị thông báo ấm áp yêu cầu quay lại làm đúng bài cô giao.
          </p>
        </div>
      </div>

      {/* Prerequisite Mastery Rule Card (>= 5 Points to Unlock Next Week) */}
      <div className="p-4 bg-amber-50/90 border border-amber-300 rounded-3xl flex items-start gap-3 text-xs text-amber-950">
        <div className="p-2 bg-amber-200/80 text-amber-800 rounded-2xl shrink-0 mt-0.5">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <div className="font-extrabold text-amber-950 flex items-center gap-2 flex-wrap">
            <span>🎯 Ràng buộc bắt buộc đạt điểm chuẩn tuần trước:</span>
            <span className="text-[10px] bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full font-black border border-amber-300">
              Điểm bài tuần trước phải ≥ 5.0đ mới mở tuần tiếp theo
            </span>
          </div>
          <p className="text-[11px] text-amber-900/90 leading-relaxed">
            Hệ thống tự động kích hoạt luật học tập lũy tiến: <strong>Học sinh bắt buộc phải làm bài đạt từ 5.0 điểm trở lên mới được phép làm tiếp tuần sau</strong>. Nếu học sinh làm dưới 5 điểm, bài tuần tiếp theo sẽ tạm khóa kèm lời nhắc, và học sinh được làm lại bài ngay lập tức. Nếu học sinh không làm lại bài cũ để đạt từ 5 điểm trở lên thì sẽ <strong>không thể làm tuần tiếp theo</strong>.
          </p>
        </div>
      </div>

      {/* 4 Mode Selection Radio Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Mode 1: current_only */}
        <button
          type="button"
          onClick={() => handleModeChange('current_only')}
          className={`p-4 rounded-3xl border text-left transition-all cursor-pointer relative ${
            currentMode === 'current_only'
              ? 'bg-emerald-50/80 border-emerald-400 shadow-sm ring-2 ring-emerald-300'
              : 'bg-white border-slate-200 hover:border-emerald-200 hover:bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              Chỉ mở 1 Tuần duy nhất
            </span>
            {currentMode === 'current_only' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Học sinh <strong>chỉ làm bài đúng Tuần {activeWeekInput}</strong>. Tất cả 34 tuần còn lại đều bị khóa, chống bấm nhầm 100%!
          </p>
        </button>

        {/* Mode 2: up_to_current */}
        <button
          type="button"
          onClick={() => handleModeChange('up_to_current')}
          className={`p-4 rounded-3xl border text-left transition-all cursor-pointer relative ${
            currentMode === 'up_to_current'
              ? 'bg-amber-50/80 border-amber-400 shadow-sm ring-2 ring-amber-300'
              : 'bg-white border-slate-200 hover:border-amber-200 hover:bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              Mở từ Tuần 1 đến Tuần {activeWeekInput}
            </span>
            {currentMode === 'up_to_current' && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Mở tích lũy các tuần đã học (Tuần 1 → {activeWeekInput}). Khóa tất cả các tuần tương lai từ Tuần {activeWeekInput + 1} trở đi.
          </p>
        </button>

        {/* Mode 3: custom */}
        <button
          type="button"
          onClick={() => handleModeChange('custom')}
          className={`p-4 rounded-3xl border text-left transition-all cursor-pointer relative ${
            currentMode === 'custom'
              ? 'bg-sky-50/80 border-sky-400 shadow-sm ring-2 ring-sky-300'
              : 'bg-white border-slate-200 hover:border-sky-200 hover:bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-sky-900 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
              Tùy chọn từng tuần
            </span>
            {currentMode === 'custom' && <CheckCircle2 className="w-4 h-4 text-sky-600" />}
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Tự do bấm bật/tắt Mở hoặc Khóa cho từng tuần cụ thể trong bảng lưới 35 tuần bên dưới.
          </p>
        </button>

        {/* Mode 4: all */}
        <button
          type="button"
          onClick={() => handleModeChange('all')}
          className={`p-4 rounded-3xl border text-left transition-all cursor-pointer relative ${
            currentMode === 'all'
              ? 'bg-purple-50/80 border-purple-400 shadow-sm ring-2 ring-purple-300'
              : 'bg-white border-slate-200 hover:border-purple-200 hover:bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
              Mở tự do cả 35 tuần
            </span>
            {currentMode === 'all' && <CheckCircle2 className="w-4 h-4 text-purple-600" />}
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Không khóa tuần nào, học sinh có thể tự do xem và làm bài bất kì tuần nào trong năm học.
          </p>
        </button>
      </div>

      {/* Control Box: Target Week & Grade Filter */}
      <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Tuần đang dạy / Trọng tâm:</span>
            <select
              value={activeWeekInput}
              onChange={e => handleActiveWeekChange(parseInt(e.target.value, 10))}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-amber-700 cursor-pointer"
            >
              {Array.from({ length: 35 }, (_, i) => i + 1).map(w => (
                <option key={w} value={w}>
                  Tuần {w}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Ngày mở tuần {activeWeekInput}:</span>
            <input
              type="date"
              value={config.currentActiveWeekStartDate || '2026-11-01'}
              onChange={e => {
                const newDate = e.target.value;
                const updated: WeekAccessConfig = {
                  ...config,
                  currentActiveWeekStartDate: newDate,
                };
                onUpdateConfig(updated);
                triggerToast(`Đã lưu ngày mở Tuần ${activeWeekInput}: ${newDate}`);
              }}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
            />
          </div>

          {(() => {
            const startStr = config.currentActiveWeekStartDate || '2026-11-01';
            const diff = Math.max(
              0,
              Math.floor((Date.now() - new Date(startStr).getTime()) / (1000 * 60 * 60 * 24))
            );
            return (
              <div
                className={`text-[11px] font-bold px-3 py-1 rounded-xl flex items-center gap-1.5 border ${
                  diff >= 3
                    ? 'bg-amber-50 text-amber-900 border-amber-300'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
                title={`Kể từ ngày mở tuần, nếu đã qua từ 3 ngày trở lên mà học sinh chưa vào làm bài, hệ thống sẽ hiện thông báo nhẹ nhàng ở góc màn hình.`}
              >
                <Bell className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Đã qua {diff} ngày</span>
                <span>•</span>
                <span className={diff >= 3 ? 'text-emerald-700 font-extrabold' : 'text-slate-500'}>
                  {diff >= 3 ? 'Đang kích hoạt thông báo nhắc nhở nhẹ nhàng (≥ 3 ngày)' : 'Chưa đến hạn 3 ngày'}
                </span>
              </div>
            );
          })()}

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Khối lớp cài đặt:</span>
            <div className="flex gap-1 p-0.5 bg-slate-100 rounded-xl text-xs font-bold">
              {([0, 1, 2, 3, 4, 5] as const).map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGrade(g)}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    selectedGrade === g
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {g === 0 ? 'Tất cả' : `K${g}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePresetAllOpen}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
          >
            <Unlock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Mở tất cả tuần</span>
          </button>

          <button
            type="button"
            onClick={handlePresetSemester1}
            className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>Mở HK1 (T1-18)</span>
          </button>

          <button
            type="button"
            onClick={handlePresetSemester2}
            className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>Mở HK2 (T19-35)</span>
          </button>

          <button
            type="button"
            onClick={handlePresetLockAll}
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-rose-600" />
            <span>Khóa hết</span>
          </button>
        </div>
      </div>

      {/* Interactive 35-Week Status Grid */}
      <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <strong className="text-slate-800 text-sm">
              Trạng thái 35 tuần làm bài {selectedGrade === 0 ? '(Tất cả các khối)' : `(Khối ${selectedGrade})`}:
            </strong>
            <span className="text-slate-400 ml-2">
              (Bấm vào ô tuần để bật/tắt Mở hoặc Khóa)
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-700 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Đang mở ({
                Array.from({ length: 35 }, (_, i) => i + 1).filter(w => {
                  if (currentMode === 'all') return true;
                  if (currentMode === 'current_only') return w === activeWeekInput;
                  if (currentMode === 'up_to_current') return w <= activeWeekInput;
                  return allowedWeeks.includes(w);
                }).length
              })
            </span>
            <span className="flex items-center gap-1 text-rose-700 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span> Đã khóa ({
                Array.from({ length: 35 }, (_, i) => i + 1).filter(w => {
                  if (currentMode === 'all') return false;
                  if (currentMode === 'current_only') return w !== activeWeekInput;
                  if (currentMode === 'up_to_current') return w > activeWeekInput;
                  return !allowedWeeks.includes(w);
                }).length
              })
            </span>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-12 gap-2 pt-1">
          {Array.from({ length: 35 }, (_, i) => i + 1).map(w => {
            const isTarget = w === activeWeekInput;
            let isOpen = false;

            if (currentMode === 'all') {
              isOpen = true;
            } else if (currentMode === 'current_only') {
              isOpen = w === activeWeekInput;
            } else if (currentMode === 'up_to_current') {
              isOpen = w <= activeWeekInput;
            } else if (currentMode === 'custom') {
              isOpen = allowedWeeks.includes(w);
            }

            return (
              <button
                key={w}
                type="button"
                onClick={() => handleToggleWeek(w)}
                className={`p-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  isTarget
                    ? isOpen
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-md ring-2 ring-emerald-300'
                      : 'bg-amber-500 text-white border-amber-600 shadow-md ring-2 ring-amber-300'
                    : isOpen
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100/80'
                    : 'bg-slate-100/80 text-slate-400 border-slate-200 hover:bg-slate-200/80'
                }`}
                title={`Tuần ${w}: ${isOpen ? 'Đang mở cho học sinh làm' : 'Đang khóa, học sinh không bấm được'}`}
              >
                <div className="flex items-center gap-0.5 font-mono font-black text-xs">
                  <span>T{w}</span>
                  {isTarget && <span className="text-[10px]">⭐</span>}
                </div>
                <div>
                  {isOpen ? (
                    <span className="text-[10px] font-bold inline-flex items-center gap-0.5">
                      <Unlock className="w-2.5 h-2.5" /> Mở
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold inline-flex items-center gap-0.5 text-slate-500">
                      <Lock className="w-2.5 h-2.5" /> Khóa
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Student Lock Notice Customization */}
      <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200 space-y-2">
        <label className="text-xs font-bold text-slate-700 block">
          Lời nhắn gửi học sinh khi nhấn vào bài tuần đang khóa:
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={lockMsgInput}
            onChange={e => setLockMsgInput(e.target.value)}
            placeholder="Lời nhắn hiển thị cho học sinh..."
            className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            onClick={handleSaveLockMessage}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer"
          >
            Lưu lời nhắn
          </button>
        </div>
        <span className="text-[11px] text-slate-400 block">
          Khi học sinh lỡ tay nhấn vào tuần đã khóa, hệ thống sẽ hiện lời nhắn ấm áp này và không cho nộp bài, giúp học sinh quay về đúng bài tập tuần cô giao.
        </span>
      </div>
    </div>
  );
};
