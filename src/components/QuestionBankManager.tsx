import React, { useMemo, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  FileUp,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { GameId, Question, QuestionPack } from '../types';

interface QuestionBankManagerProps {
  packs: QuestionPack[];
  onSavePacks: (packs: QuestionPack[]) => void;
  onLaunchGameWithPack: (gameId: GameId, packId: string) => void;
  openCreateInitially?: boolean;
  onHandledCreateTrigger?: () => void;
}

const SUBJECTS = [
  'Tất cả',
  'Toán học',
  'Ngữ văn',
  'Tiếng Anh',
  'Khoa học tự nhiên',
  'Lịch sử & Địa lí',
  'Tin học',
  'Tổng hợp',
];

function createEmptyQuestion(): Question {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    prompt: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
  };
}

export const QuestionBankManager: React.FC<QuestionBankManagerProps> = ({
  packs,
  onSavePacks,
  onLaunchGameWithPack,
  openCreateInitially,
  onHandledCreateTrigger,
}) => {
  const [subjectFilter, setSubjectFilter] = useState('Tất cả');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPack, setEditingPack] = useState<QuestionPack | null>(() => {
    if (openCreateInitially) {
      return {
        id: `pack-${Date.now()}`,
        title: 'Bộ câu hỏi mới',
        subject: 'Tổng hợp',
        grade: 'Lớp 5',
        updatedAt: new Date().toISOString().slice(0, 10),
        questions: [createEmptyQuestion()],
      };
    }
    return null;
  });
  const [bulkText, setBulkText] = useState('');
  const [showBulkBox, setShowBulkBox] = useState(false);

  React.useEffect(() => {
    if (openCreateInitially) {
      setEditingPack({
        id: `pack-${Date.now()}`,
        title: 'Bộ câu hỏi mới',
        subject: 'Tổng hợp',
        grade: 'Lớp 5',
        updatedAt: new Date().toISOString().slice(0, 10),
        questions: [createEmptyQuestion()],
      });
      onHandledCreateTrigger?.();
    }
  }, [openCreateInitially, onHandledCreateTrigger]);

  const filteredPacks = useMemo(() => {
    return packs.filter((p) => {
      const matchSubject = subjectFilter === 'Tất cả' || p.subject === subjectFilter;
      const matchQuery =
        !searchTerm.trim() ||
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.subject.toLowerCase().includes(searchTerm.toLowerCase());
      return matchSubject && matchQuery;
    });
  }, [packs, subjectFilter, searchTerm]);

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPack) return;
    const cleanedQuestions = editingPack.questions.filter(
      (q) => q.prompt.trim() && q.options.some((o) => o.trim())
    );
    if (cleanedQuestions.length === 0) return;

    const updatedPack: QuestionPack = {
      ...editingPack,
      title: editingPack.title.trim() || 'Bộ câu hỏi chưa đặt tên',
      updatedAt: new Date().toISOString().slice(0, 10),
      questions: cleanedQuestions.map((q) => ({
        ...q,
        prompt: q.prompt.trim(),
        options: [
          q.options[0].trim() || 'Đáp án A',
          q.options[1].trim() || 'Đáp án B',
          q.options[2].trim() || 'Đáp án C',
          q.options[3].trim() || 'Đáp án D',
        ] as [string, string, string, string],
      })),
    };

    const exists = packs.some((p) => p.id === updatedPack.id);
    const nextPacks = exists
      ? packs.map((p) => (p.id === updatedPack.id ? updatedPack : p))
      : [updatedPack, ...packs];

    onSavePacks(nextPacks);
    setEditingPack(null);
    setShowBulkBox(false);
    setBulkText('');
  };

  const handleDuplicate = (pack: QuestionPack) => {
    const copy: QuestionPack = {
      ...pack,
      id: `pack-${Date.now()}`,
      title: `${pack.title} (Bản sao)`,
      isBuiltin: false,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onSavePacks([copy, ...packs]);
  };

  const handleDelete = (id: string) => {
    if (packs.length <= 1) return;
    onSavePacks(packs.filter((p) => p.id !== id));
  };

  const handleExportPack = (pack: QuestionPack) => {
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pack.title.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.questions)) {
          const imported: QuestionPack = {
            id: `pack-${Date.now()}`,
            title: String(parsed.title || file.name.replace('.json', '')),
            subject: String(parsed.subject || 'Tổng hợp'),
            grade: String(parsed.grade || 'Phổ thông'),
            updatedAt: new Date().toISOString().slice(0, 10),
            questions: parsed.questions,
          };
          onSavePacks([imported, ...packs]);
        }
      } catch {
        // ignore malformed file
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const applyBulkPaste = () => {
    if (!editingPack || !bulkText.trim()) return;
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const parsedQuestions: Question[] = [];
    for (const line of lines) {
      const parts = line.split('|').map((s) => s.trim());
      if (parts.length >= 5) {
        const ansLetter = (parts[5] || 'A').toUpperCase();
        const mapIdx: Record<string, 0 | 1 | 2 | 3> = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        parsedQuestions.push({
          id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          prompt: parts[0],
          options: [parts[1], parts[2], parts[3], parts[4]],
          correctIndex: mapIdx[ansLetter] ?? 0,
          explanation: parts[6] || '',
        });
      }
    }
    if (parsedQuestions.length > 0) {
      setEditingPack({
        ...editingPack,
        questions: [
          ...editingPack.questions.filter((q) => q.prompt.trim().length > 0),
          ...parsedQuestions,
        ],
      });
      setBulkText('');
      setShowBulkBox(false);
    }
  };

  if (editingPack) {
    return (
      <form
        onSubmit={handleSaveEditor}
        className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Biên soạn bộ câu hỏi</h2>
            <p className="text-sm text-slate-500">
              Dùng chung cho Vòng quay, Đua vịt, Kéo co, Hộp quà và Rung chuông vàng.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEditingPack(null)}
              className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              Lưu bộ câu hỏi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">Tên bộ câu hỏi</span>
            <input
              type="text"
              required
              value={editingPack.title}
              onChange={(e) => setEditingPack({ ...editingPack, title: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:border-sky-500 outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">Môn học</span>
            <select
              value={editingPack.subject}
              onChange={(e) => setEditingPack({ ...editingPack, subject: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 bg-white outline-none"
            >
              {SUBJECTS.filter((s) => s !== 'Tất cả').map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">Khối lớp</span>
            <input
              type="text"
              value={editingPack.grade}
              onChange={(e) => setEditingPack({ ...editingPack, grade: e.target.value })}
              placeholder="Ví dụ: Lớp 5, THCS"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:border-sky-500 outline-none"
            />
          </label>
        </div>

        {/* Quick Bulk Paste Toggle */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-slate-900">Nhập nhanh nhiều câu hỏi cùng lúc</p>
              <p className="text-xs text-slate-500">
                Mỗi dòng theo mẫu: Câu hỏi | Đáp án A | Đáp án B | Đáp án C | Đáp án D | A (hoặc B/C/D)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBulkBox((v) => !v)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              {showBulkBox ? 'Đóng khung nhập nhanh' : 'Mở khung nhập nhanh'}
            </button>
          </div>
          {showBulkBox && (
            <div className="space-y-2.5">
              <textarea
                rows={4}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder="Thủ đô của Việt Nam là thành phố nào? | TP.HCM | Đà Nẵng | Hà Nội | Cần Thơ | C"
                className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg border border-slate-200 bg-white outline-none"
              />
              <button
                type="button"
                onClick={applyBulkPaste}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
              >
                Thêm vào danh sách câu hỏi
              </button>
            </div>
          )}
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {editingPack.questions.map((q, qIdx) => (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-500 font-mono tabular-nums">
                  Câu {qIdx + 1}
                </span>
                {editingPack.questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPack({
                        ...editingPack,
                        questions: editingPack.questions.filter((item) => item.id !== q.id),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa câu</span>
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                placeholder="Nhập nội dung câu hỏi..."
                value={q.prompt}
                onChange={(e) =>
                  setEditingPack({
                    ...editingPack,
                    questions: editingPack.questions.map((item) =>
                      item.id === q.id ? { ...item, prompt: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-200 focus:border-sky-500 outline-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => (
                  <div key={optIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctIndex === optIdx}
                      onChange={() =>
                        setEditingPack({
                          ...editingPack,
                          questions: editingPack.questions.map((item) =>
                            item.id === q.id
                              ? { ...item, correctIndex: optIdx as 0 | 1 | 2 | 3 }
                              : item
                          ),
                        })
                      }
                      title="Chọn làm đáp án đúng"
                      className="text-sky-600 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-500 w-4">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <input
                      type="text"
                      required
                      placeholder={`Đáp án ${String.fromCharCode(65 + optIdx)}`}
                      value={opt}
                      onChange={(e) => {
                        const nextOpts = [...q.options] as [string, string, string, string];
                        nextOpts[optIdx] = e.target.value;
                        setEditingPack({
                          ...editingPack,
                          questions: editingPack.questions.map((item) =>
                            item.id === q.id ? { ...item, options: nextOpts } : item
                          ),
                        });
                      }}
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-sky-500 outline-none"
                    />
                  </div>
                ))}
              </div>

              <input
                type="text"
                placeholder="Giải thích ngắn (tùy chọn)..."
                value={q.explanation || ''}
                onChange={(e) =>
                  setEditingPack({
                    ...editingPack,
                    questions: editingPack.questions.map((item) =>
                      item.id === q.id ? { ...item, explanation: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 outline-none"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setEditingPack({
                ...editingPack,
                questions: [...editingPack.questions, createEmptyQuestion()],
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-dashed border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm câu hỏi mới</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Ngân hàng câu hỏi lớp học
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Quản lý các bộ câu hỏi theo môn học, nhập nhanh từ văn bản hoặc xuất tệp để dùng lại.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer">
            <FileUp className="w-3.5 h-3.5" />
            <span>Nhập tệp JSON</span>
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() =>
              setEditingPack({
                id: `pack-${Date.now()}`,
                title: 'Bộ câu hỏi mới',
                subject: 'Tổng hợp',
                grade: 'Lớp 5',
                updatedAt: new Date().toISOString().slice(0, 10),
                questions: [createEmptyQuestion()],
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo bộ câu hỏi</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {SUBJECTS.slice(0, 6).map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                subjectFilter === subj
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm bộ câu hỏi..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-white outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* Pack Cards Grid (Zero-Pill Metadata) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredPacks.map((pack) => (
          <div
            key={pack.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span className="font-semibold text-sky-700">{pack.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{pack.grade}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{pack.questions.length} câu hỏi</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{pack.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">
                Ví dụ: {pack.questions[0]?.prompt || 'Chưa có câu hỏi'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onLaunchGameWithPack('golden-bell', pack.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Chơi Rung Chuông Vàng</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchGameWithPack('mystery-box', pack.id)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hộp quà
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditingPack(pack)}
                  title="Chỉnh sửa"
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicate(pack)}
                  title="Nhân bản"
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleExportPack(pack)}
                  title="Tải xuống JSON"
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
                {packs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(pack.id)}
                    title="Xóa bộ câu hỏi"
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
