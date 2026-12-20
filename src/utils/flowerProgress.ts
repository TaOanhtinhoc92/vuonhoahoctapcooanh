import { FlowerStage, QuizSubmission } from '../types';

export interface FlowerProgressResult {
  stage: FlowerStage;
  isWilted: boolean;
  stageTitle: string;
  stageDesc: string;
  badgeColor: string;
  passedWeeksCount: number;
  totalSubmissions: number;
}

export const STAGE_DESCRIPTIONS: Record<
  FlowerStage,
  {
    title: string;
    desc: string;
    wiltedDesc: string;
    badgeColor: string;
  }
> = {
  1: {
    title: 'Hạt giống trong đất',
    desc: 'Hạt giống vừa được gieo vào chậu đất tơi xốp, sẵn sàng chờ đón giọt nước tri thức.',
    wiltedDesc: 'Tuần này chưa đạt điểm chuẩn nên hạt giống chưa mọc mầm được. Tuần tới cùng làm đúng để nhú mầm nhé!',
    badgeColor: 'text-amber-800 bg-amber-100',
  },
  2: {
    title: 'Mầm non nhú lên',
    desc: 'Hạt nảy mầm khỏe mạnh! Chồi xanh bé bỏng đầu tiên hé nhú lên khỏi mặt đất.',
    wiltedDesc: 'Mầm non hơi héo vì thiếu nước tuần này. Tuần tới làm đúng để mầm tươi xanh trở lại em nhé!',
    badgeColor: 'text-lime-800 bg-lime-100',
  },
  3: {
    title: 'Hai lá mầm non',
    desc: 'Hai lá mầm xanh biếc xòe rộng đón nắng ấm ban mai.',
    wiltedDesc: 'Hai lá mầm đang hơi rũ xuống. Cùng làm bài tốt tuần tới để cây thêm cứng cáp nhé!',
    badgeColor: 'text-lime-800 bg-lime-100',
  },
  4: {
    title: 'Cây con 4 lá',
    desc: 'Cây con phát triển thêm 2 lá non mới, thân vươn cao cứng cáp hơn.',
    wiltedDesc: 'Lá cây con hơi úa vàng. Em hãy ôn bài thật kĩ tuần sau để tiếp thêm năng lượng cho cây nhé!',
    badgeColor: 'text-emerald-800 bg-emerald-100',
  },
  5: {
    title: 'Cây non xanh tốt',
    desc: 'Thân cây cứng cáp, thêm cành lá non sum suê đầy sức sống.',
    wiltedDesc: 'Cây non đang cần giọt nước tri thức để vươn cao hơn. Tuần tới cố gắng đạt điểm cao nhé!',
    badgeColor: 'text-emerald-800 bg-emerald-100',
  },
  6: {
    title: 'Tán lá sum suê',
    desc: 'Cây phát triển 6 tán lá lớn khỏe mạnh, bộ rễ bám sâu vào lòng đất.',
    wiltedDesc: 'Tán lá hơi nghiêng nghiêng thiếu sức. Đừng nản lòng, tuần tới chăm chỉ làm bài sẽ xanh tươi ngay!',
    badgeColor: 'text-teal-800 bg-teal-100',
  },
  7: {
    title: 'Nhú chồi búp hoa',
    desc: 'Trên ngọn cây đã xuất hiện một chồi búp hoa non nhỏ xíu ẩn hiện trong vòm lá!',
    wiltedDesc: 'Chồi búp hoa đang tạm ngừng lớn do tuần này bài chưa đạt. Cố gắng ở tuần sau em nhé!',
    badgeColor: 'text-teal-800 bg-teal-100',
  },
  8: {
    title: 'Búp hoa đón nắng',
    desc: 'Búp hoa xanh lớn dần, có đài hoa vững vàng nâng đỡ.',
    wiltedDesc: 'Búp hoa hơi cúi đầu khát nước. Cùng học tập chăm chỉ để búp hoa căng tròn trở lại!',
    badgeColor: 'text-sky-800 bg-sky-100',
  },
  9: {
    title: 'Nụ hoa căng tròn',
    desc: 'Nụ hoa tròn xoe xinh xắn, hé lộ sắc màu tươi thắm chuẩn bị bung cánh.',
    wiltedDesc: 'Nụ hoa đang chờ nguồn năng lượng bài tập đạt điểm chuẩn để sẵn sàng bung nở!',
    badgeColor: 'text-indigo-800 bg-indigo-100',
  },
  10: {
    title: 'Cánh hoa hé mở',
    desc: 'Những cánh hoa đầu tiên hé mở duyên dáng, hé lộ nhị hoa vàng óng ả.',
    wiltedDesc: 'Cánh hoa hé mở đang hơi mệt mỏi. Tuần tới em làm đúng để hoa bung cánh tự tin nhé!',
    badgeColor: 'text-rose-800 bg-rose-100',
  },
  11: {
    title: 'Hoa nở đón bình minh',
    desc: 'Hoa nở bán phần rực rỡ, khoe sắc thắm lung linh trong ánh nắng mai.',
    wiltedDesc: 'Cánh hoa hơi rũ một chút do bài tuần này chưa đạt. Tuần sau cố gắng phục hồi sắc hoa thắm nhé!',
    badgeColor: 'text-rose-800 bg-rose-100',
  },
  12: {
    title: 'Hoa nở rộ ngát hương',
    desc: 'Bông hoa nở rộ trọn vẹn, nụ cười rạng rỡ đón mừng thành tích học tập xuất sắc!',
    wiltedDesc: 'Bông hoa đang cần em tiếp tục chăm sóc đều đặn để giữ vững vẻ đẹp rạng ngời.',
    badgeColor: 'text-amber-800 bg-amber-100',
  },
  13: {
    title: 'Hoa khoe sắc - Bướm ghé thăm',
    desc: 'Bông hoa đại đóa rực rỡ tỏa hương thơm ngát, thu hút chú bướm xinh ghé thăm đậu trên cánh!',
    wiltedDesc: 'Cánh hoa đại đóa hơi trầm lắng. Em hãy tiếp tục nỗ lực để đàn bướm luôn bay quanh hoa nhé!',
    badgeColor: 'text-pink-800 bg-pink-100',
  },
  14: {
    title: 'Vườn hoa rộn ràng ong bướm',
    desc: 'Hoa nở rực rỡ kì diệu cùng đàn ong mật chăm chỉ và bướm xanh cùng nhau nhảy múa.',
    wiltedDesc: 'Cây hoa cần thêm dinh dưỡng ở những tuần cuối. Cùng cô Oanh quyết tâm ở các bài học tiếp theo!',
    badgeColor: 'text-purple-800 bg-purple-100',
  },
  15: {
    title: 'Hoa nở kì diệu - Quả ngọt tri thức',
    desc: 'Đỉnh cao của năm học! Hoa nở huy hoàng tỏa ánh hào quang lấp lánh kèm chùm quả ngọt trĩu cành!',
    wiltedDesc: 'Cây hoa thành tích gần đạt mốc tuyệt đối, cần thêm một chút cố gắng để giữ vững hào quang!',
    badgeColor: 'text-yellow-900 bg-yellow-100 border border-yellow-300',
  },
};

/**
 * Calculates student's current flower growth progression sequentially by week.
 *
 * Rules:
 * - Start at Stage 1 (Hạt giống trong đất).
 * - Sort submissions chronologically by week (Week 1 -> Week 35).
 * - For each week:
 *    - If passed (>= passingScore):
 *        - Plant flourishes and advances +1 stage (max 15):
 *            stage = Math.min(15, currentStage + 1)
 *            isWilted = false
 *    - If failed (< passingScore):
 *        - If at Stage 1: remains at Stage 1 and isWilted = true (không mọc được mầm).
 *        - If at Stage > 1: remains at current stage level but becomes wilted/drooping at that exact stage (isWilted = true).
 * - When student passes again in a future week:
 *    - isWilted becomes false (recovers / watered)
 *    - Plant advances to the next stage!
 */
export interface FlowerProgressOptions {
  semester?: 1 | 2; // 1 = Weeks 1-18 (Học kì I), 2 = Weeks 19-35 (Học kì II)
  startWeek?: number; // Starting week
  isSemester2Reset?: boolean;
}

/**
 * Calculates current flower stage and wilted state for a student based on submissions.
 * Supports Semester 1 (Weeks 1-18) and Semester 2 (Weeks 19-35).
 */
export function calculateStudentFlowerProgress(
  studentSubmissions: QuizSubmission[],
  options?: FlowerProgressOptions
): FlowerProgressResult {
  const isHK2 = options?.semester === 2 || (options?.isSemester2Reset && options?.semester !== 1);
  const startWeek = options?.startWeek || (isHK2 ? 19 : 1);

  // Filter submissions by semester if specified
  let relevantSubs = studentSubmissions || [];
  if (isHK2) {
    relevantSubs = relevantSubs.filter(sub => sub.week >= startWeek);
  } else if (options?.semester === 1) {
    relevantSubs = relevantSubs.filter(sub => sub.week < 19);
  }

  if (!relevantSubs || relevantSubs.length === 0) {
    const info = STAGE_DESCRIPTIONS[1];
    return {
      stage: 1,
      isWilted: false,
      stageTitle: isHK2 ? `${info.title} (Học kì 2)` : info.title,
      stageDesc: isHK2
        ? 'Chậu hoa Học kì 2 đã được cô giáo tải lại ban đầu. Hạt mầm sẵn sàng đón nhận tri thức mới, hãy hoàn thành bài tập tuần này để nảy mầm nhé!'
        : info.desc,
      badgeColor: info.badgeColor,
      passedWeeksCount: 0,
      totalSubmissions: 0,
    };
  }

  // De-duplicate submissions by week (take latest for each week if multiple attempts)
  const latestByWeek = new Map<number, QuizSubmission>();
  for (const sub of relevantSubs) {
    const existing = latestByWeek.get(sub.week);
    if (!existing || (sub.submittedAt && sub.submittedAt >= (existing.submittedAt || ''))) {
      latestByWeek.set(sub.week, sub);
    }
  }

  // Sort chronologically by week ascending (Week 1, Week 2, Week 3, ... or Week 19, 20, 21...)
  const sorted = Array.from(latestByWeek.values()).sort((a, b) => a.week - b.week);

  let currentStage: FlowerStage = 1;
  let isWilted = false;
  let passedCount = 0;

  for (const sub of sorted) {
    if (sub.isPassed && !sub.isExcused) {
      passedCount++;
      isWilted = false;
      // Advance to next stage (from 1 up to 15)
      if (currentStage < 15) {
        currentStage = (currentStage + 1) as FlowerStage;
      }
    } else if (!sub.isExcused) {
      // Failed in this week:
      // If at stage 1: does not sprout (wilted at stage 1: không mọc được mầm)
      // If at stage > 1: stays at current stage but wilts (héo ở giai đoạn tiếp tuần đó)
      isWilted = true;
    }
  }

  const stageInfo = STAGE_DESCRIPTIONS[currentStage] || STAGE_DESCRIPTIONS[1];
  const semesterSuffix = isHK2 ? ' • HK2' : '';

  return {
    stage: currentStage,
    isWilted,
    stageTitle: isWilted ? `${stageInfo.title}${semesterSuffix} (Cần chăm sóc)` : `${stageInfo.title}${semesterSuffix}`,
    stageDesc: isWilted ? stageInfo.wiltedDesc : stageInfo.desc,
    badgeColor: isWilted
      ? 'text-amber-900 bg-amber-100 border border-amber-300'
      : stageInfo.badgeColor,
    passedWeeksCount: passedCount,
    totalSubmissions: sorted.length,
  };
}

/**
 * Convenient helper to get student's flower progress respecting their semester reset state
 */
export function getStudentSemesterFlowerProgress(
  student: { id: string; semester2Reset?: boolean; activeSemester?: 1 | 2; semester2StartWeek?: number } | undefined,
  allSubmissions: QuizSubmission[],
  semesterOverride?: 1 | 2
): FlowerProgressResult {
  if (!student) {
    return calculateStudentFlowerProgress([]);
  }

  const studentSubs = allSubmissions.filter(s => s.studentId === student.id);
  const activeSem: 1 | 2 = semesterOverride ?? (student.activeSemester ?? (student.semester2Reset ? 2 : 1));

  return calculateStudentFlowerProgress(studentSubs, {
    semester: activeSem,
    isSemester2Reset: !!student.semester2Reset,
    startWeek: student.semester2StartWeek || 19,
  });
}

