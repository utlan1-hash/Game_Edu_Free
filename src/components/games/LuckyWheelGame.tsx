import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Trophy, UserCheck, XCircle } from 'lucide-react';
import { ClassRoster, Question, QuestionPack } from '../../types';
import { soundFX } from '../../utils/sound';

interface LuckyWheelGameProps {
  roster: ClassRoster;
  pack: QuestionPack;
  projectorDark: boolean;
  onAwardStudent: (studentId: string, delta: number) => void;
}

const SLICE_PALETTE = [
  '#0284C7',
  '#059669',
  '#D97706',
  '#E11D48',
  '#4F46E5',
  '#0D9488',
  '#EA580C',
  '#2563EB',
];

const DEFAULT_REWARD_ITEMS = [
  '+10 điểm thi đua',
  'Trả lời 1 câu hỏi',
  'Ngôi sao may mắn',
  'Chọn 1 bạn hỗ trợ',
  '+20 điểm thưởng',
  'Hát 1 câu vui',
  'Miễn 1 bài tập nhỏ',
  'Cộng 5 điểm cho tổ',
];

export const LuckyWheelGame: React.FC<LuckyWheelGameProps> = ({
  roster,
  pack,
  projectorDark,
  onAwardStudent,
}) => {
  const [sourceMode, setSourceMode] = useState<'students' | 'custom'>('students');
  const [customText, setCustomText] = useState(DEFAULT_REWARD_ITEMS.join('\n'));
  const [hiddenStudentIds, setHiddenStudentIds] = useState<string[]>([]);
  const [removeAfterSpin, setRemoveAfterSpin] = useState(true);
  const [askQuestionAfterSpin, setAskQuestionAfterSpin] = useState(true);

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<{ label: string; studentId?: string } | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [history, setHistory] = useState<string[]>([]);

  const rafRef = useRef<number | null>(null);
  const rotationRef = useRef(0);

  const wheelItems = useMemo<Array<{ id: string; label: string; studentId?: string }>>(() => {
    if (sourceMode === 'students') {
      const visible = roster.students.filter((s) => !hiddenStudentIds.includes(s.id));
      return visible.map((s) => ({ id: s.id, label: s.name, studentId: s.id }));
    }
    const lines = customText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return lines.map((label, idx) => ({ id: `c-${idx}`, label }));
  }, [sourceMode, roster.students, hiddenStudentIds, customText]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const spinWheel = () => {
    if (spinning || wheelItems.length < 2) return;
    setWinner(null);
    setActiveQuestion(null);
    setSelectedOption(null);
    setSpinning(true);

    const startRot = rotationRef.current;
    const extraSpins = 5 + Math.floor(Math.random() * 3);
    const randomOffset = Math.random() * 360;
    const targetRot = startRot + extraSpins * 360 + randomOffset;
    const duration = 4200;
    const startTime = performance.now();
    const sliceAngle = 360 / wheelItems.length;
    let lastTickIndex = Math.floor(startRot / sliceAngle);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease out
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startRot + (targetRot - startRot) * eased;
      rotationRef.current = current;
      setRotation(current);

      const currentTickIndex = Math.floor(current / sliceAngle);
      if (currentTickIndex !== lastTickIndex) {
        lastTickIndex = currentTickIndex;
        soundFX.playTick(560 + (1 - t) * 260);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setSpinning(false);
        // Pointer is at top (-90 deg in SVG coordinates where slice 0 starts at -90 deg)
        const normalized = ((current % 360) + 360) % 360;
        const pointerAngle = (360 - normalized) % 360;
        const winIdx = Math.floor(pointerAngle / sliceAngle) % wheelItems.length;
        const picked = wheelItems[winIdx];

        setWinner({ label: picked.label, studentId: picked.studentId });
        setHistory((prev) => [picked.label, ...prev].slice(0, 8));
        soundFX.playWin();

        if (sourceMode === 'students' && removeAfterSpin && picked.studentId) {
          const pickedId = picked.studentId;
          setTimeout(() => {
            setHiddenStudentIds((prev) => (prev.includes(pickedId) ? prev : [...prev, pickedId]));
          }, 400);
        }

        if (askQuestionAfterSpin && pack.questions.length > 0) {
          const q = pack.questions[questionIndex % pack.questions.length];
          setQuestionIndex((i) => i + 1);
          setActiveQuestion(q);
        }
      }
    };

    rafRef.current = requestAnimationFrame(animate);
  };

  const handleAnswerOption = (idx: number) => {
    if (selectedOption !== null || !activeQuestion) return;
    setSelectedOption(idx);
    const isRight = idx === activeQuestion.correctIndex;
    if (isRight) {
      soundFX.playCorrect();
      if (winner?.studentId) {
        onAwardStudent(winner.studentId, 10);
      }
    } else {
      soundFX.playWrong();
    }
  };

  const resetHiddenStudents = () => {
    setHiddenStudentIds([]);
    setWinner(null);
    setActiveQuestion(null);
  };

  // Build SVG slices
  const renderSlices = () => {
    const n = wheelItems.length;
    if (n === 0) return null;
    const cx = 220;
    const cy = 220;
    const r = 200;
    const sliceDeg = 360 / n;

    return wheelItems.map((item, i) => {
      const startAngleDeg = -90 + i * sliceDeg;
      const endAngleDeg = startAngleDeg + sliceDeg;
      const startRad = (startAngleDeg * Math.PI) / 180;
      const endRad = (endAngleDeg * Math.PI) / 180;
      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);
      const largeArc = sliceDeg > 180 ? 1 : 0;
      const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

      const midAngleDeg = startAngleDeg + sliceDeg / 2;
      const textRadius = r * 0.63;
      const textRad = (midAngleDeg * Math.PI) / 180;
      const tx = cx + textRadius * Math.cos(textRad);
      const ty = cy + textRadius * Math.sin(textRad);
      const fill = SLICE_PALETTE[i % SLICE_PALETTE.length];

      const shortLabel =
        item.label.length > 16 ? item.label.slice(0, 15).trim() + '…' : item.label;

      return (
        <g key={item.id}>
          <path d={pathData} fill={fill} stroke="#FFFFFF" strokeWidth={2.5} />
          <text
            x={tx}
            y={ty}
            fill="#FFFFFF"
            fontSize={n > 12 ? 11 : n > 8 ? 12.5 : 14}
            fontWeight="700"
            textAnchor="middle"
            dominantBaseline="middle"
            transform={`rotate(${midAngleDeg}, ${tx}, ${ty})`}
          >
            {shortLabel}
          </text>
        </g>
      );
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Interactive Wheel Stage */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div className="relative flex flex-col items-center justify-center w-full max-w-[460px] py-2">
          {/* Top Pointer */}
          <div className="relative z-20 -mb-4">
            <svg width="38" height="42" viewBox="0 0 38 42" fill="none">
              <path
                d="M19 40L3 8C1.8 5.2 3.8 2 6.8 2H31.2C34.2 2 36.2 5.2 35 8L19 40Z"
                fill="#F59E0B"
                stroke="#0F172A"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          {/* Wheel SVG */}
          <div className="relative w-full aspect-square max-w-[430px]">
            {wheelItems.length < 2 ? (
              <div
                className={`w-full h-full rounded-full border-2 border-dashed flex flex-col items-center justify-center p-8 text-center ${
                  projectorDark ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-600'
                }`}
              >
                <p className="text-base font-semibold mb-3">
                  Đã quay hết danh sách học sinh trong lượt này
                </p>
                <button
                  type="button"
                  onClick={resetHiddenStudents}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Khôi phục danh sách lớp</span>
                </button>
              </div>
            ) : (
              <svg
                viewBox="0 0 440 440"
                className="w-full h-full drop-shadow-sm"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  willChange: 'transform',
                }}
              >
                <circle cx="220" cy="220" r="208" fill="#1E293B" />
                {renderSlices()}
                <circle cx="220" cy="220" r="30" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
                <circle cx="220" cy="220" r="10" fill="#0284C7" />
              </svg>
            )}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              disabled={spinning || wheelItems.length < 2}
              onClick={spinWheel}
              className="px-8 py-3.5 text-base font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {spinning ? 'Đang quay...' : 'Quay ngay'}
            </button>
            {sourceMode === 'students' && hiddenStudentIds.length > 0 && (
              <button
                type="button"
                onClick={resetHiddenStudents}
                className={`inline-flex items-center gap-2 px-4 py-3.5 text-sm font-semibold rounded-xl border transition-colors cursor-pointer ${
                  projectorDark
                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Đặt lại ({hiddenStudentIds.length})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right: Result, Question Popup & Settings */}
      <div className="lg:col-span-5 space-y-5">
        {/* Winner Banner */}
        {winner && (
          <div
            className={`rounded-xl border p-5 ${
              projectorDark
                ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-100'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 mb-1">
              <Trophy className="w-4 h-4" />
              <span>Kết quả lượt quay</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-2xl font-bold tracking-tight">{winner.label}</p>
              {winner.studentId && (
                <button
                  type="button"
                  onClick={() => {
                    onAwardStudent(winner.studentId!, 10);
                    soundFX.playCorrect();
                  }}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  +10 điểm
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Question Card after Spin */}
        {activeQuestion && (
          <div
            className={`rounded-xl border p-5 space-y-4 ${
              projectorDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
                <Sparkles className="w-3.5 h-3.5" />
                Câu hỏi thử thách
              </span>
              <span className="text-xs text-slate-500 tabular-nums">{pack.subject}</span>
            </div>
            <p className="text-base font-bold leading-snug">{activeQuestion.prompt}</p>
            <div className="grid grid-cols-1 gap-2">
              {activeQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === activeQuestion.correctIndex;
                const revealed = selectedOption !== null;
                let btnStyle = projectorDark
                  ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-500'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-sky-500';
                if (revealed) {
                  if (isCorrect) {
                    btnStyle = 'border-emerald-600 bg-emerald-600 text-white';
                  } else if (isSelected && !isCorrect) {
                    btnStyle = 'border-rose-600 bg-rose-600 text-white';
                  } else {
                    btnStyle = projectorDark
                      ? 'border-slate-800 bg-slate-900/50 text-slate-500'
                      : 'border-slate-200 bg-slate-100 text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleAnswerOption(idx)}
                    className={`flex items-center justify-between gap-3 w-full text-left px-3.5 py-2.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${btnStyle}`}
                  >
                    <span>
                      <strong className="mr-2">{String.fromCharCode(65 + idx)}.</strong>
                      {opt}
                    </span>
                    {revealed && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {revealed && isSelected && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
            {selectedOption !== null && activeQuestion.explanation && (
              <p
                className={`text-xs leading-relaxed pt-2 border-t ${
                  projectorDark ? 'border-slate-700 text-slate-300' : 'border-slate-200 text-slate-600'
                }`}
              >
                <strong>Giải thích:</strong> {activeQuestion.explanation}
              </p>
            )}
          </div>
        )}

        {/* Configuration Panel */}
        <div
          className={`rounded-xl border p-5 space-y-4 ${
            projectorDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setSourceMode('students')}
              className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                sourceMode === 'students'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Theo danh sách lớp
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('custom')}
              className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                sourceMode === 'custom'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Chủ đề / Phần thưởng
            </button>
          </div>

          {sourceMode === 'students' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">
                  Còn lại {wheelItems.length} / {roster.students.length} học sinh
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <UserCheck className="w-3.5 h-3.5" />
                  {roster.name}
                </span>
              </div>
              <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeAfterSpin}
                  onChange={(e) => setRemoveAfterSpin(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600"
                />
                <span>Ẩn tên học sinh sau khi đã quay trúng</span>
              </label>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="block text-xs font-medium">
                Danh sách ô quay (mỗi dòng 1 mục):
              </label>
              <textarea
                rows={5}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border outline-none ${
                  projectorDark
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </div>
          )}

          <label className="flex items-center gap-2.5 text-xs cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={askQuestionAfterSpin}
              onChange={(e) => setAskQuestionAfterSpin(e.target.checked)}
              className="rounded border-slate-300 text-sky-600"
            />
            <span>Tự động mở câu hỏi trắc nghiệm sau khi quay</span>
          </label>

          {history.length > 0 && (
            <div
              className={`pt-3 border-t text-xs ${
                projectorDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
              }`}
            >
              <span className="font-semibold">Lượt gần nhất: </span>
              <span>{history.join(' · ')}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
