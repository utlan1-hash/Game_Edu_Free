import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { QuestionPack } from '../../types';
import { soundFX } from '../../utils/sound';

interface TugOfWarGameProps {
  pack: QuestionPack;
  projectorDark: boolean;
}

export const TugOfWarGame: React.FC<TugOfWarGameProps> = ({ pack, projectorDark }) => {
  const [blueName, setBlueName] = useState('Đội Xanh');
  const [redName, setRedName] = useState('Đội Đỏ');
  const [winThreshold, setWinThreshold] = useState(5);
  // position: negative => Blue leads, positive => Red leads
  const [position, setPosition] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [controlMode, setControlMode] = useState<'dual' | 'teacher'>('dual');
  const [roundFeedback, setRoundFeedback] = useState<{
    team: 'blue' | 'red';
    correct: boolean;
    message: string;
  } | null>(null);
  const [lockedBlue, setLockedBlue] = useState(false);
  const [lockedRed, setLockedRed] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const questions = pack.questions;
  const currentQuestion = questions.length > 0 ? questions[qIndex % questions.length] : null;
  const winner =
    position <= -winThreshold ? 'blue' : position >= winThreshold ? 'red' : null;

  const advanceQuestion = useCallback(() => {
    setQIndex((prev) => prev + 1);
    setRoundFeedback(null);
    setLockedBlue(false);
    setLockedRed(false);
    setRevealed(false);
  }, []);

  const pullRope = useCallback(
    (team: 'blue' | 'red') => {
      if (winner) return;
      soundFX.playCorrect();
      setPosition((prev) => {
        const next = team === 'blue' ? prev - 1 : prev + 1;
        if (Math.abs(next) >= winThreshold) {
          soundFX.playWin();
        }
        return next;
      });
      setRoundFeedback({
        team,
        correct: true,
        message: `${team === 'blue' ? blueName : redName} kéo dây thắng lượt này!`,
      });
      setRevealed(true);
    },
    [winner, winThreshold, blueName, redName]
  );

  const handleDualAnswer = useCallback(
    (team: 'blue' | 'red', optionIdx: number) => {
      if (!currentQuestion || winner || revealed) return;
      if (team === 'blue' && lockedBlue) return;
      if (team === 'red' && lockedRed) return;

      if (optionIdx === currentQuestion.correctIndex) {
        pullRope(team);
      } else {
        soundFX.playWrong();
        if (team === 'blue') setLockedBlue(true);
        else setLockedRed(true);
        setRoundFeedback({
          team,
          correct: false,
          message: `${team === 'blue' ? blueName : redName} chọn chưa chính xác, tạm khóa lượt!`,
        });
      }
    },
    [currentQuestion, winner, revealed, lockedBlue, lockedRed, pullRope, blueName, redName]
  );

  // Keyboard shortcuts for classroom buzzers: Blue (1-4), Red (7-0 or Z/X/C/V)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (controlMode !== 'dual' || winner || revealed) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === 'q') handleDualAnswer('blue', 0);
      if (key === 'w') handleDualAnswer('blue', 1);
      if (key === 'e') handleDualAnswer('blue', 2);
      if (key === 'r') handleDualAnswer('blue', 3);
      if (key === 'u') handleDualAnswer('red', 0);
      if (key === 'i') handleDualAnswer('red', 1);
      if (key === 'o') handleDualAnswer('red', 2);
      if (key === 'p') handleDualAnswer('red', 3);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [controlMode, winner, revealed, handleDualAnswer]);

  const resetMatch = () => {
    setPosition(0);
    setQIndex(0);
    setRoundFeedback(null);
    setLockedBlue(false);
    setLockedRed(false);
    setRevealed(false);
  };

  // Shift percentage along rope (-winThreshold -> 15%, +winThreshold -> 85%)
  const knotPercent = 50 + (position / winThreshold) * 34;

  return (
    <div className="space-y-6">
      {/* Top Team Settings & Mode Switch */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border ${
          projectorDark ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={blueName}
            onChange={(e) => setBlueName(e.target.value)}
            aria-label="Tên đội xanh"
            className="w-32 px-3 py-1.5 text-xs font-bold rounded-lg border border-sky-300 bg-sky-50 text-sky-900 outline-none"
          />
          <span className="text-xs font-bold text-slate-400">VS</span>
          <input
            type="text"
            value={redName}
            onChange={(e) => setRedName(e.target.value)}
            aria-label="Tên đội đỏ"
            className="w-32 px-3 py-1.5 text-xs font-bold rounded-lg border border-rose-300 bg-rose-50 text-rose-900 outline-none"
          />

          <label className="flex items-center gap-2 text-xs font-medium ml-2">
            <span>Mốc thắng:</span>
            <select
              value={winThreshold}
              onChange={(e) => {
                setWinThreshold(Number(e.target.value));
                resetMatch();
              }}
              className={`px-2.5 py-1.5 rounded-lg border text-xs ${
                projectorDark
                  ? 'bg-slate-800 border-slate-700 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <option value={3}>3 bước</option>
              <option value={5}>5 bước</option>
              <option value={7}>7 bước</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setControlMode('dual')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                controlMode === 'dual'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Thi bấm đáp án
            </button>
            <button
              type="button"
              onClick={() => setControlMode('teacher')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                controlMode === 'teacher'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Giáo viên chấm điểm
            </button>
          </div>

          <button
            type="button"
            onClick={resetMatch}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              projectorDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Chơi lại</span>
          </button>
        </div>
      </div>

      {/* Tug of War Visual Field */}
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-gradient-to-b from-emerald-50 to-emerald-100/80 dark:from-emerald-950/60 dark:to-slate-900 p-5 relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-sky-600 inline-block" />
            <span className="text-base font-bold text-sky-700 dark:text-sky-300">{blueName}</span>
            <span className="text-sm font-mono font-bold text-sky-600 dark:text-sky-400 tabular-nums">
              ({Math.max(0, -position)}/{winThreshold})
            </span>
          </div>

          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Vạch giữa sân
          </span>

          <div className="flex items-center gap-2">
            <span className="text-sm font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              ({Math.max(0, position)}/{winThreshold})
            </span>
            <span className="text-base font-bold text-rose-700 dark:text-rose-300">{redName}</span>
            <span className="w-3 h-3 rounded-sm bg-rose-600 inline-block" />
          </div>
        </div>

        {/* Rope & Markers */}
        <div className="relative h-24 flex items-center">
          {/* Win Lines */}
          <div className="absolute left-[16%] top-2 bottom-2 w-0.5 bg-sky-500/60 border-r border-dashed border-sky-600" />
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-400/60" />
          <div className="absolute right-[16%] top-2 bottom-2 w-0.5 bg-rose-500/60 border-l border-dashed border-rose-600" />

          {/* Moving Rope + Teams Group */}
          <div
            className="w-full relative transition-transform duration-300 ease-out"
            style={{
              transform: `translateX(${(position / winThreshold) * 18}%)`,
            }}
          >
            {/* Rope */}
            <div className="h-3 rounded-full bg-amber-700 border-y border-amber-900 shadow-sm mx-10" />

            {/* Blue Team Pullers */}
            <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {[1, 2, 3].map((p) => (
                <div
                  key={p}
                  className="w-8 h-10 rounded-lg bg-sky-600 border-2 border-white shadow flex items-center justify-center text-white text-xs font-bold"
                >
                  X
                </div>
              ))}
            </div>

            {/* Center Knot Flag */}
            <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="w-5 h-5 rotate-45 bg-amber-400 border-2 border-slate-900 shadow" />
              <div className="w-1 h-6 bg-rose-600 -mt-1 rounded-b" />
            </div>

            {/* Red Team Pullers */}
            <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {[1, 2, 3].map((p) => (
                <div
                  key={p}
                  className="w-8 h-10 rounded-lg bg-rose-600 border-2 border-white shadow flex items-center justify-center text-white text-xs font-bold"
                >
                  Đ
                </div>
              ))}
            </div>
          </div>

          <div
            className="sr-only"
            aria-live="polite"
          >{`Vị trí dây kéo: ${Math.round(knotPercent)}%`}</div>
        </div>
      </div>

      {/* Victory Banner or Active Question */}
      {winner ? (
        <div
          className={`rounded-2xl border p-8 text-center space-y-4 ${
            winner === 'blue'
              ? 'bg-sky-50 border-sky-200 text-sky-950 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-100'
              : 'bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-100'
          }`}
        >
          <Trophy className="w-10 h-10 mx-auto text-amber-500" />
          <h3 className="text-2xl font-extrabold">
            Chúc mừng {winner === 'blue' ? blueName : redName} giành chiến thắng!
          </h3>
          <p className="text-sm opacity-80">
            Cả hai đội đã hoàn thành phần thi Kéo Co Kiến Thức rất xuất sắc.
          </p>
          <button
            type="button"
            onClick={resetMatch}
            className="px-6 py-2.5 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            Bắt đầu trận mới
          </button>
        </div>
      ) : currentQuestion ? (
        <div
          className={`rounded-2xl border p-5 md:p-6 space-y-5 ${
            projectorDark ? 'bg-slate-800/70 border-slate-700' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              Câu {(qIndex % questions.length) + 1} / {questions.length} · {pack.subject}
            </span>
            {(revealed || controlMode === 'teacher') && (
              <button
                type="button"
                onClick={advanceQuestion}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
              >
                Câu hỏi tiếp theo
              </button>
            )}
          </div>

          <p className="text-xl font-bold leading-snug text-center max-w-3xl mx-auto">
            {currentQuestion.prompt}
          </p>

          {roundFeedback && (
            <div
              className={`max-w-xl mx-auto px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 ${
                roundFeedback.correct
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200'
              }`}
            >
              {roundFeedback.correct ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              <span>{roundFeedback.message}</span>
            </div>
          )}

          {controlMode === 'dual' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Blue Side Board */}
              <div
                className={`rounded-xl border p-4 space-y-2.5 ${
                  projectorDark
                    ? 'border-sky-800/70 bg-sky-950/30'
                    : 'border-sky-200 bg-sky-50/50'
                } ${lockedBlue ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-sky-700 dark:text-sky-300">
                  <span>{blueName}</span>
                  <span className="font-mono">Phím: Q · W · E · R</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {currentQuestion.options.map((opt, idx) => {
                    const isRight = revealed && idx === currentQuestion.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={lockedBlue || revealed}
                        onClick={() => handleDualAnswer('blue', idx)}
                        className={`text-left px-3.5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                          isRight
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : projectorDark
                            ? 'bg-slate-900 border-slate-700 text-slate-100 hover:border-sky-500'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-sky-500'
                        }`}
                      >
                        <span className="mr-2 font-mono">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Red Side Board */}
              <div
                className={`rounded-xl border p-4 space-y-2.5 ${
                  projectorDark
                    ? 'border-rose-800/70 bg-rose-950/30'
                    : 'border-rose-200 bg-rose-50/50'
                } ${lockedRed ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-rose-700 dark:text-rose-300">
                  <span>{redName}</span>
                  <span className="font-mono">Phím: U · I · O · P</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {currentQuestion.options.map((opt, idx) => {
                    const isRight = revealed && idx === currentQuestion.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={lockedRed || revealed}
                        onClick={() => handleDualAnswer('red', idx)}
                        className={`text-left px-3.5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                          isRight
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : projectorDark
                            ? 'bg-slate-900 border-slate-700 text-slate-100 hover:border-rose-500'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-rose-500'
                        }`}
                      >
                        <span className="mr-2 font-mono">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl mx-auto">
                {currentQuestion.options.map((opt, idx) => (
                  <div
                    key={idx}
                    className={`px-4 py-3 text-sm font-semibold rounded-xl border ${
                      revealed && idx === currentQuestion.correctIndex
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : projectorDark
                        ? 'bg-slate-900 border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <strong className="mr-2">{String.fromCharCode(65 + idx)}.</strong>
                    {opt}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={revealed}
                  onClick={() => pullRope('blue')}
                  className="px-5 py-2.5 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
                >
                  + {blueName} kéo dây
                </button>
                <button
                  type="button"
                  onClick={() => setRevealed((r) => !r)}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-xl border cursor-pointer ${
                    projectorDark
                      ? 'border-slate-700 bg-slate-900 text-slate-200'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {revealed ? 'Ẩn đáp án' : 'Hiện đáp án'}
                </button>
                <button
                  type="button"
                  disabled={revealed}
                  onClick={() => pullRope('red')}
                  className="px-5 py-2.5 text-sm font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  + {redName} kéo dây
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="text-center text-sm text-slate-500">
          Bộ câu hỏi hiện tại chưa có câu hỏi nào.
        </p>
      )}
    </div>
  );
};
