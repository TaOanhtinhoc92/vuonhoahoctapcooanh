import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel, FileState } from '@google/genai';
import mammoth from 'mammoth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface CachedBookDocument {
  id: string;
  fileName: string;
  mimeType: string;
  text: string;
  createdAt: number;
}

const BOOK_DOC_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const bookDocumentStore = new Map<string, CachedBookDocument>();

function pruneExpiredBookDocuments() {
  const now = Date.now();
  for (const [key, doc] of bookDocumentStore.entries()) {
    if (now - doc.createdAt > BOOK_DOC_TTL_MS) {
      bookDocumentStore.delete(key);
    }
  }
}

export interface BookRefPayload {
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

interface GenerateQuizRequestBody {
  lessonTitle?: string;
  lessonDescription?: string;
  grade?: number;
  subject?: string;
  week?: number;
  questionCount?: number;
  difficulty?: 'easy' | 'medium' | 'mixed';
  extraPrompt?: string;
  bookText?: string;
  bookRef?: BookRefPayload | null;
  bookFile?: {
    name: string;
    mimeType: string;
    base64Data: string;
  } | null;
}

interface GeneratedQuestionItem {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

function getSafeDifficultyGuide(difficulty: string): string {
  switch (difficulty) {
    case 'easy':
      return 'Mức độ Cơ bản (Nhận biết): Câu hỏi ngắn gọn, trực quan, dễ nhớ, giúp học sinh nắm chắc kiến thức nền tảng của bài.';
    case 'medium':
      return 'Mức độ Thông hiểu & Vận dụng: Kết hợp câu hỏi hiểu bản chất và tình huống thực hành gần gũi với học sinh tiểu học.';
    default:
      return 'Mức độ Kết hợp hài hòa: Khoảng 50% câu Nhận biết, 30% câu Thông hiểu và 20% câu Vận dụng tình huống thực tế phù hợp lứa tuổi.';
  }
}

function normalizeVietnameseText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const STOP_WORDS = new Set([
  'bai',
  'hoc',
  'tuan',
  'chu',
  'de',
  'phan',
  'cua',
  'va',
  'voi',
  'cac',
  'nhung',
  'cho',
  'trong',
  'lam',
  'quen',
  've',
  'tim',
  'hieu',
  'thuc',
  'hanh',
  'mon',
  'khoi',
  'lop',
]);

/**
 * Extracts the table of contents plus the most relevant textbook sections
 * matching the lesson title/description/week for very long Word/Text files.
 */
function extractRelevantBookSections(
  fullText: string,
  lessonTitle: string,
  lessonDescription: string,
  week: number
): string {
  const MAX_RETURN_CHARS = 48000;
  if (fullText.length <= MAX_RETURN_CHARS) {
    return fullText;
  }

  const tocSlice = fullText.slice(0, 5000);
  const body = fullText.slice(5000);

  const normalizedTitle = normalizeVietnameseText(
    lessonTitle.replace(/^bài\s*\d+\s*[:.\-]?\s*/i, '').trim()
  );
  const fullNormalizedTitle = normalizeVietnameseText(lessonTitle);
  const normalizedDesc = normalizeVietnameseText(lessonDescription);

  const rawKeywords = `${normalizedTitle} ${normalizedDesc}`
    .split(/[^a-z0-9]+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
  const keywords = Array.from(new Set(rawKeywords));

  // Build overlapping chunks of ~7000 chars with 1500 overlap
  const CHUNK_SIZE = 7000;
  const STEP = 5500;
  const chunks: Array<{ index: number; text: string; score: number }> = [];

  for (let start = 0, idx = 0; start < body.length; start += STEP, idx++) {
    const chunkText = body.slice(start, start + CHUNK_SIZE);
    const normChunk = normalizeVietnameseText(chunkText);

    let score = 0;
    if (normalizedTitle.length >= 4 && normChunk.includes(normalizedTitle)) {
      score += 50;
    }
    if (fullNormalizedTitle.length >= 4 && normChunk.includes(fullNormalizedTitle)) {
      score += 40;
    }
    const lessonMarkerRegex = new RegExp(`(bai|tuan)\\s*0?${week}\\b`, 'i');
    if (lessonMarkerRegex.test(normChunk)) {
      score += 20;
    }

    for (const kw of keywords) {
      if (normChunk.includes(kw)) {
        score += kw.length >= 4 ? 5 : 2;
      }
    }

    chunks.push({ index: idx, text: chunkText, score });
  }

  // Select top 5 highest-scoring chunks, sorted back in original reading order
  const selected = [...chunks]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .sort((a, b) => a.index - b.index);

  const combinedSections = selected
    .map(c => `--- [Đoạn trích tài liệu #${c.index + 1}] ---\n${c.text}`)
    .join('\n\n');

  return `--- [Phần đầu / Mục lục tài liệu] ---\n${tocSlice}\n\n${combinedSections}`.slice(
    0,
    MAX_RETURN_CHARS
  );
}

function isRetryableGeminiError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('500') ||
    msg.includes('unavailable') ||
    msg.includes('resource_exhausted') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('fetch failed')
  );
}

async function withGeminiRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === maxRetries || !isRetryableGeminiError(err)) {
        throw err;
      }
      const baseDelay = 1500 * Math.pow(2, attempt); // 1.5s, 3s, 6s
      const jitter = Math.floor(Math.random() * 500);
      await new Promise(resolve => setTimeout(resolve, baseDelay + jitter));
    }
  }
  throw lastError;
}

async function waitForGeminiFileActive(geminiFileName: string, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const fileInfo = await withGeminiRetry(() => ai.files.get({ name: geminiFileName }), 2);
    if (fileInfo.state === FileState.ACTIVE || !fileInfo.state) {
      return fileInfo;
    }
    if (fileInfo.state === FileState.FAILED) {
      throw new Error('Gemini không thể xử lý file PDF này. Vui lòng kiểm tra file không bị hỏng hoặc khóa mật khẩu.');
    }
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  throw new Error('Quá thời gian xử lý file PDF dung lượng lớn. Vui lòng thử lại sau ít phút.');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Binary upload endpoint for large PDF/DOCX/Image textbook files (up to 55MB)
  app.post(
    '/api/ai/upload-book',
    express.raw({ type: '*/*', limit: '55mb' }),
    async (req, res) => {
      try {
        if (!process.env.GEMINI_API_KEY) {
          res.status(500).json({
            error:
              'Chưa cấu hình khóa GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
          });
          return;
        }

        const buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (buffer.length === 0) {
          res.status(400).json({ error: 'File tải lên đang bị rỗng.' });
          return;
        }
        if (buffer.length > 50 * 1024 * 1024) {
          res.status(400).json({
            error: 'File sách vượt quá giới hạn tối đa 50MB. Cô giáo vui lòng chọn file nhỏ hơn nhé.',
          });
          return;
        }

        const rawNameHeader = String(req.headers['x-file-name'] || 'sach_giao_khoa.pdf');
        let fileName = rawNameHeader;
        try {
          fileName = decodeURIComponent(rawNameHeader);
        } catch {
          // keep raw header
        }
        const rawMime = String(req.headers['x-mime-type'] || req.headers['content-type'] || '').toLowerCase();
        const fileNameLower = fileName.toLowerCase();

        // Determine handling path
        if (rawMime === 'application/pdf' || fileNameLower.endsWith('.pdf')) {
          const safeMime = 'application/pdf';
          const blob = new Blob([new Uint8Array(buffer)], { type: safeMime });
          const uploaded = await withGeminiRetry(
            () =>
              ai.files.upload({
                file: blob,
                config: {
                  mimeType: safeMime,
                  displayName: fileName.replace(/[^\w\s.-]/g, '_').slice(0, 100) || 'textbook.pdf',
                },
              }),
            2
          );

          const activeFile = uploaded.name
            ? await waitForGeminiFileActive(uploaded.name)
            : uploaded;

          if (!activeFile.uri) {
            throw new Error('Không nhận được địa chỉ tệp từ hệ thống AI.');
          }

          const bookRef: BookRefPayload = {
            id: activeFile.name || `gf_${Date.now()}`,
            mode: 'gemini_file',
            fileUri: activeFile.uri,
            geminiFileName: activeFile.name,
            mimeType: activeFile.mimeType || safeMime,
            fileName,
            size: buffer.length,
            expiresAt: activeFile.expirationTime,
          };

          res.json({ bookRef });
          return;
        }

        if (
          rawMime.startsWith('image/') ||
          /\.(png|jpg|jpeg|webp|gif)$/.test(fileNameLower)
        ) {
          const safeMime = rawMime.startsWith('image/')
            ? rawMime
            : fileNameLower.endsWith('.png')
            ? 'image/png'
            : fileNameLower.endsWith('.webp')
            ? 'image/webp'
            : 'image/jpeg';

          const blob = new Blob([new Uint8Array(buffer)], { type: safeMime });
          const uploaded = await withGeminiRetry(
            () =>
              ai.files.upload({
                file: blob,
                config: {
                  mimeType: safeMime,
                  displayName: fileName.replace(/[^\w\s.-]/g, '_').slice(0, 100) || 'book_page',
                },
              }),
            2
          );

          const activeFile = uploaded.name
            ? await waitForGeminiFileActive(uploaded.name)
            : uploaded;

          if (!activeFile.uri) {
            throw new Error('Không nhận được địa chỉ ảnh từ hệ thống AI.');
          }

          const bookRef: BookRefPayload = {
            id: activeFile.name || `gf_img_${Date.now()}`,
            mode: 'gemini_file',
            fileUri: activeFile.uri,
            geminiFileName: activeFile.name,
            mimeType: activeFile.mimeType || safeMime,
            fileName,
            size: buffer.length,
            expiresAt: activeFile.expirationTime,
          };

          res.json({ bookRef });
          return;
        }

        if (
          rawMime ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          fileNameLower.endsWith('.docx')
        ) {
          const result = await mammoth.extractRawText({ buffer });
          const extractedText = (result.value || '').trim();
          if (!extractedText) {
            res.status(400).json({
              error:
                'Không đọc được nội dung chữ từ file Word (.docx). Nếu file chỉ chứa ảnh chụp trang sách, cô giáo vui lòng lưu sang PDF rồi tải lên nhé.',
            });
            return;
          }

          pruneExpiredBookDocuments();
          const docId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          bookDocumentStore.set(docId, {
            id: docId,
            fileName,
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            text: extractedText,
            createdAt: Date.now(),
          });

          const bookRef: BookRefPayload = {
            id: docId,
            mode: 'extracted_text',
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            fileName,
            size: buffer.length,
            charCount: extractedText.length,
          };

          res.json({ bookRef });
          return;
        }

        if (rawMime.startsWith('text/') || /\.(txt|md|csv|json)$/.test(fileNameLower)) {
          const extractedText = buffer.toString('utf-8').trim();
          if (!extractedText) {
            res.status(400).json({ error: 'File văn bản không có nội dung.' });
            return;
          }

          pruneExpiredBookDocuments();
          const docId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          bookDocumentStore.set(docId, {
            id: docId,
            fileName,
            mimeType: rawMime || 'text/plain',
            text: extractedText,
            createdAt: Date.now(),
          });

          const bookRef: BookRefPayload = {
            id: docId,
            mode: 'extracted_text',
            mimeType: rawMime || 'text/plain',
            fileName,
            size: buffer.length,
            charCount: extractedText.length,
          };

          res.json({ bookRef });
          return;
        }

        res.status(400).json({
          error: `Định dạng file "${fileName}" chưa được hỗ trợ. Vui lòng dùng file PDF (.pdf), Word (.docx), ảnh trang sách (.png/.jpg) hoặc văn bản (.txt).`,
        });
      } catch (error: unknown) {
        console.error('[AI Upload Book Error]:', error);
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403')) {
          res.status(403).json({
            error: 'Khóa Gemini API chưa hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra trong mục Settings > Secrets.',
          });
          return;
        }
        res.status(500).json({
          error: `Không thể xử lý file sách tải lên lúc này: ${message}`,
        });
      }
    }
  );

  // Support standard JSON API routes
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/generate-quiz', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            'Chưa cấu hình khóa GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
        });
        return;
      }

      const body = (req.body || {}) as GenerateQuizRequestBody;
      const lessonTitle = (body.lessonTitle || '').trim();
      const lessonDescription = (body.lessonDescription || '').trim();
      const grade = Number(body.grade) || 3;
      const subject = (body.subject || 'Tin học').trim();
      const week = Number(body.week) || 1;
      const questionCount = Math.min(30, Math.max(1, Number(body.questionCount) || 10));
      const difficulty = body.difficulty || 'mixed';
      const extraPrompt = (body.extraPrompt || '').trim();
      const bookText = (body.bookText || '').trim();
      const bookRef = body.bookRef || null;
      const bookFile = body.bookFile || null;

      if (!lessonTitle && !bookRef && !bookFile && !bookText) {
        res.status(400).json({
          error: 'Vui lòng nhập tên bài học hoặc tải lên file sách / nội dung bài học để AI soạn bài.',
        });
        return;
      }

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
        | { fileData: { fileUri: string; mimeType: string } }
      > = [];

      let extractedDocumentText = '';
      let activeBookName = '';
      let hasMultimodalFileAttached = false;

      // Priority 1: Reusable bookRef uploaded via /api/ai/upload-book
      if (bookRef) {
        activeBookName = bookRef.fileName;
        if (bookRef.mode === 'gemini_file' && bookRef.fileUri) {
          parts.push({
            fileData: {
              fileUri: bookRef.fileUri,
              mimeType: bookRef.mimeType || 'application/pdf',
            },
          });
          hasMultimodalFileAttached = true;
        } else if (bookRef.mode === 'extracted_text') {
          const cachedDoc = bookDocumentStore.get(bookRef.id);
          if (!cachedDoc) {
            res.status(410).json({
              code: 'BOOK_REF_EXPIRED',
              error:
                'Phiên đọc file Word/TXT trên máy chủ đã hết hạn hoặc máy chủ vừa khởi động lại. Cô giáo vui lòng bấm "Tải lại file" để AI đọc lại sách nhé.',
            });
            return;
          }
          extractedDocumentText = extractRelevantBookSections(
            cachedDoc.text,
            lessonTitle,
            lessonDescription,
            week
          );
        }
      } else if (bookFile && bookFile.base64Data) {
        // Fallback compatibility for direct base64 payload
        activeBookName = bookFile.name;
        const fileNameLower = (bookFile.name || '').toLowerCase();
        const mime = (bookFile.mimeType || '').toLowerCase();

        if (mime === 'application/pdf' || fileNameLower.endsWith('.pdf')) {
          parts.push({
            inlineData: {
              mimeType: 'application/pdf',
              data: bookFile.base64Data,
            },
          });
          hasMultimodalFileAttached = true;
        } else if (
          mime.startsWith('image/') ||
          /\.(png|jpg|jpeg|webp|gif)$/.test(fileNameLower)
        ) {
          const safeMime = mime.startsWith('image/')
            ? mime
            : fileNameLower.endsWith('.png')
            ? 'image/png'
            : fileNameLower.endsWith('.webp')
            ? 'image/webp'
            : 'image/jpeg';
          parts.push({
            inlineData: {
              mimeType: safeMime,
              data: bookFile.base64Data,
            },
          });
          hasMultimodalFileAttached = true;
        } else if (
          mime ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          fileNameLower.endsWith('.docx')
        ) {
          const buffer = Buffer.from(bookFile.base64Data, 'base64');
          const result = await mammoth.extractRawText({ buffer });
          const fullTxt = (result.value || '').trim();
          extractedDocumentText = extractRelevantBookSections(
            fullTxt,
            lessonTitle,
            lessonDescription,
            week
          );
        } else if (mime.startsWith('text/') || /\.(txt|md|csv|json)$/.test(fileNameLower)) {
          const fullTxt = Buffer.from(bookFile.base64Data, 'base64').toString('utf-8').trim();
          extractedDocumentText = extractRelevantBookSections(
            fullTxt,
            lessonTitle,
            lessonDescription,
            week
          );
        }
      }

      const promptSections: string[] = [
        `Hãy thực hiện 2 bước sau bằng tiếng Việt:`,
        `Bước 1 (Định vị bài học trong sách): Nếu có file sách giáo khoa hoặc tài liệu đính kèm, hãy kiểm tra mục lục và toàn bộ tài liệu để tìm chính xác chương/chủ đề/bài học tương ứng với Tên bài học "${lessonTitle || `Tuần ${week}`}" (Môn ${subject}, Khối ${grade}). Ghi rõ tên phần/bài/trang sách bạn tìm thấy vào trường "matchedSection". Nếu không có file sách, ghi "Theo chương trình chuẩn môn ${subject} Lớp ${grade} - ${lessonTitle}".`,
        `Bước 2 (Soạn câu hỏi): Soạn đúng ${questionCount} câu hỏi trắc nghiệm khách quan (4 lựa chọn A, B, C, D) bám sát chính xác nội dung kiến thức, thuật ngữ, ví dụ và hoạt động của bài học đó:`,
        `- Môn học: ${subject}`,
        `- Khối lớp: Lớp ${grade} (bậc Tiểu học, Chương trình GDPT 2018)`,
        `- Tuần học: Tuần ${week}`,
        `- Tên bài học: "${lessonTitle || 'Theo nội dung tài liệu đính kèm'}"`,
      ];

      if (lessonDescription) {
        promptSections.push(`- Mô tả / mục tiêu bài học: ${lessonDescription}`);
      }

      promptSections.push(`- Yêu cầu phân hóa: ${getSafeDifficultyGuide(difficulty)}`);

      if (extraPrompt) {
        promptSections.push(`- Ghi chú riêng của giáo viên: ${extraPrompt}`);
      }

      if (extractedDocumentText) {
        promptSections.push(
          `\n=== NỘI DUNG TRÍCH XUẤT TỪ SÁCH (${activeBookName || 'Tài liệu'}) ===\n${extractedDocumentText}`
        );
      }

      if (bookText) {
        promptSections.push(`\n=== NỘI DUNG SÁCH GIÁO VIÊN CUNG CẤP THÊM ===\n${bookText}`);
      }

      if (hasMultimodalFileAttached) {
        promptSections.push(
          `\nLưu ý quan trọng: Giáo viên đã đính kèm toàn bộ tài liệu "${activeBookName}". Bắt buộc phải dò đúng bài học có nội dung khớp với "${lessonTitle}" trong tài liệu đó rồi mới đặt câu hỏi, tránh hỏi nhầm sang bài khác hoặc kiến thức ngoài sách.`
        );
      }

      parts.push({ text: promptSections.join('\n') });

      const systemInstruction = [
        'Bạn là chuyên gia giáo dục Tiểu học tại Việt Nam, am hiểu sâu Chương trình GDPT 2018 và Thông tư 27/2020/TT-BGDĐT.',
        'Nhiệm vụ của bạn là đọc tài liệu sách giáo khoa (kể cả sách PDF nhiều trang), xác định đúng bài học theo Tên bài học giáo viên yêu cầu, rồi soạn câu hỏi trắc nghiệm chính xác, trong sáng, dễ hiểu cho học sinh tiểu học.',
        'Quy tắc bắt buộc:',
        '1. Trường matchedSection phải nêu ngắn gọn bài/mục/trang sách đã đối chiếu được trong tài liệu.',
        '2. Mỗi câu hỏi trong mảng questions có ĐÚNG 4 phương án lựa chọn trong mảng options (tương ứng A, B, C, D).',
        '3. KHÔNG ghi tiền tố "A.", "B.", "C.", "D." vào đầu mỗi phương án trong mảng options.',
        '4. Chỉ có 1 đáp án đúng duy nhất; 3 phương án nhiễu phải hợp lý, không ngô nghê hoặc trùng lặp.',
        '5. Phân bố đều vị trí đáp án đúng (correctIndex từ 0 đến 3) giữa các câu, không dồn toàn bộ vào đáp án A.',
        '6. Phần explanation viết ngắn gọn (1-2 câu), thân thiện, khích lệ để học sinh hiểu vì sao đáp án đó đúng.',
        '7. Trả về đúng số lượng câu hỏi được yêu cầu.',
      ].join('\n');

      const response = await withGeminiRetry(
        () =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: { parts },
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  matchedSection: {
                    type: Type.STRING,
                    description:
                      'Tên bài học, chủ đề hoặc số trang trong file sách đã được AI đối chiếu để ra câu hỏi.',
                  },
                  questions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        prompt: {
                          type: Type.STRING,
                          description:
                            'Nội dung câu hỏi trắc nghiệm rõ ràng, phù hợp học sinh tiểu học.',
                        },
                        options: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description:
                            'Đúng 4 phương án trả lời (không chứa chữ cái A./B./C./D. ở đầu).',
                        },
                        correctIndex: {
                          type: Type.INTEGER,
                          description:
                            'Chỉ số của đáp án đúng trong mảng options: 0 (A), 1 (B), 2 (C), hoặc 3 (D).',
                        },
                        explanation: {
                          type: Type.STRING,
                          description: 'Lời giải thích ngắn gọn, thân thiện cho học sinh.',
                        },
                      },
                      required: ['prompt', 'options', 'correctIndex', 'explanation'],
                    },
                  },
                },
                required: ['matchedSection', 'questions'],
              },
            },
          }),
        3
      );

      const rawText = (response.text ?? '{}').trim();
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.status(502).json({
          error: 'AI trả về định dạng chưa hợp lệ. Cô giáo vui lòng thử lại một lần nữa.',
        });
        return;
      }

      const rawQuestions = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).questions)
        ? ((parsed as Record<string, unknown>).questions as unknown[])
        : [];

      const matchedSection =
        parsed && typeof parsed === 'object' && typeof (parsed as Record<string, unknown>).matchedSection === 'string'
          ? String((parsed as Record<string, unknown>).matchedSection).trim()
          : '';

      if (rawQuestions.length === 0) {
        res.status(502).json({
          error:
            'AI chưa tạo được câu hỏi phù hợp từ dữ liệu này. Vui lòng thử lại hoặc kiểm tra tên bài học có khớp với sách.',
        });
        return;
      }

      const now = Date.now();
      const sanitizedQuestions: GeneratedQuestionItem[] = rawQuestions
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => {
          const rawOpts = Array.isArray(item.options)
            ? item.options.map(o => String(o ?? '').replace(/^[A-Da-d][.):\-]\s*/, '').trim())
            : [];
          const paddedOpts: [string, string, string, string] = [
            rawOpts[0] || 'Phương án A',
            rawOpts[1] || 'Phương án B',
            rawOpts[2] || 'Phương án C',
            rawOpts[3] || 'Phương án D',
          ];
          const rawIdx = Number(item.correctIndex);
          const safeIdx = Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx <= 3 ? rawIdx : 0;

          return {
            id: `q_ai_${now}_${idx}`,
            prompt: String(item.prompt ?? '').trim() || `Câu hỏi số ${idx + 1}`,
            options: paddedOpts,
            correctIndex: safeIdx,
            explanation: String(item.explanation ?? '').trim(),
          };
        })
        .filter(q => q.prompt.length > 0);

      res.json({
        questions: sanitizedQuestions,
        matchedSection,
        model: 'gemini-4-hydrogen',
      });
    } catch (error: unknown) {
      console.error('[AI Generate Quiz Error]:', error);
      const message = error instanceof Error ? error.message : String(error);
      const lower = message.toLowerCase();

      if (lower.includes('permission_denied') || lower.includes('api_key_invalid') || lower.includes('403')) {
        res.status(403).json({
          error:
            'Khóa Gemini API chưa hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra trong mục Settings > Secrets.',
        });
        return;
      }

      if (
        (lower.includes('not_found') || lower.includes('404') || lower.includes('expired')) &&
        lower.includes('file')
      ) {
        res.status(410).json({
          code: 'BOOK_REF_EXPIRED',
          error: 'File sách đã hết thời hạn lưu tạm trên hệ thống AI. Cô giáo vui lòng bấm tải lại file sách nhé.',
        });
        return;
      }

      if (lower.includes('resource_exhausted') || lower.includes('429')) {
        res.status(429).json({
          error:
            'Hệ thống AI đang có nhiều lượt yêu cầu cùng lúc. Đã tự động thử lại nhưng vẫn bận, cô giáo vui lòng đợi vài giây rồi bấm lại nhé.',
        });
        return;
      }

      if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
        res.status(503).json({
          error:
            'Máy chủ AI đang quá tải tạm thời (đã tự động thử lại 3 lần). Cô giáo vui lòng bấm thử lại sau vài giây nhé.',
        });
        return;
      }

      res.status(500).json({
        error: `Không thể tạo câu hỏi từ AI lúc này: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
