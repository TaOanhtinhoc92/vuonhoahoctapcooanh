import { AppState, SchoolClass, Student, WeeklyLesson, QuizSubmission } from '../types';

export const INITIAL_CLASSES: SchoolClass[] = [
  { id: 'c1a1', name: '1A1', grade: 1, academicYear: '2025-2026' },
  { id: 'c1a2', name: '1A2', grade: 1, academicYear: '2025-2026' },
  { id: 'c1a3', name: '1A3', grade: 1, academicYear: '2025-2026' },
  { id: 'c2a1', name: '2A1', grade: 2, academicYear: '2025-2026' },
  { id: 'c2a2', name: '2A2', grade: 2, academicYear: '2025-2026' },
  { id: 'c2a3', name: '2A3', grade: 2, academicYear: '2025-2026' },
  { id: 'c3a1', name: '3A1', grade: 3, academicYear: '2025-2026' },
  { id: 'c3a2', name: '3A2', grade: 3, academicYear: '2025-2026' },
  { id: 'c3a3', name: '3A3', grade: 3, academicYear: '2025-2026' },
  { id: 'c4a1', name: '4A1', grade: 4, academicYear: '2025-2026' },
  { id: 'c4a2', name: '4A2', grade: 4, academicYear: '2025-2026' },
  { id: 'c4a3', name: '4A3', grade: 4, academicYear: '2025-2026' },
  { id: 'c5a1', name: '5A1', grade: 5, academicYear: '2025-2026' },
  { id: 'c5a2', name: '5A2', grade: 5, academicYear: '2025-2026' },
  { id: 'c5a3', name: '5A3', grade: 5, academicYear: '2025-2026' },
];

export const INITIAL_STUDENTS: Student[] = [
  // Class 3A1
  { id: 'st301', name: 'Nguyễn Văn An', classId: 'c3a1', grade: 3, password: '123', flowerColor: 'sunflower' },
  { id: 'st302', name: 'Trần Thị Mai', classId: 'c3a1', grade: 3, password: '123', flowerColor: 'lotus' },
  { id: 'st303', name: 'Lê Hoàng Nam', classId: 'c3a1', grade: 3, password: '123', flowerColor: 'sky' },
  { id: 'st304', name: 'Phạm Thu Hà', classId: 'c3a1', grade: 3, password: '123', flowerColor: 'rose' },
  { id: 'st305', name: 'Hoàng Minh Khôi', classId: 'c3a1', grade: 3, password: '123', flowerColor: 'orchid' },
  { id: 'st306', name: 'Vũ Thùy Linh', classId: 'c3a1', grade: 3, password: '123', flowerColor: 'sunflower' },
  { id: 'st307', name: 'Đỗ Quốc Bảo', classId: 'c3a1', grade: 3, password: '123', flowerColor: 'lotus' },
  { id: 'st308', name: 'Bùi Gia Hưng', classId: 'c3a1', grade: 3, password: '123', flowerColor: 'sky' },

  // Class 3A2
  { id: 'st321', name: 'Nguyễn Quỳnh Anh', classId: 'c3a2', grade: 3, password: '123', flowerColor: 'lotus' },
  { id: 'st322', name: 'Đinh Tiến Dũng', classId: 'c3a2', grade: 3, password: '123', flowerColor: 'sunflower' },
  { id: 'st323', name: 'Trương Khánh Ngọc', classId: 'c3a2', grade: 3, password: '123', flowerColor: 'rose' },

  // Class 4A1
  { id: 'st401', name: 'Nguyễn Đức Trọng', classId: 'c4a1', grade: 4, password: '123', flowerColor: 'orchid' },
  { id: 'st402', name: 'Phan Bảo Trâm', classId: 'c4a1', grade: 4, password: '123', flowerColor: 'lotus' },
  { id: 'st403', name: 'Lý Gia Huy', classId: 'c4a1', grade: 4, password: '123', flowerColor: 'sky' },

  // Class 5A1
  { id: 'st501', name: 'Tạ Minh Nhật', classId: 'c5a1', grade: 5, password: '123', flowerColor: 'sunflower' },
  { id: 'st502', name: 'Võ Phương Thảo', classId: 'c5a1', grade: 5, password: '123', flowerColor: 'rose' },

  // Class 1A1
  { id: 'st101', name: 'Trần Gia Bảo', classId: 'c1a1', grade: 1, password: '123', flowerColor: 'sunflower' },
  { id: 'st102', name: 'Nguyễn Ánh Dương', classId: 'c1a1', grade: 1, password: '123', flowerColor: 'lotus' },

  // Class 2A1
  { id: 'st201', name: 'Lê Minh Quân', classId: 'c2a1', grade: 2, password: '123', flowerColor: 'sky' },
  { id: 'st202', name: 'Phạm Ngọc Trâm', classId: 'c2a1', grade: 2, password: '123', flowerColor: 'rose' },
];

export const SYLLABUS_TITLES = [
  'Làm quen với máy tính và các bộ phận cơ bản',
  'Chuột máy tính và các thao tác nhấp chuột',
  'Bàn phím máy tính và hàng phím cơ sở',
  'Em tập vẽ hình đơn giản với phần mềm Paint',
  'Tô màu và tẩy xóa chi tiết trong Paint',
  'Thư mục và cách sắp xếp tệp tin trên máy tính',
  'Gõ bàn phím bằng 10 ngón và tư thế ngồi chuẩn',
  'Trình duyệt web và quy tắc an toàn trên Internet',
  'Ôn tập và Đánh giá giữa Học kì I',
  'Tạo bài trình chiếu PowerPoint đầu tiên',
  'Chèn hình ảnh sinh động vào trang chiếu',
  'Hiệu ứng chuyển trang và hoạt hình vui nhộn',
  'Soạn thảo văn bản: Gõ chữ tiếng Việt kiểu Telex',
  'Định dạng phông chữ, cỡ chữ và màu sắc chữ',
  'Chèn bảng biểu và ảnh vào tài liệu Word',
  'Lưu văn bản và in tài liệu an toàn',
  'Ôn tập kiến thức Học kì I',
  'Kiểm tra đánh giá Cuối Học kì I',
  'Khám phá thế giới đa phương tiện và âm thanh số',
  'Tập làm quen với sơ đồ khối và thuật toán',
  'Em tập lập trình khối lệnh với Scratch',
  'Điều khiển nhân vật di chuyển và đổi hướng',
  'Tạo nhân vật biết nói và phát âm thanh vui tai',
  'Sử dụng vòng lặp lặp lại hành động',
  'Ôn tập và Đánh giá giữa Học kì II',
  'Điều kiện rẽ nhánh Nếu... Thì... trong Scratch',
  'Tạo trò chơi hứng táo đơn giản',
  'Bảo vệ thông tin cá nhân và mật khẩu an toàn',
  'Bản quyền số và ứng xử văn minh trên mạng',
  'Khám phá công nghệ thông minh trong đời sống',
  'Thực hành dự án: Cuốn sách ảnh của em',
  'Thực hành dự án: Giới thiệu trường Tiểu học Chi Lăng',
  'Trưng bày sản phẩm số của học sinh',
  'Ôn tập toàn diện chương trình Tin học cả năm',
  'Kiểm tra đánh giá tổng kết Cuối Học kì II',
];

export function generateInitialLessons(): WeeklyLesson[] {
  const lessons: WeeklyLesson[] = [];

  for (let w = 1; w <= 35; w++) {
    const title = SYLLABUS_TITLES[w - 1] || `Bài học Tuần ${w}`;

    // Sample questions for Week 1 (Computer basics)
    const questionsWeek1 = [
      {
        id: `q_w1_1`,
        prompt: 'Máy tính để bàn gồm những bộ phận chính nào sau đây?',
        options: [
          'Thân máy, Màn hình, Bàn phím, Chuột',
          'Màn hình, Loa, Máy in, Đèn học',
          'Bàn phím, Thước kẻ, Chuột, Bút chì',
          'Thân máy, Tai nghe, Điện thoại, Sách vở'
        ] as [string, string, string, string],
        correctIndex: 0,
        explanation: 'Máy tính để bàn cơ bản gồm 4 bộ phận chính: Thân máy (CPU), Màn hình, Bàn phím và Chuột.'
      },
      {
        id: `q_w1_2`,
        prompt: 'Bộ phận nào của máy tính có chức năng hiển thị kết quả làm việc và hình ảnh cho em xem?',
        options: [
          'Bàn phím',
          'Chuột máy tính',
          'Màn hình máy tính',
          'Thân máy'
        ] as [string, string, string, string],
        correctIndex: 2,
        explanation: 'Màn hình là nơi hiển thị chữ, hình ảnh và video cho chúng ta quan sát.'
      },
      {
        id: `q_w1_3`,
        prompt: 'Bộ phận nào được coi là "bộ não" xử lý mọi hoạt động của máy tính?',
        options: [
          'Chuột máy tính',
          'Thân máy (có bộ xử lý CPU)',
          'Bàn phím',
          'Màn hình'
        ] as [string, string, string, string],
        correctIndex: 1,
        explanation: 'Thân máy chứa bộ xử lý trung tâm (CPU), ví như bộ não điều khiển toàn bộ máy tính.'
      },
      {
        id: `q_w1_4`,
        prompt: 'Khi ngồi làm việc với máy tính, tư thế nào sau đây là ĐÚNG?',
        options: [
          'Nằm ngửa ra sàn nhà và nhìn màn hình',
          'Ngồi thẳng lưng, mắt cách màn hình khoảng 50 - 70 cm',
          'Cúi sát mặt vào màn hình cách 10 cm',
          'Vừa ăn bánh ngọt vừa gõ phím'
        ] as [string, string, string, string],
        correctIndex: 1,
        explanation: 'Ngồi thẳng lưng, chân chạm đất, mắt cách màn hình khoảng 50-70cm giúp bảo vệ cột sống và thị lực.'
      }
    ];

    // Sample questions for Week 2 (Mouse skills)
    const questionsWeek2 = [
      {
        id: `q_w2_1`,
        prompt: 'Chuột máy tính thông thường gồm những bộ phận nào?',
        options: [
          'Nút trái, nút phải và bánh lăn (con lăn)',
          'Nút nguồn và màn hình nhỏ',
          'Bàn phím số và con lăn',
          'Nút trái và dây sạc'
        ] as [string, string, string, string],
        correctIndex: 0,
        explanation: 'Chuột máy tính cơ bản gồm nút trái, nút phải và bánh lăn ở giữa.'
      },
      {
        id: `q_w2_2`,
        prompt: 'Thao tác "Nhấp đúp chuột" (Double click) là gì?',
        options: [
          'Nhấn nút phải chuột một lần',
          'Nhấn nhanh nút trái chuột 2 lần liên tiếp',
          'Lăn bánh lăn chuột về phía trước',
          'Nhấn giữ nút trái rồi kéo rê'
        ] as [string, string, string, string],
        correctIndex: 1,
        explanation: 'Nhấp đúp chuột là nhấn nhanh nút trái chuột hai lần liên tiếp để mở phần mềm hoặc tệp tin.'
      },
      {
        id: `q_w2_3`,
        prompt: 'Khi cầm chuột bằng tay phải, ngón trỏ đặt lên vị trí nào?',
        options: [
          'Nút phải chuột',
          'Nút trái chuột',
          'Mặt bàn bên cạnh',
          'Con lăn chuột'
        ] as [string, string, string, string],
        correctIndex: 1,
        explanation: 'Tay phải cầm chuột: ngón trỏ đặt lên nút trái chuột, ngón giữa đặt lên nút phải chuột.'
      },
      {
        id: `q_w2_4`,
        prompt: 'Để cuộn trang web lên hoặc xuống dễ dàng, em sử dụng bộ phận nào của chuột?',
        options: [
          'Nút phải chuột',
          'Nút trái chuột',
          'Bánh lăn (con lăn) ở giữa',
          'Đế lót chuột'
        ] as [string, string, string, string],
        correctIndex: 2,
        explanation: 'Bánh lăn ở giữa giúp em cuộn trang lên hoặc xuống rất tiện lợi.'
      }
    ];

    // Generic questions generator for other weeks
    const genericQuestions = [
      {
        id: `q_w${w}_1`,
        prompt: `Trong bài học "${title}", thao tác nào sau đây thể hiện kỹ năng thực hành đúng?`,
        options: [
          'Thực hiện tuần tự theo hướng dẫn của giáo viên và lưu bài cẩn thận',
          'Tắt máy đột ngột bằng cách rút phích cắm điện',
          'Chạy nhảy xô đẩy bạn trong phòng máy tính',
          'Tự ý cắm các thiết bị lạ vào cổng máy tính'
        ] as [string, string, string, string],
        correctIndex: 0,
        explanation: 'Học sinh cần tuân thủ hướng dẫn của cô giáo và lưu bài cẩn thận trước khi kết thúc.'
      },
      {
        id: `q_w${w}_2`,
        prompt: 'Lợi ích chính khi em thành thạo môn Tin học và Công nghệ là gì?',
        options: [
          'Để chơi game suốt ngày không cần học bài',
          'Giúp học tập tốt hơn, rèn luyện tư duy logic và ứng dụng vào cuộc sống',
          'Để khoe với bạn bè',
          'Không có lợi ích gì'
        ] as [string, string, string, string],
        correctIndex: 1,
        explanation: 'Tin học giúp các em phát triển tư duy sáng tạo, giải quyết vấn đề và hỗ trợ học tập hiệu quả.'
      },
      {
        id: `q_w${w}_3`,
        prompt: 'Khi gặp sự cố máy tính trong giờ thực hành, em cần làm gì?',
        options: [
          'Tự ý tháo ốc vít máy ra xem',
          'Ngồi im không nói gì',
          'Báo ngay cho Cô Oanh hoặc thầy cô giáo phụ trách phòng máy',
          'Rút dây điện ra cắm lại nhiều lần'
        ] as [string, string, string, string],
        correctIndex: 2,
        explanation: 'Luôn báo ngay cho giáo viên phụ trách để được hỗ trợ an toàn và kịp thời.'
      },
      {
        id: `q_w${w}_4`,
        prompt: 'Quy tắc nào sau đây cần tuân thủ nghiêm ngặt trong phòng Tin học trường Tiểu học Chi Lăng?',
        options: [
          'Mang đồ ăn, nước uống vào bàn máy tính',
          'Giữ gìn vệ sinh, không mang đồ ăn thức uống, đi nhẹ nói khẽ',
          'Vẽ bậy lên bàn phím và màn hình',
          'Đổi chuột và bàn phím giữa các máy với nhau'
        ] as [string, string, string, string],
        correctIndex: 1,
        explanation: 'Giữ vệ sinh chung, không ăn uống trong phòng máy và bảo vệ tài sản công cộng.'
      }
    ];

    const currentQuestions = w === 1 ? questionsWeek1 : w === 2 ? questionsWeek2 : genericQuestions;

    lessons.push({
      id: `lesson_w${w}`,
      week: w,
      grade: 3, // default grade 3, editable
      subject: 'Tin học',
      title,
      description: `Nội dung học tập tuần ${w} môn Tin học & Công nghệ theo chương trình GDPT 2018.`,
      isTaught: w <= 4, // First 4 weeks taught by default
      hasQuiz: true,
      targetClassIds: [], // All classes in grade
      quizConfig: {
        timeLimitMinutes: 15,
        passingScore: 7,
        totalQuestions: currentQuestions.length,
        openDate: '2025-09-05',
        dueDate: '2026-05-30',
      },
      questions: currentQuestions,
    });
  }

  return lessons;
}

export function generateInitialSubmissions(): QuizSubmission[] {
  return [
    {
      id: 'sub_301_w1',
      studentId: 'st301',
      studentName: 'Nguyễn Văn An',
      classId: 'c3a1',
      className: '3A1',
      lessonId: 'lesson_w1',
      week: 1,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: SYLLABUS_TITLES[0],
      answers: { q_w1_1: 0, q_w1_2: 2, q_w1_3: 1, q_w1_4: 1 },
      score: 10,
      maxScore: 10,
      isPassed: true,
      submittedAt: '2025-09-08 09:30',
      flowerStageResult: 3,
      teacherNote: 'Em nhận biết các bộ phận máy tính rất nhanh và chuẩn xác.',
      teacherEvaluationTag: 'Hoàn thành tốt nhiệm vụ',
    },
    {
      id: 'sub_301_w2',
      studentId: 'st301',
      studentName: 'Nguyễn Văn An',
      classId: 'c3a1',
      className: '3A1',
      lessonId: 'lesson_w2',
      week: 2,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: SYLLABUS_TITLES[1],
      answers: { q_w2_1: 0, q_w2_2: 1, q_w2_3: 1, q_w2_4: 2 },
      score: 10,
      maxScore: 10,
      isPassed: true,
      submittedAt: '2025-09-15 10:15',
      flowerStageResult: 4,
      teacherNote: 'Thao tác chuột rất khéo léo.',
      teacherEvaluationTag: 'Thực hành đúng thao tác',
    },
    {
      id: 'sub_301_w3',
      studentId: 'st301',
      studentName: 'Nguyễn Văn An',
      classId: 'c3a1',
      className: '3A1',
      lessonId: 'lesson_w3',
      week: 3,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: SYLLABUS_TITLES[2],
      answers: { q_w3_1: 0, q_w3_2: 1, q_w3_3: 2, q_w3_4: 1 },
      score: 10,
      maxScore: 10,
      isPassed: true,
      submittedAt: '2025-09-22 08:45',
      flowerStageResult: 6, // Bloomed!
      teacherNote: 'Hoa đã nở thật đẹp! Tiếp tục phát huy nhé!',
      teacherEvaluationTag: 'Hoàn thành tốt nhiệm vụ',
    },

    // Tran Thi Mai
    {
      id: 'sub_302_w1',
      studentId: 'st302',
      studentName: 'Trần Thị Mai',
      classId: 'c3a1',
      className: '3A1',
      lessonId: 'lesson_w1',
      week: 1,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: SYLLABUS_TITLES[0],
      answers: { q_w1_1: 0, q_w1_2: 2, q_w1_3: 1, q_w1_4: 1 },
      score: 10,
      maxScore: 10,
      isPassed: true,
      submittedAt: '2025-09-08 09:32',
      flowerStageResult: 3,
      teacherNote: 'Học tập chăm chỉ, chú ý nghe giảng.',
      teacherEvaluationTag: 'Chủ động tham gia học tập',
    },
    {
      id: 'sub_302_w2',
      studentId: 'st302',
      studentName: 'Trần Thị Mai',
      classId: 'c3a1',
      className: '3A1',
      lessonId: 'lesson_w2',
      week: 2,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: SYLLABUS_TITLES[1],
      answers: { q_w2_1: 0, q_w2_2: 1, q_w2_3: 1, q_w2_4: 2 },
      score: 10,
      maxScore: 10,
      isPassed: true,
      submittedAt: '2025-09-15 10:20',
      flowerStageResult: 5,
      teacherNote: 'Nụ hoa đã hé nở!',
      teacherEvaluationTag: 'Hoàn thành tốt nhiệm vụ',
    },

    // Le Hoang Nam (Had difficulty in week 2, stage 8 wilted, then recovered in week 3)
    {
      id: 'sub_303_w1',
      studentId: 'st303',
      studentName: 'Lê Hoàng Nam',
      classId: 'c3a1',
      className: '3A1',
      lessonId: 'lesson_w1',
      week: 1,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: SYLLABUS_TITLES[0],
      answers: { q_w1_1: 0, q_w1_2: 2, q_w1_3: 1, q_w1_4: 1 },
      score: 8,
      maxScore: 10,
      isPassed: true,
      submittedAt: '2025-09-08 09:35',
      flowerStageResult: 2,
      teacherNote: 'Khởi đầu tốt.',
      teacherEvaluationTag: 'Hoàn thành nhiệm vụ',
    },
    {
      id: 'sub_303_w2',
      studentId: 'st303',
      studentName: 'Lê Hoàng Nam',
      classId: 'c3a1',
      className: '3A1',
      lessonId: 'lesson_w2',
      week: 2,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: SYLLABUS_TITLES[1],
      answers: { q_w2_1: 1, q_w2_2: 0, q_w2_3: 0, q_w2_4: 1 },
      score: 2.5,
      maxScore: 10,
      isPassed: false,
      submittedAt: '2025-09-15 10:40',
      flowerStageResult: 8, // Wilted / needs care
      teacherNote: 'Em cần luyện tập thêm thao tác chuột nhé, cô sẽ hướng dẫn thêm!',
      teacherEvaluationTag: 'Cần hỗ trợ thêm',
    },
    {
      id: 'sub_303_w3',
      studentId: 'st303',
      studentName: 'Lê Hoàng Nam',
      classId: 'c3a1',
      className: '3A1',
      lessonId: 'lesson_w3',
      week: 3,
      grade: 3,
      subject: 'Tin học',
      lessonTitle: SYLLABUS_TITLES[2],
      answers: { q_w3_1: 0, q_w3_2: 1, q_w3_3: 2, q_w3_4: 1 },
      score: 10,
      maxScore: 10,
      isPassed: true,
      submittedAt: '2025-09-22 08:50',
      flowerStageResult: 4, // Revived & grown!
      teacherNote: 'Rất đáng khen! Cây hoa của Nam đã xanh tươi trở lại!',
      teacherEvaluationTag: 'Có tiến bộ',
    },
  ];
}

export function getInitialAppState(): AppState {
  return {
    schoolName: 'Trường Tiểu học Chi Lăng',
    academicYear: '2025-2026',
    academicYears: ['2024-2025', '2025-2026', '2026-2027', '2027-2028'],
    teacherPasswordHash: 'cooanh2026', // Teacher login password
    classes: INITIAL_CLASSES,
    students: INITIAL_STUDENTS,
    lessons: generateInitialLessons(),
    submissions: generateInitialSubmissions(),
    periodicEvaluations: [
      {
        id: 'pe_301_hk1',
        studentId: 'st301',
        studentName: 'Nguyễn Văn An',
        classId: 'c3a1',
        className: '3A1',
        grade: 3,
        academicYear: '2025-2026',
        subject: 'Tin học',
        period: 'giua_hk1',
        rating: 'T',
        teacherComment: 'Nắm vững kiến thức, thực hành thành thạo các bộ phận máy tính.',
        updatedAt: '2025-11-01',
      },
      {
        id: 'pe_302_hk1',
        studentId: 'st302',
        studentName: 'Trần Thị Mai',
        classId: 'c3a1',
        className: '3A1',
        grade: 3,
        academicYear: '2025-2026',
        subject: 'Tin học',
        period: 'giua_hk1',
        rating: 'T',
        teacherComment: 'Chăm chỉ, tích cực phát biểu, thao tác nhanh.',
        updatedAt: '2025-11-01',
      },
    ],
    auditLogs: [
      {
        id: 'log_init',
        timestamp: '2025-09-01 08:00',
        action: 'Khởi tạo hệ thống',
        details: 'Khởi tạo dữ liệu năm học 2025-2026 Trường Tiểu học Chi Lăng.',
      },
    ],
    subjects: ['Tin học', 'Công nghệ'],
    weekAccessConfig: {
      mode: 'all',
      currentActiveWeek: 1,
      allowedWeeksByGrade: {
        1: Array.from({ length: 35 }, (_, i) => i + 1),
        2: Array.from({ length: 35 }, (_, i) => i + 1),
        3: Array.from({ length: 35 }, (_, i) => i + 1),
        4: Array.from({ length: 35 }, (_, i) => i + 1),
        5: Array.from({ length: 35 }, (_, i) => i + 1),
      },
      customAllowedWeeks: Array.from({ length: 35 }, (_, i) => i + 1),
      lockMessage: 'Cô giáo chưa mở bài kiểm tra cho tuần này. Em hãy làm đúng bài tuần cô đã dặn nhé!',
    },
    settings: {
      isClassGardenPublic: true,
      soundEnabled: true,
      passingScoreDefault: 7,
      weekAccessConfig: {
        mode: 'all',
        currentActiveWeek: 1,
        allowedWeeksByGrade: {
          1: Array.from({ length: 35 }, (_, i) => i + 1),
          2: Array.from({ length: 35 }, (_, i) => i + 1),
          3: Array.from({ length: 35 }, (_, i) => i + 1),
          4: Array.from({ length: 35 }, (_, i) => i + 1),
          5: Array.from({ length: 35 }, (_, i) => i + 1),
        },
        customAllowedWeeks: Array.from({ length: 35 }, (_, i) => i + 1),
        lockMessage: 'Cô giáo chưa mở bài kiểm tra cho tuần này. Em hãy làm đúng bài tuần cô đã dặn nhé!',
      },
    },
  };
}
