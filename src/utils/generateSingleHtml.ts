// Generator for the 100% self-contained offline HTML file
export function buildStandaloneOfflineHtml(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>VƯỜN HOA HỌC TẬP – CÔ OANH TIN HỌC (Trường TH Chi Lăng)</title>
<style>
  :root {
    --primary: #059669;
    --primary-hover: #047857;
    --primary-light: #ecfdf5;
    --secondary: #f59e0b;
    --bg-page: #fefce8;
    --card-bg: #ffffff;
    --text-main: #1e293b;
    --text-muted: #64748b;
    --border: #e2e8f0;
    --radius: 16px;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
  body { background-color: var(--bg-page); color: var(--text-main); min-height: 100vh; display: flex; flex-direction: column; }
  header { background: #ffffff; border-bottom: 1px solid var(--border); padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; position: sticky; top: 0; z-index: 40; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 18px; color: var(--primary); text-decoration: none; }
  .brand-sub { font-size: 11px; color: var(--text-muted); font-weight: normal; }
  .nav-actions { display: flex; align-items: center; gap: 10px; }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 16px; border-radius: 12px; font-size: 13px; font-weight: 700; cursor: pointer; border: 1px solid transparent; transition: all 0.15s ease; text-decoration: none; }
  .btn-primary { background: var(--primary); color: #fff; }
  .btn-primary:hover { background: var(--primary-hover); }
  .btn-outline { background: #fff; border-color: var(--border); color: var(--text-main); }
  .btn-outline:hover { background: #f8fafc; }
  .btn-amber { background: #fef3c7; color: #92400e; border-color: #fde68a; }
  .btn-amber:hover { background: #fde68a; }
  .container { max-width: 1200px; margin: 0 auto; padding: 24px 16px; flex: 1; width: 100%; }
  .card { background: var(--card-bg); border-radius: var(--radius); border: 1px solid var(--border); padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
  .grid-2 { display: grid; grid-cols: 1; gap: 16px; }
  @media(min-width: 768px) { .grid-2 { grid-template-columns: repeat(2, 1fr); } }
  .grid-garden { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
  .pot-card { background: #fff; border: 1px solid #d1fae5; border-radius: 20px; padding: 16px; text-align: center; transition: all 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
  .pot-card:hover { transform: translateY(-3px); box-shadow: 0 6px 12px rgba(0,0,0,0.06); border-color: var(--primary); }
  .tabs { display: flex; gap: 8px; border-bottom: 1px solid var(--border); padding-bottom: 8px; margin-bottom: 16px; overflow-x: auto; }
  .tab-btn { padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 700; background: none; border: none; cursor: pointer; color: var(--text-muted); white-space: nowrap; }
  .tab-btn.active { background: var(--primary-light); color: var(--primary); }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border); }
  th { background: #f8fafc; font-weight: 700; color: var(--text-muted); }
  tr:hover td { background: #f8fafc; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; }
  .badge-pass { background: #dcfce7; color: #166534; }
  .badge-fail { background: #fee2e2; color: #991b1b; }
  .badge-info { background: #e0f2fe; color: #075985; }
  input, select, textarea { width: 100%; padding: 8px 12px; border: 1px solid var(--border); border-radius: 10px; font-size: 13px; margin-top: 4px; background: #fff; }
  .form-group { margin-bottom: 12px; }
  label { font-size: 12px; font-weight: 600; color: var(--text-main); }
  footer { background: #fff; border-top: 1px solid var(--border); padding: 16px; text-align: center; font-size: 12px; color: var(--text-muted); margin-top: auto; }
  .hidden { display: none !important; }
</style>
</head>
<body>

<header>
  <div class="brand">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#059669"><path d="M12 7.5a4.5 4.5 0 1 1 4.5 4.5M12 7.5A4.5 4.5 0 1 0 7.5 12M12 7.5V9m4.5 3a4.5 4.5 0 1 1-4.5 4.5M16.5 12H15m-4.5 4.5a4.5 4.5 0 1 1-4.5-4.5M12 16.5V15m-4.5-3a4.5 4.5 0 1 1 4.5-4.5M7.5 12H9"/></svg>
    <div>
      <div>VƯỜN HOA HỌC TẬP</div>
      <div class="brand-sub">Cô Oanh Tin học • Trường Tiểu học Chi Lăng</div>
    </div>
  </div>
  <div class="nav-actions">
    <span id="userStatus" style="font-size:12px; font-weight:600; color:#059669;"></span>
    <button id="btnSwitchRole" class="btn btn-outline" onclick="toggleRoleModal()">Dành cho giáo viên</button>
    <button id="btnLogout" class="btn btn-amber hidden" onclick="handleLogout()">Đăng xuất</button>
  </div>
</header>

<main class="container">
  <!-- STUDENT LOGIN VIEW -->
  <section id="loginView" class="card" style="max-width: 440px; margin: 40px auto; text-align: center;">
    <div style="font-size: 36px; margin-bottom: 8px;">🌸</div>
    <h2 style="font-size: 20px; font-weight: 800; color: #059669; margin-bottom: 4px;">Đăng Nhập Học Sinh</h2>
    <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 20px;">Nhập đúng họ tên đã được cô giáo lập danh sách để vào vườn hoa.</p>
    
    <div class="form-group" style="text-align: left;">
      <label>Chọn lớp học của em:</label>
      <select id="loginClassSelect" onchange="renderStudentNameOptions()"></select>
    </div>

    <div class="form-group" style="text-align: left;">
      <label>Họ và tên học sinh:</label>
      <input type="text" id="loginNameInput" placeholder="Ví dụ: Nguyễn Văn An" list="studentsDatalist">
      <datalist id="studentsDatalist"></datalist>
    </div>

    <div class="form-group" style="text-align: left;">
      <label>Mật khẩu (mặc định 123):</label>
      <input type="password" id="loginPasswordInput" value="123">
    </div>

    <div id="loginError" style="color: #dc2626; font-size: 12px; margin-bottom: 12px; display: none;"></div>

    <button class="btn btn-primary" style="width: 100%; padding: 10px;" onclick="handleStudentLogin()">Vào Chậu Hoa Của Em</button>
    
    <div style="margin-top: 16px; font-size: 11px; color: var(--text-muted); line-height: 1.5;">
      💡 Dữ liệu lưu trong máy tính offline. Nếu không nhớ tên, vui lòng hỏi Cô Oanh.
    </div>
  </section>

  <!-- STUDENT DASHBOARD -->
  <section id="studentView" class="hidden">
    <div style="background: linear-gradient(135deg, #059669, #10b981); color: #fff; border-radius: 20px; padding: 20px; margin-bottom: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;">
      <div>
        <div style="font-size: 12px; opacity: 0.9;">Xin chào bạn nhỏ chăm chỉ,</div>
        <h1 id="studentWelcomeName" style="font-size: 24px; font-weight: 800;">Nguyễn Văn An</h1>
        <div id="studentClassBadge" style="font-size: 13px; opacity: 0.9;">Lớp 3A1 • Khối 3</div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button class="btn" style="background:#fff; color:#059669;" onclick="showStudentTab('pot')">Chậu hoa của em</button>
        <button class="btn" style="background:rgba(255,255,255,0.2); color:#fff;" onclick="showStudentTab('quiz')">Làm bài tập tuần</button>
        <button class="btn" style="background:rgba(255,255,255,0.2); color:#fff;" onclick="showStudentTab('classGarden')">Vườn hoa cả lớp</button>
      </div>
    </div>

    <!-- Student Sub-view: My Pot -->
    <div id="subviewPot" class="card" style="text-align: center; max-width: 600px; margin: 0 auto;">
      <h3 style="font-size: 16px; font-weight: 700; color: #059669; margin-bottom: 12px;">Chậu Hoa Tri Thức Của Em</h3>
      <div id="flowerCanvasContainer" style="display: flex; justify-content: center; margin: 12px 0;"></div>
      <div id="flowerStageTitle" style="font-size: 14px; font-weight: 700; color: #92400e; margin-bottom: 4px;"></div>
      <div id="flowerStageDesc" style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;"></div>
      <button class="btn btn-outline" onclick="waterFlowerAnimation()">💧 Tưới nước cho cây</button>
    </div>

    <!-- Student Sub-view: Quiz -->
    <div id="subviewQuiz" class="hidden">
      <div class="card" style="margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 8px; margin-bottom: 12px;">
          <span id="quizWeekBadge" class="badge badge-info">Tuần 1</span>
          <span style="font-size: 12px; color: var(--text-muted);">Ngưỡng đạt: <strong>7/10 điểm</strong></span>
        </div>
        <h2 id="quizLessonTitle" style="font-size: 18px; font-weight: 800; color: var(--text-main); margin-bottom: 6px;"></h2>
        <p id="quizLessonDesc" style="font-size: 12px; color: var(--text-muted);"></p>
      </div>

      <div id="quizResultBanner" class="card hidden" style="margin-bottom: 16px; background: #ecfdf5; border-color: #a7f3d0;"></div>

      <div id="questionsContainer" style="display: flex; flex-direction: column; gap: 16px;"></div>

      <div id="quizActionBar" style="margin-top: 20px; text-align: right;">
        <button id="btnSubmitQuiz" class="btn btn-primary" onclick="submitStudentQuiz()">Nộp Bài Làm</button>
      </div>
    </div>

    <!-- Student Sub-view: Class Garden -->
    <div id="subviewClassGarden" class="hidden">
      <div class="card" style="margin-bottom: 16px; background: #ecfdf5; border-color: #a7f3d0;">
        <h3 id="classGardenTitle" style="font-size: 16px; font-weight: 800; color: #065f46;">Vườn Hoa Lớp</h3>
        <p style="font-size: 12px; color: #047857;">Mỗi chậu hoa đại diện cho một bạn trong lớp. Cùng cố gắng để hoa luôn tươi thắm nhé!</p>
      </div>
      <div id="classGardenGrid" class="grid-garden"></div>
    </div>
  </section>

  <!-- TEACHER VIEW -->
  <section id="teacherView" class="hidden">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <div>
        <h1 style="font-size: 22px; font-weight: 800; color: #059669;">Bảng Quản Lý Giáo Viên – Cô Oanh Tin Học</h1>
        <div style="font-size: 12px; color: var(--text-muted);">Trường Tiểu học Chi Lăng • Năm học 2025-2026</div>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-outline" onclick="exportDataJson()">💾 Sao lưu JSON</button>
        <button class="btn btn-outline" onclick="triggerRestoreJson()">📥 Khôi phục JSON</button>
        <input type="file" id="restoreFileInput" style="display:none" onchange="handleRestoreFile(event)" accept=".json">
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn active" onclick="switchTeacherTab('tabStudents')">1. Quản lý Lớp & Học sinh</button>
      <button class="tab-btn" onclick="switchTeacherTab('tabLessons')">2. Kế hoạch 35 tuần</button>
      <button class="tab-btn" onclick="switchTeacherTab('tabQuestions')">3. Ngân hàng câu hỏi</button>
      <button class="tab-btn" onclick="switchTeacherTab('tabResults')">4. Theo dõi kết quả</button>
      <button class="tab-btn" onclick="switchTeacherTab('tabPeriodic')">5. Tổng hợp Đánh giá Định kì</button>
    </div>

    <!-- Teacher Tab 1: Students & Classes -->
    <div id="teacherTabStudents" class="card">
      <div style="display:flex; justify-content:space-between; margin-bottom:12px; gap:8px; flex-wrap:wrap;">
        <div style="display:flex; gap:8px;">
          <input type="text" id="teacherSearchStudent" placeholder="Tìm tên học sinh..." style="width:200px; margin-top:0;" oninput="renderTeacherStudentsTable()">
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-primary" onclick="promptAddStudent()">+ Thêm học sinh</button>
        </div>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr><th>STT</th><th>Họ và tên</th><th>Lớp</th><th>Khối</th><th>Số tuần đã làm</th><th>Trạng thái hoa</th><th>Thao tác</th></tr>
          </thead>
          <tbody id="teacherStudentsTbody"></tbody>
        </table>
      </div>
    </div>

    <!-- Teacher Tab 2: 35 Weeks Lessons -->
    <div id="teacherTabLessons" class="card hidden">
      <div style="display:flex; justify-content:space-between; margin-bottom:12px; align-items:center;">
        <h3 style="font-size:14px; font-weight:700;">Chương trình 35 tuần môn Tin học & Công nghệ</h3>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr><th>Tuần</th><th>Môn</th><th>Tên bài học</th><th>Trạng thái dạy</th><th>Ngưỡng đạt</th><th>Thao tác</th></tr>
          </thead>
          <tbody id="teacherLessonsTbody"></tbody>
        </table>
      </div>
    </div>

    <!-- Teacher Tab 3: Questions -->
    <div id="teacherTabQuestions" class="card hidden">
      <div style="margin-bottom:12px; display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
        <label style="margin:0;">Xem tuần:</label>
        <select id="teacherQuestionWeekSelect" style="width:auto; margin:0;" onchange="renderTeacherQuestions()"></select>
        <button class="btn btn-outline" onclick="downloadQuestionTemplate()">📥 Tải mẫu CSV Excel</button>
        <button class="btn btn-outline" style="background:#fef3c7; color:#92400e; border-color:#fde68a;" onclick="promptBatchUploadQuestions()">⚡ Upload 1 lần các bài tập</button>
        <button class="btn btn-primary" style="margin-left:auto;" onclick="promptAddQuestion()">+ Thêm câu hỏi</button>
      </div>
      <div id="teacherQuestionsList" style="display:flex; flex-direction:column; gap:12px;"></div>
    </div>

    <!-- Teacher Tab 4: Results Tracking -->
    <div id="teacherTabResults" class="card hidden">
      <div style="display:flex; justify-content:space-between; margin-bottom:12px; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:8px;">
          <select id="resultFilterWeek" style="width:auto; margin:0;" onchange="renderTeacherResultsTable()"><option value="0">Tất cả tuần</option></select>
        </div>
        <button class="btn btn-primary" onclick="exportResultsToCsv()">Xuất kết quả CSV</button>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr><th>STT</th><th>Họ tên</th><th>Lớp</th><th>Tuần</th><th>Môn</th><th>Tên bài</th><th>Điểm</th><th>Kết quả</th><th>Ngày nộp</th><th>Hoa</th><th>Thao tác</th></tr>
          </thead>
          <tbody id="teacherResultsTbody"></tbody>
        </table>
      </div>
    </div>

    <!-- Teacher Tab 5: Periodic Evaluation -->
    <div id="teacherTabPeriodic" class="card hidden">
      <div style="display:flex; justify-content:space-between; margin-bottom:12px; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <label style="margin:0;">Năm học:</label>
          <select id="periodicYearSelect" style="width:auto; margin:0;" onchange="renderPeriodicTable()"></select>
          <button class="btn btn-outline" style="padding:4px 8px; font-size:11px;" onclick="promptAddAcademicYear()">+ Thêm năm học</button>

          <label style="margin:0; margin-left:8px;">Kỳ đánh giá:</label>
          <select id="periodicSelect" style="width:auto; margin:0;" onchange="renderPeriodicTable()">
            <option value="giua_hk1">Giữa Học kì I (Tuần 1-9)</option>
            <option value="cuoi_hk1">Cuối Học kì I (Tuần 1-18)</option>
            <option value="giua_hk2">Giữa Học kì II (Tuần 19-27)</option>
            <option value="cuoi_hk2">Cuối Học kì II (Tuần 28-35)</option>
          </select>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-primary" style="background:#7c3aed; font-size:11px; padding:6px 12px;" onclick="autoGeneratePeriodicComments()">✨ Tự động nhận xét cả lớp</button>
        </div>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr><th>STT</th><th>Họ và tên</th><th>Lớp</th><th>Đã làm</th><th>Điểm TB</th><th>Mức đánh giá (T/H/C)</th><th>Nhận xét của giáo viên</th><th>Thao tác</th></tr>
          </thead>
          <tbody id="teacherPeriodicTbody"></tbody>
        </table>
      </div>
    </div>
  </section>
</main>

<footer>
  Cô Oanh Tin học – Trường Tiểu học Chi Lăng • Ứng dụng Vườn Hoa Học Tập chạy offline 100% không cần Internet
</footer>

<script>
// ==================== APP DATA & STORAGE ====================
const STORAGE_KEY = 'vuon_hoa_chi_lang_data_v1';
let appState = null;
let currentStudent = null;
let isTeacherLoggedIn = false;
let studentAnswers = {};

function initDefaultData() {
  const classes = [
    { id: 'c1a1', name: '1A1', grade: 1 },
    { id: 'c2a1', name: '2A1', grade: 2 },
    { id: 'c3a1', name: '3A1', grade: 3 },
    { id: 'c3a2', name: '3A2', grade: 3 },
    { id: 'c4a1', name: '4A1', grade: 4 },
    { id: 'c5a1', name: '5A1', grade: 5 }
  ];

  const students = [
    { id: 'st301', name: 'Nguyễn Văn An', classId: 'c3a1', grade: 3, password: '123' },
    { id: 'st302', name: 'Trần Thị Mai', classId: 'c3a1', grade: 3, password: '123' },
    { id: 'st303', name: 'Lê Hoàng Nam', classId: 'c3a1', grade: 3, password: '123' },
    { id: 'st304', name: 'Phạm Thu Hà', classId: 'c3a2', grade: 3, password: '123' },
    { id: 'st401', name: 'Hoàng Minh Khôi', classId: 'c4a1', grade: 4, password: '123' }
  ];

  const titles = [
    'Làm quen với máy tính và các bộ phận cơ bản',
    'Chuột máy tính và các thao tác nhấp chuột',
    'Bàn phím máy tính và hàng phím cơ sở',
    'Em tập vẽ hình đơn giản với Paint',
    'Tô màu và tẩy xóa trong bài vẽ',
    'Thư mục và cách sắp xếp tệp tin',
    'Gõ phím bằng 10 ngón và tư thế chuẩn',
    'Trình duyệt web và quy tắc an toàn',
    'Ôn tập và Đánh giá giữa Học kì I'
  ];

  const lessons = [];
  for (let w = 1; w <= 35; w++) {
    const t = titles[w-1] || ('Bài học Tin học Tuần ' + w);
    lessons.push({
      id: 'lesson_w' + w,
      week: w,
      grade: 3,
      subject: 'Tin học',
      title: t,
      description: 'Nội dung kiến thức và bài tập thực hành tuần ' + w,
      isTaught: w <= 3,
      quizConfig: { passingScore: 7, timeLimitMinutes: 15 },
      questions: [
        {
          id: 'q_' + w + '_1',
          prompt: 'Máy tính để bàn gồm những bộ phận cơ bản nào sau đây?',
          options: ['Thân máy, màn hình, bàn phím, chuột', 'Màn hình, máy in, loa', 'Bàn phím, thước kẻ, compa', 'Thân máy, bút viết, sách'],
          correctIndex: 0,
          explanation: 'Máy tính để bàn gồm thân máy, màn hình, bàn phím và chuột.'
        },
        {
          id: 'q_' + w + '_2',
          prompt: 'Bộ phận nào được ví như "bộ não" xử lý mọi hoạt động của máy tính?',
          options: ['Màn hình', 'Thân máy (CPU)', 'Bàn phím', 'Chuột'],
          correctIndex: 1,
          explanation: 'Thân máy chứa bộ vi xử lý CPU.'
        }
      ]
    });
  }

  const submissions = [
    {
      id: 'sub_init_1',
      studentId: 'st301',
      studentName: 'Nguyễn Văn An',
      classId: 'c3a1',
      className: '3A1',
      week: 1,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: titles[0],
      score: 10,
      isPassed: true,
      flowerStageResult: 3,
      submittedAt: '2025-09-08 09:30',
      teacherNote: 'Em nhận biết các bộ phận máy tính rất nhanh và chuẩn xác.'
    }
  ];

  return {
    teacherPass: 'cooanh2026',
    academicYear: '2025-2026',
    academicYears: ['2024-2025', '2025-2026', '2026-2027', '2027-2028'],
    classes,
    students,
    lessons,
    submissions,
    periodicEvaluations: []
  };
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      appState = initDefaultData();
      saveData();
    } else {
      appState = JSON.parse(raw);
      if (!appState.academicYears) {
        appState.academicYears = ['2024-2025', '2025-2026', '2026-2027', '2027-2028'];
        appState.academicYear = '2025-2026';
      }
    }
  } catch (e) {
    appState = initDefaultData();
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.error(e);
  }
}

// ==================== 15 FLOWER STAGES & SVG GENERATOR ====================
const STAGE_INFOS = {
  1: { title: 'Giai đoạn 1: Hạt giống trong đất', desc: 'Hạt giống sẵn sàng chờ đón giọt nước tri thức.', wilted: 'Tuần này chưa đạt điểm chuẩn nên hạt giống chưa mọc mầm được. Tuần tới cùng làm đúng để nhú mầm nhé!' },
  2: { title: 'Giai đoạn 2: Mầm non nhú lên', desc: 'Hạt nảy mầm khỏe mạnh! Chồi non nhú lên khỏi đất.', wilted: 'Mầm non hơi héo vì thiếu nước tuần này. Tuần tới làm đúng để mầm xanh lại nhé!' },
  3: { title: 'Giai đoạn 3: Hai lá mầm non', desc: 'Hai lá mầm xanh biếc xòe rộng đón nắng ấm.', wilted: 'Hai lá mầm đang hơi rũ xuống. Cùng làm bài tốt tuần tới để cây cứng cáp nhé!' },
  4: { title: 'Giai đoạn 4: Cây con 4 lá', desc: 'Cây con phát triển thêm 2 lá non mới, vươn cao hơn.', wilted: 'Lá cây con hơi úa vàng. Em hãy ôn bài thật kĩ tuần sau để tiếp thêm năng lượng nhé!' },
  5: { title: 'Giai đoạn 5: Cây non xanh tốt', desc: 'Thân cây cứng cáp, thêm cành lá non sum suê.', wilted: 'Cây non đang cần giọt nước tri thức để vươn cao hơn.' },
  6: { title: 'Giai đoạn 6: Tán lá sum suê', desc: 'Cây phát triển 6 tán lá lớn khỏe mạnh, bám sâu vào đất.', wilted: 'Tán lá hơi nghiêng thiếu sức. Tuần tới chăm chỉ làm bài sẽ xanh tươi ngay!' },
  7: { title: 'Giai đoạn 7: Nhú chồi búp hoa', desc: 'Trên ngọn cây đã xuất hiện một chồi búp hoa non nhỏ xíu!', wilted: 'Chồi búp hoa tạm ngừng lớn do bài chưa đạt. Cố gắng ở tuần sau em nhé!' },
  8: { title: 'Giai đoạn 8: Búp hoa đón nắng', desc: 'Búp hoa xanh lớn dần, có đài hoa nâng đỡ.', wilted: 'Búp hoa hơi cúi đầu khát nước. Cùng học tập chăm chỉ để búp hoa căng tròn trở lại!' },
  9: { title: 'Giai đoạn 9: Nụ hoa căng tròn', desc: 'Nụ hoa tròn xoe hé lộ sắc màu tươi thắm chuẩn bị bung cánh.', wilted: 'Nụ hoa đang chờ nguồn năng lượng bài tập đạt điểm chuẩn để sẵn sàng bung nở!' },
  10: { title: 'Giai đoạn 10: Cánh hoa hé mở', desc: 'Những cánh hoa đầu tiên hé mở duyên dáng.', wilted: 'Cánh hoa hé mở đang hơi mệt mỏi. Tuần tới em làm đúng để hoa bung cánh tự tin nhé!' },
  11: { title: 'Giai đoạn 11: Hoa nở đón bình minh', desc: 'Hoa nở bán phần rực rỡ trong ánh bình minh.', wilted: 'Cánh hoa hơi rũ một chút do bài tuần này chưa đạt.' },
  12: { title: 'Giai đoạn 12: Hoa nở rộ ngát hương', desc: 'Bông hoa nở rộ trọn vẹn rạng rỡ đón mừng thành tích!', wilted: 'Bông hoa đang cần em tiếp tục chăm sóc đều đặn để giữ vững vẻ đẹp rạng ngời.' },
  13: { title: 'Giai đoạn 13: Hoa khoe sắc - Bướm ghé thăm', desc: 'Bông hoa đại đóa rực rỡ thu hút chú bướm xinh ghé thăm!', wilted: 'Cánh hoa đại đóa hơi trầm lắng. Em hãy tiếp tục nỗ lực nhé!' },
  14: { title: 'Giai đoạn 14: Vườn hoa rộn ràng ong bướm', desc: 'Hoa nở rực rỡ kì diệu cùng ong bướm cùng nhau nhảy múa.', wilted: 'Cây hoa cần thêm dinh dưỡng ở những tuần cuối.' },
  15: { title: 'Giai đoạn 15: Hoa nở kì diệu - Quả ngọt tri thức', desc: 'Đỉnh cao năm học! Hoa huy hoàng kèm chùm quả ngọt tri thức trĩu cành!', wilted: 'Cây hoa thành tích gần đạt tuyệt đối, cần thêm một chút cố gắng để giữ vững hào quang!' }
};

function calculateStudentFlowerProgress(subs, isHK2) {
  if (!subs || subs.length === 0) {
    return { stage: 1, isWilted: false };
  }
  let targetSubs = subs;
  if (isHK2) {
    targetSubs = subs.filter(s => s.week >= 19);
  }
  if (!targetSubs || targetSubs.length === 0) {
    return { stage: 1, isWilted: false };
  }
  const latestByWeek = new Map();
  for (const s of targetSubs) {
    const existing = latestByWeek.get(s.week);
    if (!existing || (s.submittedAt && s.submittedAt >= (existing.submittedAt || ''))) {
      latestByWeek.set(s.week, s);
    }
  }
  const sorted = Array.from(latestByWeek.values()).sort((a, b) => a.week - b.week);
  let stage = 1;
  let isWilted = false;
  for (const sub of sorted) {
    if (sub.isPassed && !sub.isExcused) {
      isWilted = false;
      if (stage < 15) stage++;
    } else if (!sub.isExcused) {
      isWilted = true;
    }
  }
  return { stage, isWilted };
}

function getFlowerSvg(stage, isWilted, studentName, className, size = 180) {
  const stemStroke = isWilted ? '#854D0E' : '#15803D';
  const leafFill = isWilted ? '#CA8A04' : '#4ADE80';
  const leafStroke = isWilted ? '#78350F' : '#166534';
  const petalColor = isWilted ? '#D97706' : (stage >= 15 ? '#F59E0B' : stage >= 13 ? '#EC4899' : stage >= 10 ? '#F43F5E' : '#FBBF24');

  let plantContent = '';
  if (stage === 1) {
    plantContent = \`<ellipse cx="100" cy="150" rx="10" ry="7" fill="\${isWilted ? '#92400E' : '#B45309'}" stroke="#78350F" stroke-width="1.5"/>
    <path d="M94,148 C96,143 104,143 106,148" stroke="#FDE68A" stroke-width="1.5" fill="none"/>
    <circle cx="98" cy="150" r="1" fill="#451A03"/><circle cx="102" cy="150" r="1" fill="#451A03"/>
    \${isWilted ? '<path d="M99,153 Q100,151 101,153" stroke="#451A03" stroke-width="1" fill="none"/>' : '<path d="M99,151 Q100,153 101,151" stroke="#451A03" stroke-width="1" fill="none"/>'}\`;
  } else if (stage === 2) {
    plantContent = \`<path d="\${isWilted ? 'M100,150 Q96,132 94,124' : 'M100,150 Q99,130 100,122'}" stroke="\${stemStroke}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="\${isWilted ? 'M94,124 Q86,122 83,129 Q89,132 94,124' : 'M100,124 Q90,118 86,122 Q91,128 100,124'}" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <circle cx="\${isWilted ? '94' : '100'}" cy="\${isWilted ? '122' : '120'}" r="3" fill="\${isWilted ? '#EAB308' : '#86EFAC'}"/>\`;
  } else if (stage === 3) {
    plantContent = \`<path d="\${isWilted ? 'M100,150 Q97,125 95,115' : 'M100,150 Q100,125 100,112'}" stroke="\${stemStroke}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    <path d="\${isWilted ? 'M95,116 Q84,118 80,126 Q87,129 95,116' : 'M100,116 Q85,106 80,112 Q86,122 100,116'}" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="\${isWilted ? 'M95,114 Q105,116 108,124 Q101,127 95,114' : 'M100,114 Q115,104 120,110 Q114,120 100,114'}" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <circle cx="\${isWilted ? '95' : '100'}" cy="\${isWilted ? '112' : '110'}" r="3.5" fill="\${isWilted ? '#EAB308' : '#86EFAC'}"/>\`;
  } else if (stage === 4 || stage === 5) {
    plantContent = \`<path d="\${isWilted ? 'M100,150 Q96,120 92,98' : 'M100,150 Q100,115 100,95'}" stroke="\${stemStroke}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="\${isWilted ? 'M97,130 Q80,134 75,142 Q85,145 97,130' : 'M100,130 Q82,122 76,128 Q86,138 100,130'}" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="\${isWilted ? 'M97,126 Q112,130 117,138 Q108,141 97,126' : 'M100,126 Q118,118 124,124 Q114,134 100,126'}" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="\${isWilted ? 'M94,110 Q82,112 78,120 Q87,122 94,110' : 'M100,110 Q86,98 80,104 Q88,114 100,110'}" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="\${isWilted ? 'M94,107 Q105,110 110,118 Q102,120 94,107' : 'M100,107 Q114,95 120,101 Q112,111 100,107'}" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <circle cx="\${isWilted ? '92' : '100'}" cy="\${isWilted ? '96' : '93'}" r="4" fill="\${isWilted ? '#EAB308' : '#86EFAC'}"/>\`;
  } else if (stage === 6) {
    plantContent = \`<path d="\${isWilted ? 'M100,150 Q95,115 90,88' : 'M100,150 Q100,110 100,85'}" stroke="\${stemStroke}" stroke-width="5.5" stroke-linecap="round" fill="none"/>
    <path d="M100,135 Q75,125 70,135 Q85,145 100,135" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="M100,130 Q125,120 130,130 Q115,140 100,130" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="M100,115 Q78,105 73,113 Q86,123 100,115" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="M100,110 Q122,100 127,108 Q114,118 100,110" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <circle cx="\${isWilted ? '90' : '100'}" cy="\${isWilted ? '86' : '83'}" r="5" fill="\${isWilted ? '#EAB308' : '#4ADE80'}"/>\`;
  } else if (stage >= 7 && stage <= 9) {
    plantContent = \`<path d="\${isWilted ? 'M100,150 Q95,115 88,85' : 'M100,150 Q100,110 100,80'}" stroke="\${stemStroke}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M100,130 Q75,120 70,130 Q85,145 100,130" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="M100,125 Q125,115 130,125 Q115,140 100,125" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <g transform="\${isWilted ? 'translate(88, 85) rotate(25)' : 'translate(100, 78)'}">
      <path d="M-8,5 Q-3,-4 0,-1 Q3,-4 8,5 Z" fill="\${isWilted ? '#A16207' : '#16A34A'}"/>
      <ellipse cx="0" cy="-10" rx="\${stage === 9 ? 12 : 9}" ry="\${stage === 9 ? 15 : 12}" fill="\${petalColor}" stroke="#B45309" stroke-width="1.5"/>
    </g>\`;
  } else if (stage >= 10 && stage <= 12) {
    const petals = stage === 10 ? [-30, 0, 30] : [0, 45, 90, 135, 180, 225, 270, 315];
    plantContent = \`<path d="\${isWilted ? 'M100,150 Q94,115 85,85' : 'M100,150 Q100,112 100,82'}" stroke="\${stemStroke}" stroke-width="6.5" stroke-linecap="round" fill="none"/>
    <path d="M100,130 Q75,120 70,130 Q85,145 100,130" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <path d="M100,125 Q125,115 130,125 Q115,140 100,125" fill="\${leafFill}" stroke="\${leafStroke}"/>
    <g transform="\${isWilted ? 'translate(85, 85) rotate(30)' : 'translate(100, 78)'}">
      \${petals.map(deg => \`<ellipse cx="0" cy="-22" rx="10" ry="16" fill="\${petalColor}" stroke="#B45309" transform="rotate(\${deg})"/>\`).join('')}
      <circle cx="0" cy="0" r="14" fill="#FDE047" stroke="#78350F" stroke-width="2"/>
      <circle cx="-4" cy="-3" r="1.5" fill="#000"/><circle cx="4" cy="-3" r="1.5" fill="#000"/>
      <path d="\${isWilted ? 'M-4,5 Q0,1 4,5' : 'M-5,4 Q0,10 5,4'}" stroke="#000" stroke-width="1.5" fill="none"/>
    </g>\`;
  } else {
    const petals = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
    plantContent = \`\${stage === 15 && !isWilted ? '<circle cx="100" cy="75" r="55" fill="#FEF08A" opacity="0.45"/>' : ''}
    <path d="\${isWilted ? 'M100,150 Q93,115 84,84' : 'M100,150 Q100,112 100,80'}" stroke="\${stemStroke}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M100,130 Q72,120 66,130 Q82,146 100,130" fill="\${leafFill}" stroke="\${leafStroke}" stroke-width="1.5"/>
    <path d="M100,125 Q128,115 134,125 Q118,142 100,125" fill="\${leafFill}" stroke="\${leafStroke}" stroke-width="1.5"/>
    <g transform="\${isWilted ? 'translate(84, 84) rotate(30)' : 'translate(100, 76)'}">
      \${petals.map(deg => \`<ellipse cx="0" cy="-24" rx="11" ry="17" fill="\${petalColor}" stroke="#B45309" transform="rotate(\${deg})"/>\`).join('')}
      <circle cx="0" cy="0" r="16" fill="#FDE047" stroke="#78350F" stroke-width="2"/>
      <circle cx="-5" cy="-3" r="1.8" fill="#000"/><circle cx="5" cy="-3" r="1.8" fill="#000"/>
      <path d="\${isWilted ? 'M-5,6 Q0,1 5,6' : 'M-6,4 Q0,12 6,4'}" stroke="#000" stroke-width="1.8" fill="none"/>
    </g>
    <!-- Butterfly -->
    <g transform="translate(48, 55) rotate(-15)">
      <ellipse cx="-6" cy="-6" rx="7" ry="10" fill="#38BDF8" transform="rotate(-20)"/>
      <ellipse cx="6" cy="-6" rx="7" ry="10" fill="#38BDF8" transform="rotate(20)"/>
      <path d="M0,-8 L0,6" stroke="#0F172A" stroke-width="1.5"/>
    </g>
    \${stage === 15 ? \`
    <!-- Red apples / quả ngọt tri thức -->
    <g transform="translate(132, 130)">
      <circle cx="0" cy="0" r="6" fill="#EF4444" stroke="#991B1B"/>
      <circle cx="8" cy="4" r="5" fill="#DC2626" stroke="#991B1B"/>
    </g>\` : ''}\`;
  }

  return \`<svg width="\${size}" height="\${size * 1.1}" viewBox="0 0 200 220">
    <ellipse cx="100" cy="150" rx="48" ry="12" fill="#451A03"/>
    \${plantContent}
    <!-- Pot -->
    <path d="M55,150 L68,200 Q100,208 132,200 L145,150 Z" fill="#EA580C" stroke="#7C2D12" stroke-width="2"/>
    <rect x="50" y="142" width="100" height="12" rx="6" fill="#F97316" stroke="#7C2D12" stroke-width="2"/>
    <!-- Plaque -->
    <rect x="65" y="165" width="70" height="24" rx="4" fill="#FFFBEB" stroke="#B45309"/>
    <text x="100" y="176" text-anchor="middle" font-size="8" font-weight="bold" fill="#78350F">\${studentName}</text>
    <text x="100" y="185" text-anchor="middle" font-size="7" fill="#D97706">\${className}</text>
  </svg>\`;
}

// ==================== FLOW CONTROLS ====================
function init() {
  loadData();
  renderLoginClasses();
}

function renderLoginClasses() {
  const sel = document.getElementById('loginClassSelect');
  sel.innerHTML = appState.classes.map(c => \`<option value="\${c.id}">Lớp \${c.name} (Khối \${c.grade})</option>\`).join('');
  renderStudentNameOptions();
}

function renderStudentNameOptions() {
  const classId = document.getElementById('loginClassSelect').value;
  const list = document.getElementById('studentsDatalist');
  const classStudents = appState.students.filter(s => s.classId === classId);
  list.innerHTML = classStudents.map(s => \`<option value="\${s.name}">\`).join('');
}

function handleStudentLogin() {
  const classId = document.getElementById('loginClassSelect').value;
  const rawName = document.getElementById('loginNameInput').value;
  const pass = document.getElementById('loginPasswordInput').value;
  const err = document.getElementById('loginError');

  // Normalize whitespace
  const normName = rawName.replace(/\\s+/g, ' ').trim().toLowerCase();

  const found = appState.students.find(s => s.classId === classId && s.name.replace(/\\s+/g, ' ').trim().toLowerCase() === normName);

  if (!found) {
    err.innerText = 'Không tìm thấy học sinh này trong lớp đã chọn.';
    err.style.display = 'block';
    return;
  }

  if ((found.password || '123') !== pass) {
    err.innerText = 'Mật khẩu chưa đúng (Mặc định: 123).';
    err.style.display = 'block';
    return;
  }

  err.style.display = 'none';
  currentStudent = found;
  showStudentDashboard();
}

function showStudentDashboard() {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('teacherView').classList.add('hidden');
  document.getElementById('studentView').classList.remove('hidden');
  document.getElementById('btnLogout').classList.remove('hidden');

  const cls = appState.classes.find(c => c.id === currentStudent.classId);
  document.getElementById('studentWelcomeName').innerText = currentStudent.name;
  document.getElementById('studentClassBadge').innerText = \`Lớp \${cls ? cls.name : ''} • Khối \${currentStudent.grade}\`;
  document.getElementById('userStatus').innerText = \`Học sinh: \${currentStudent.name}\`;

  showStudentTab('pot');
}

function showStudentTab(tab) {
  document.getElementById('subviewPot').classList.add('hidden');
  document.getElementById('subviewQuiz').classList.add('hidden');
  document.getElementById('subviewClassGarden').classList.add('hidden');

  if (tab === 'pot') {
    document.getElementById('subviewPot').classList.remove('hidden');
    renderStudentPot();
  } else if (tab === 'quiz') {
    document.getElementById('subviewQuiz').classList.remove('hidden');
    renderStudentQuizView();
  } else if (tab === 'classGarden') {
    document.getElementById('subviewClassGarden').classList.remove('hidden');
    renderClassGarden();
  }
}

function getStudentFlowerStats(studentId, isHK2) {
  const st = appState.students.find(s => s.id === studentId);
  const subs = appState.submissions.filter(s => s.studentId === studentId);
  const hk2 = isHK2 !== undefined ? isHK2 : (st && (st.semester2Reset || st.activeSemester === 2));
  return calculateStudentFlowerProgress(subs, hk2);
}

function renderStudentPot() {
  const stats = getStudentFlowerStats(currentStudent.id);
  const cls = appState.classes.find(c => c.id === currentStudent.classId);
  const container = document.getElementById('flowerCanvasContainer');
  container.innerHTML = getFlowerSvg(stats.stage, stats.isWilted, currentStudent.name, 'Lớp ' + (cls ? cls.name : ''), 220);

  const info = STAGE_INFOS[stats.stage] || STAGE_INFOS[1];
  document.getElementById('flowerStageTitle').innerText = info.title + (stats.isWilted ? ' (Cần chăm sóc)' : '');
  document.getElementById('flowerStageDesc').innerText = stats.isWilted ? info.wilted : info.desc;
}

function waterFlowerAnimation() {
  alert('💧 Bạn đã tưới nước mát cho cây! Cây hoa cảm ơn em nhiều nhé!');
}

function renderStudentQuizView() {
  const currentWeek = 1; // Default to active week
  const lesson = appState.lessons.find(l => l.week === currentWeek && l.grade === currentStudent.grade) || appState.lessons[0];
  const existingSub = appState.submissions.find(s => s.studentId === currentStudent.id && s.lessonId === lesson.id);

  document.getElementById('quizWeekBadge').innerText = 'Tuần ' + lesson.week;
  document.getElementById('quizLessonTitle').innerText = lesson.title;
  document.getElementById('quizLessonDesc').innerText = lesson.description;

  const resultBanner = document.getElementById('quizResultBanner');
  const actionBar = document.getElementById('quizActionBar');
  const qContainer = document.getElementById('questionsContainer');

  if (existingSub) {
    resultBanner.classList.remove('hidden');
    resultBanner.innerHTML = \`<div style="font-weight:bold; color:#065f46;">Em đã nộp bài: \${existingSub.score}/10 điểm (\${existingSub.isPassed ? 'ĐẠT' : 'CHƯA ĐẠT'})</div>
    <div style="font-size:12px; margin-top:4px;">Thời gian nộp: \${existingSub.submittedAt}</div>
    <div style="font-size:12px; margin-top:6px; color:#047857;">Lời nhắn của Cô Oanh: "\${existingSub.teacherNote || 'Cố gắng phát huy em nhé!'}"</div>\`;
    actionBar.classList.add('hidden');
  } else {
    resultBanner.classList.add('hidden');
    actionBar.classList.remove('hidden');
  }

  qContainer.innerHTML = (lesson.questions || []).map((q, idx) => {
    return \`<div class="card">
      <div style="font-weight:bold; font-size:14px; margin-bottom:10px;">Câu \${idx+1}: \${q.prompt}</div>
      <div style="display:grid; grid-template-columns:1fr; gap:8px;">
        \${q.options.map((opt, optIdx) => \`
          <label style="display:flex; align-items:center; gap:8px; padding:10px; border:1px solid #e2e8f0; border-radius:10px; cursor:pointer;">
            <input type="radio" name="\${q.id}" value="\${optIdx}" \${existingSub ? 'disabled' : ''} onchange="studentAnswers['\${q.id}'] = \${optIdx}">
            <span><strong>\${['A','B','C','D'][optIdx]}.</strong> \${opt}</span>
          </label>
        \`).join('')}
      </div>
    </div>\`;
  }).join('');
}

function submitStudentQuiz() {
  const currentWeek = 1;
  const lesson = appState.lessons.find(l => l.week === currentWeek && l.grade === currentStudent.grade) || appState.lessons[0];
  const questions = lesson.questions || [];

  let correctCount = 0;
  questions.forEach(q => {
    if (studentAnswers[q.id] == q.correctIndex) {
      correctCount++;
    }
  });

  const score = Math.round((correctCount / questions.length) * 10 * 10) / 10;
  const isPassed = score >= (lesson.quizConfig?.passingScore || 7);
  const cls = appState.classes.find(c => c.id === currentStudent.classId);

  const tempSub = {
    id: 'sub_' + currentStudent.id + '_' + lesson.id + '_' + Date.now(),
    studentId: currentStudent.id,
    studentName: currentStudent.name,
    classId: currentStudent.classId,
    className: cls ? cls.name : '',
    lessonId: lesson.id,
    week: lesson.week,
    grade: lesson.grade,
    subject: lesson.subject,
    lessonTitle: lesson.title,
    score,
    isPassed,
    submittedAt: new Date().toLocaleString('vi-VN'),
    flowerStageResult: 1,
    isWilted: false
  };

  const studentSubs = appState.submissions.filter(s => s.studentId === currentStudent.id && s.week !== lesson.week);
  const prog = calculateStudentFlowerProgress([...studentSubs, tempSub]);
  tempSub.flowerStageResult = prog.stage;
  tempSub.isWilted = prog.isWilted;

  if (isPassed) {
    tempSub.teacherNote = prog.stage === 2 
      ? 'Tuyệt vời! Tuần này em làm bài đúng, hạt giống đã nảy mầm nhú lên khỏi mặt đất!' 
      : 'Em hoàn thành bài rất tốt! Cây hoa được tiếp thêm nước và phát triển lên Giai đoạn ' + prog.stage + '/15.';
  } else {
    tempSub.teacherNote = prog.stage === 1 
      ? 'Tuần này làm chưa đạt điểm chuẩn nên hạt giống chưa mọc mầm được. Tuần tới cùng làm đúng để nhú mầm nhé!'
      : 'Tuần này bài chưa đạt điểm chuẩn nên cây hoa tạm thời héo ở Giai đoạn ' + prog.stage + '/15. Tuần tới cùng làm đúng để cây hồi phục và lớn tiếp nhé!';
  }

  // Avoid duplicate submissions for same lesson
  appState.submissions = appState.submissions.filter(s => !(s.studentId === currentStudent.id && s.lessonId === lesson.id));
  appState.submissions.push(tempSub);
  saveData();

  alert(isPassed 
    ? \`🎉 Hoan hô \${currentStudent.name}! Em đạt \${score}/10 điểm. Cây hoa đã vươn lên Giai đoạn \${prog.stage}/15!\` 
    : \`Em đạt \${score}/10 điểm. Cây hoa đang tạm héo ở Giai đoạn \${prog.stage}/15, tuần sau cùng làm đúng để hoa lớn tiếp nhé!\`);

  renderStudentQuizView();
}

function renderClassGarden() {
  const grid = document.getElementById('classGardenGrid');
  const classStudents = appState.students.filter(s => s.classId === currentStudent.classId);
  const cls = appState.classes.find(c => c.id === currentStudent.classId);
  document.getElementById('classGardenTitle').innerText = 'Vườn Hoa Lớp ' + (cls ? cls.name : '');

  grid.innerHTML = classStudents.map(st => {
    const stats = getStudentFlowerStats(st.id);
    return \`<div class="pot-card">
      \${getFlowerSvg(stats.stage, stats.isWilted, st.name, 'Lớp ' + (cls ? cls.name : ''), 130)}
      <div style="font-size:12px; font-weight:bold; margin-top:8px;">\${st.name}</div>
      <div style="font-size:11px; color:\${stats.isWilted ? '#b45309' : '#047857'}; font-weight:600;">
        GĐ \${stats.stage}/15 • \${stats.isWilted ? '🥀 Cần chăm sóc' : '🌿 Tươi tốt'}
      </div>
    </div>\`;
  }).join('');
}

// ==================== TEACHER CONTROLS ====================
function toggleRoleModal() {
  if (isTeacherLoggedIn) {
    showTeacherView();
  } else {
    const pass = prompt('Nhập mật khẩu giáo viên (Mặc định: cooanh2026):');
    if (pass === (appState.teacherPass || 'cooanh2026')) {
      isTeacherLoggedIn = true;
      showTeacherView();
    } else if (pass !== null) {
      alert('Mật khẩu chưa đúng!');
    }
  }
}

function showTeacherView() {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('studentView').classList.add('hidden');
  document.getElementById('teacherView').classList.remove('hidden');
  document.getElementById('btnLogout').classList.remove('hidden');
  document.getElementById('userStatus').innerText = 'Giáo viên: Cô Oanh';
  renderTeacherStudentsTable();
}

function switchTeacherTab(tab) {
  ['tabStudents', 'tabLessons', 'tabQuestions', 'tabResults', 'tabPeriodic'].forEach(t => {
    document.getElementById('teacher' + t.charAt(0).toUpperCase() + t.slice(1)).classList.add('hidden');
  });
  const btns = document.querySelectorAll('.tab-btn');
  btns.forEach(b => b.classList.remove('active'));

  if (tab === 'tabStudents') {
    document.getElementById('teacherTabStudents').classList.remove('hidden');
    btns[0].classList.add('active');
    renderTeacherStudentsTable();
  } else if (tab === 'tabLessons') {
    document.getElementById('teacherTabLessons').classList.remove('hidden');
    btns[1].classList.add('active');
    renderTeacherLessonsTable();
  } else if (tab === 'tabQuestions') {
    document.getElementById('teacherTabQuestions').classList.remove('hidden');
    btns[2].classList.add('active');
    renderTeacherQuestions();
  } else if (tab === 'tabResults') {
    document.getElementById('teacherTabResults').classList.remove('hidden');
    btns[3].classList.add('active');
    renderTeacherResultsTable();
  } else if (tab === 'tabPeriodic') {
    document.getElementById('teacherTabPeriodic').classList.remove('hidden');
    btns[4].classList.add('active');
    renderPeriodicTable();
  }
}

function renderTeacherStudentsTable() {
  const tbody = document.getElementById('teacherStudentsTbody');
  const q = (document.getElementById('teacherSearchStudent')?.value || '').toLowerCase();

  const filtered = appState.students.filter(s => s.name.toLowerCase().includes(q));
  tbody.innerHTML = filtered.map((s, idx) => {
    const cls = appState.classes.find(c => c.id === s.classId);
    const subs = appState.submissions.filter(sub => sub.studentId === s.id);
    const isHK2 = s.semester2Reset || s.activeSemester === 2;
    const stats = getStudentFlowerStats(s.id, isHK2);

    return \`<tr>
      <td>\${idx + 1}</td>
      <td><strong>\${s.name}</strong></td>
      <td>\${cls ? cls.name : ''}</td>
      <td>Khối \${s.grade}</td>
      <td>\${subs.length}/35</td>
      <td><span style="font-weight:600; font-size:11px; padding:2px 6px; border-radius:12px; background:\${isHK2 ? '#dcfce7' : '#f3e8ff'}; color:\${isHK2 ? '#166534' : '#6b21a8'};">\${isHK2 ? '🌱 HK2' : '🌸 HK1'}: GĐ \${stats.stage}/15</span> \${stats.isWilted ? '<span style="color:#b45309; font-size:11px;">(Héo)</span>' : ''}</td>
      <td style="display:flex; gap:4px; flex-wrap:wrap;">
        <button class="btn btn-outline" style="padding:4px 8px; font-size:11px; color:#15803d; border-color:#86efac; background:#f0fdf4;" onclick="resetStudentFlowerHK2('\${s.id}')" title="Load lại chậu hoa ban đầu cho Học kì 2">🌱 Load HK2</button>
        <button class="btn btn-outline" style="padding:4px 8px; font-size:11px;" onclick="resetStudentPass('\${s.id}')">Reset MK</button>
        <button class="btn btn-outline" style="padding:4px 8px; font-size:11px; color:#dc2626; border-color:#fecaca;" onclick="deleteStudent('\${s.id}')">Xóa</button>
      </td>
    </tr>\`;
  }).join('');
}

function resetStudentFlowerHK2(stId) {
  const st = appState.students.find(s => s.id === stId);
  if (!st) return;
  if (confirm('Load lại chậu hoa ban đầu cho Học kì 2 của em ' + st.name + '?\n\n• Chậu hoa sẽ trở về Giai đoạn 1 (Hạt giống trong đất) cho Học kì 2 (từ Tuần 19 đến Tuần 35).\n• Kết quả bài làm Học kì 1 vẫn được lưu giữ an toàn.')) {
    st.semester2Reset = true;
    st.activeSemester = 2;
    st.semester2StartWeek = 19;
    st.semester2ResetDate = new Date().toISOString();
    saveData();
    renderTeacherStudentsTable();
    alert('Đã load lại chậu hoa ban đầu Học kì 2 cho học sinh ' + st.name + ' thành công!');
  }
}

function deleteStudent(stId) {
  const st = appState.students.find(s => s.id === stId);
  if (!st) return;
  if (confirm('Bạn có chắc muốn xóa học sinh ' + st.name + '?')) {
    appState.students = appState.students.filter(s => s.id !== stId);
    appState.submissions = appState.submissions.filter(sub => sub.studentId !== stId);
    saveData();
    renderTeacherStudentsTable();
    alert('Đã xóa học sinh ' + st.name);
  }
}

function resetStudentPass(stId) {
  const st = appState.students.find(s => s.id === stId);
  if (st) {
    st.password = '123';
    saveData();
    alert('Đã đặt lại mật khẩu của học sinh ' + st.name + ' về 123');
  }
}

function promptAddStudent() {
  const name = prompt('Nhập họ và tên học sinh mới:');
  if (!name || !name.trim()) return;
  const classNames = appState.classes.map(c => c.name).join(', ');
  const chosenClass = prompt('Nhập tên lớp cho học sinh (Các lớp: ' + classNames + '):', appState.classes[0]?.name || '3A1');
  const matched = appState.classes.find(c => c.name.toLowerCase() === (chosenClass || '').trim().toLowerCase()) || appState.classes[0];
  
  appState.students.push({
    id: 'st_' + Date.now(),
    name: name.trim(),
    classId: matched ? matched.id : 'c3a1',
    grade: matched ? matched.grade : 3,
    password: '123'
  });
  saveData();
  renderTeacherStudentsTable();
  alert('Đã thêm học sinh ' + name.trim() + ' vào lớp ' + (matched ? matched.name : ''));
}

function renderTeacherLessonsTable() {
  const tbody = document.getElementById('teacherLessonsTbody');
  tbody.innerHTML = appState.lessons.map(l => \`<tr>
    <td>Tuần \${l.week}</td>
    <td>\${l.subject}</td>
    <td><strong>\${l.title}</strong></td>
    <td>\${l.isTaught ? '<span class="badge badge-pass">Đã dạy</span>' : '<span class="badge badge-info">Chưa dạy</span>'}</td>
    <td>\${l.quizConfig?.passingScore || 7}/10</td>
    <td>
      <button class="btn btn-outline" style="padding:4px 8px; font-size:11px;" onclick="toggleLessonTaught('\${l.id}')">Đổi trạng thái</button>
    </td>
  </tr>\`).join('');
}

function toggleLessonTaught(lessonId) {
  const l = appState.lessons.find(item => item.id === lessonId);
  if (l) {
    l.isTaught = !l.isTaught;
    saveData();
    renderTeacherLessonsTable();
  }
}

function renderTeacherQuestions() {
  const sel = document.getElementById('teacherQuestionWeekSelect');
  if (sel.options.length === 0) {
    sel.innerHTML = appState.lessons.map(l => \`<option value="\${l.id}">Tuần \${l.week}: \${l.title}</option>\`).join('');
  }
  const lessonId = sel.value || appState.lessons[0].id;
  const lesson = appState.lessons.find(l => l.id === lessonId);
  const container = document.getElementById('teacherQuestionsList');

  container.innerHTML = (lesson.questions || []).map((q, idx) => \`
    <div class="card" style="font-size:12px;">
      <div style="font-weight:bold; margin-bottom:6px;">Câu \${idx+1}: \${q.prompt}</div>
      <div style="color:var(--text-muted); margin-bottom:4px;">Đáp án đúng: <strong>\${['A','B','C','D'][q.correctIndex]}. \${q.options[q.correctIndex]}</strong></div>
      <div style="color:#0369a1;">Lời giải: \${q.explanation || '—'}</div>
    </div>
  \`).join('');
}

function promptAddQuestion() {
  const sel = document.getElementById('teacherQuestionWeekSelect');
  const lesson = appState.lessons.find(l => l.id === sel.value);
  if (!lesson) return;

  const promptText = prompt('Nhập nội dung câu hỏi:');
  if (!promptText) return;
  const a = prompt('Phương án A:') || 'Lựa chọn A';
  const b = prompt('Phương án B:') || 'Lựa chọn B';
  const c = prompt('Phương án C:') || 'Lựa chọn C';
  const d = prompt('Phương án D:') || 'Lựa chọn D';

  lesson.questions.push({
    id: 'q_' + Date.now(),
    prompt: promptText,
    options: [a, b, c, d],
    correctIndex: 0,
    explanation: 'Đáp án chuẩn.'
  });
  saveData();
  renderTeacherQuestions();
}

function downloadQuestionTemplate() {
  const csvContent = '\\uFEFFTuần,Khối,Môn học,Tên bài học,Câu hỏi,Phương án A,Phương án B,Phương án C,Phương án D,Đáp án đúng,Giải thích\\r\\n' +
    '1,3,Tin học,Làm quen với máy tính,Máy tính để bàn gồm các bộ phận nào?,Thân máy; Màn hình; Phím; Chuột,Màn hình; Loa,Phím; Thước,Chuột; Sách,A,Gồm 4 bộ phận chính\\r\\n' +
    '1,3,Tin học,Làm quen với máy tính,Bộ phận nào hiển thị hình ảnh?,Bàn phím,Chuột,Màn hình,Thân máy,C,Màn hình hiển thị hình ảnh\\r\\n' +
    '2,3,Tin học,Chuột máy tính,Thao tác nhấp đúp là gì?,Nhấn chuột phải 1 lần,Nhấn nhanh nút trái 2 lần liên tiếp,Lăn con lăn,Kéo rê chuột,B,Nhấn nhanh 2 lần liên tiếp\\r\\n' +
    '3,3,Tin học,Bàn phím máy tính,Hai phím có gờ là phím nào?,Phím F và J,Phím A và L,Phím G và H,Phím Cách,A,Hai phím F và J';
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Mau_Ngan_Hang_Cau_Hoi.csv';
  a.click();
}

function promptBatchUploadQuestions() {
  const raw = prompt('Dán nội dung từ file Excel/CSV vào đây (Hỗ trợ nhiều tuần cùng lúc):\\nĐịnh dạng cột: Tuần,Khối,Môn học,Tên bài học,Câu hỏi,A,B,C,D,Đáp án đúng,Giải thích');
  if (!raw || !raw.trim()) return;

  const lines = raw.split(/\\r?\\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    alert('Dữ liệu quá ngắn!');
    return;
  }

  let count = 0;
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
    if (cols.length >= 10) {
      const w = parseInt(cols[0], 10) || 1;
      const promptText = cols[4];
      const a = cols[5] || 'A';
      const b = cols[6] || 'B';
      const c = cols[7] || 'C';
      const d = cols[8] || 'D';
      const ans = (cols[9] || 'A').toUpperCase();
      const correctIndex = ans === 'B' ? 1 : ans === 'C' ? 2 : ans === 'D' ? 3 : 0;
      const exp = cols[10] || '';

      const matchedLesson = appState.lessons.find(l => l.week === w) || appState.lessons[0];
      if (matchedLesson && promptText) {
        matchedLesson.questions.push({
          id: 'q_' + Date.now() + '_' + i,
          prompt: promptText,
          options: [a, b, c, d],
          correctIndex,
          explanation: exp
        });
        count++;
      }
    }
  }

  saveData();
  renderTeacherQuestions();
  alert('Đã nạp thành công ' + count + ' câu hỏi vào các tuần!');
}

function renderTeacherResultsTable() {
  const tbody = document.getElementById('teacherResultsTbody');
  tbody.innerHTML = appState.submissions.map((sub, idx) => \`<tr>
    <td>\${idx + 1}</td>
    <td><strong>\${sub.studentName}</strong></td>
    <td>\${sub.className}</td>
    <td>Tuần \${sub.week}</td>
    <td>\${sub.subject}</td>
    <td>\${sub.lessonTitle}</td>
    <td><strong>\${sub.score}</strong></td>
    <td>\${sub.isPassed ? '<span class="badge badge-pass">Đạt</span>' : '<span class="badge badge-fail">Chưa đạt</span>'}</td>
    <td>\${sub.submittedAt.slice(0,10)}</td>
    <td>GĐ \${sub.flowerStageResult}</td>
    <td>
      <button class="btn btn-outline" style="padding:4px 8px; font-size:11px;" onclick="reopenSubmission('\${sub.id}')">Đồng ý cho làm lại</button>
    </td>
  </tr>\`).join('');
}

function reopenSubmission(subId) {
  if (confirm('Giáo viên xác nhận đồng ý cho học sinh này làm lại bài trắc nghiệm?')) {
    appState.submissions = appState.submissions.filter(s => s.id !== subId);
    saveData();
    renderTeacherResultsTable();
    alert('Đã xác nhận mở lại lượt làm bài cho học sinh.');
  }
}

function promptAddAcademicYear() {
  const newYear = prompt('Nhập năm học mới (VD: 2026-2027, 2027-2028):');
  if (!newYear || !newYear.trim()) return;
  const trimmed = newYear.trim();
  if (!appState.academicYears) appState.academicYears = [];
  if (appState.academicYears.includes(trimmed)) {
    alert('Năm học này đã có trong danh sách!');
    return;
  }
  appState.academicYears.push(trimmed);
  appState.academicYear = trimmed;
  saveData();
  renderPeriodicTable();
  alert('Đã thêm thành công năm học ' + trimmed);
}

function autoGeneratePeriodicComments() {
  const inputs = document.querySelectorAll('#teacherPeriodicTbody input[type="text"]');
  const selects = document.querySelectorAll('#teacherPeriodicTbody select');
  
  const commentsT = [
    'Em chăm chỉ, thao tác máy tính nhanh nhẹn, hoàn thành tốt các bài tập và biết vận dụng kiến thức tin học.',
    'Nắm vững kiến thức, sử dụng chuột và bàn phím thành thạo, hào hứng tham gia các hoạt động học tập.',
    'Em tiếp thu bài nhanh, thao tác trên máy tính khéo léo, tự giác hoàn thành tốt mọi nhiệm vụ học tập.'
  ];
  const commentsH = [
    'Em hoàn thành tốt các nội dung học tập môn Tin học, cần rèn luyện thêm kỹ năng gõ bàn phím nhanh hơn.',
    'Em nắm được bài, biết thao tác cơ bản trên máy tính, cần tự tin hơn khi thực hành và làm bài tập.',
    'Hoàn thành đủ các bài kiểm tra theo kế hoạch, cần chú ý luyện tập thao tác chuột chuẩn xác hơn.'
  ];
  const commentsC = [
    'Em cần cố gắng hơn, chú ý lắng nghe cô hướng dẫn và luyện tập thêm thao tác máy tính cơ bản.',
    'Em cần tích cực hoàn thành các bài học còn thiếu, cần sự hỗ trợ thêm của cô và bạn để thao tác tốt hơn.'
  ];

  inputs.forEach((inp, idx) => {
    const sel = selects[idx];
    const val = sel ? sel.value : 'H';
    let chosen = '';
    if (val === 'T') chosen = commentsT[idx % commentsT.length];
    else if (val === 'H') chosen = commentsH[idx % commentsH.length];
    else chosen = commentsC[idx % commentsC.length];
    (inp as HTMLInputElement).value = chosen;
  });

  alert('Đã tự động tạo nhận xét sư phạm theo Thông tư 27 cho toàn bộ học sinh!');
}

function deletePeriodicRow(idx) {
  const row = document.getElementById('periodicRow_' + idx);
  if (row) {
    const inp = row.querySelector('input');
    if (inp) inp.value = '';
    const sel = row.querySelector('select');
    if (sel) sel.value = 'H';
  }
}

function renderPeriodicTable() {
  const yrSel = document.getElementById('periodicYearSelect');
  if (yrSel) {
    const years = appState.academicYears || ['2024-2025', '2025-2026', '2026-2027', '2027-2028'];
    const currentVal = yrSel.value || appState.academicYear || '2025-2026';
    yrSel.innerHTML = years.map(y => \`<option value="\${y}" \${y === currentVal ? 'selected' : ''}>Năm học \${y}</option>\`).join('');
  }

  const tbody = document.getElementById('teacherPeriodicTbody');
  tbody.innerHTML = appState.students.map((st, idx) => {
    const cls = appState.classes.find(c => c.id === st.classId);
    const subs = appState.submissions.filter(s => s.studentId === st.id);
    const avg = subs.length > 0 ? (subs.reduce((a,b) => a + b.score, 0) / subs.length).toFixed(1) : '0';
    const suggestedRate = parseFloat(avg) >= 8.5 ? 'T' : parseFloat(avg) >= 5 ? 'H' : 'C';

    return \`<tr id="periodicRow_\${idx}">
      <td>\${idx + 1}</td>
      <td><strong>\${st.name}</strong></td>
      <td>\${cls ? cls.name : ''}</td>
      <td>\${subs.length} bài</td>
      <td><strong>\${avg}</strong></td>
      <td>
        <select style="width:70px; padding:4px;">
          <option value="T" \${suggestedRate === 'T' ? 'selected' : ''}>T</option>
          <option value="H" \${suggestedRate === 'H' ? 'selected' : ''}>H</option>
          <option value="C" \${suggestedRate === 'C' ? 'selected' : ''}>C</option>
        </select>
      </td>
      <td><input type="text" placeholder="Ghi nhận xét định kì..." style="margin:0; padding:4px 8px;"></td>
      <td style="text-align:center;">
        <button class="btn btn-outline" style="padding:2px 6px; font-size:11px; color:#e11d48; border-color:#fecdd3;" onclick="deletePeriodicRow(\${idx})">Xóa</button>
      </td>
    </tr>\`;
  }).join('');
}

function exportResultsToCsv() {
  const headers = ['STT', 'Họ tên', 'Lớp', 'Tuần', 'Môn', 'Tên bài', 'Điểm', 'Kết quả', 'Ngày nộp'];
  const rows = appState.submissions.map((s, i) => [
    i + 1,
    \`"\${s.studentName}"\`,
    s.className,
    s.week,
    s.subject,
    \`"\${s.lessonTitle}"\`,
    s.score,
    s.isPassed ? 'Đạt' : 'Chưa đạt',
    s.submittedAt
  ]);

  const csv = '\\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\\r\\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'KetQua_ChiLang.csv';
  a.click();
}

function exportDataJson() {
  const jsonStr = JSON.stringify(appState, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'SaoLuu_VuonHoaHocTap.json';
  a.click();
}

function triggerRestoreJson() {
  document.getElementById('restoreFileInput').click();
}

function handleRestoreFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const parsed = JSON.parse(evt.target.result);
      if (parsed.classes && parsed.students && parsed.lessons) {
        appState = parsed;
        saveData();
        alert('Khôi phục dữ liệu thành công!');
        location.reload();
      } else {
        alert('File JSON không hợp lệ!');
      }
    } catch(err) {
      alert('Lỗi đọc file JSON!');
    }
  };
  reader.readAsText(file);
}

function handleLogout() {
  currentStudent = null;
  isTeacherLoggedIn = false;
  document.getElementById('studentView').classList.add('hidden');
  document.getElementById('teacherView').classList.add('hidden');
  document.getElementById('loginView').classList.remove('hidden');
  document.getElementById('btnLogout').classList.add('hidden');
  document.getElementById('userStatus').innerText = '';
}

window.onload = init;
</script>
</body>
</html>`;
}
