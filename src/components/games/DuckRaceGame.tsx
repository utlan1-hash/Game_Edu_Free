import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Flag, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { ClassRoster, Question, QuestionPack } from '../../types';
import { soundFX } from '../../utils/sound';

interface DuckRaceGameProps {
  roster: ClassRoster;
  pack: QuestionPack;
  projectorDark: boolean;
  onAwardStudent: (studentId: string, delta: number) => void;
}

interface Racer {
  id: string;
  name: string;
  color: string;
  progress: number; // 0 to 100
  studentId?: string;
  finishOrder: number | null;
}

const DUCK_COLORS = [
  '#F59E0B',
  '#0284C7',
  '#10B981',
  '#E11D48',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
];

const DuckSVG: React.FC<{ color: string; bobbing: boolean }> = ({ color, bobbing }) => (
  <svg
    width="44"
    height="38"
    viewBox="0 0 44 38"
    fill="none"
    className={bobbing ? 'animate-bounce' : ''}
    style={{ animationDuration: '0.7s' }}
  >
    {/* Body */}
    <path
      d="M7 22C7 16 12 14 21 14C26 14 29 16 32 16C36 16 39 19 37 24C35 29 29 32 19 32C11 32 7 28 7 22Z"
      fill={color}
      stroke="#0F172A"
      strokeWidth="2"
    />
    {/* Head */}
    <circle cx="29" cy="12" r="8" fill={color} stroke="#0F172A" strokeWidth="2" />
    {/* Beak */}
    <path d="M36 11L43 13L36 15.5V11Z" fill="#EA580C" stroke="#0F172A" strokeWidth="1.5" />
    {/* Eye */}
    <circle cx="31.5" cy="10.5" r="1.6" fill="#0F172A" />
    {/* Wing */}
    <path
      d="M15 20C18 19 23 20 24 23C24 25 20 27 16 26C14 25 13 22 15 20Z"
      fill="#FFFFFF"
      fillOpacity="0.45"
    />
  </svg>
);

export const DuckRaceGame: React.FC<DuckRaceGameProps> = ({
  roster,
  pack,
  projectorDark,
  onAwardStudent,
}) => {
  const [raceMode, setRaceMode] = useState<'random' | 'quiz'>('random');
  const [racerCount, setRacerCount] = useState(6);
  const [durationSec, setDurationSec] = useState(12);
  const [racers, setRacers] = useState<Racer[]>([]);
  const [status, setStatus] = useState<'READY' | 'RACING' | 'FINISHED'>('READY');
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [revealedAnswer, setRevealedAnswer] = useState(false);

  const rafRef = useRef<number | null>(null);

  const initialRacers = useMemo(() => {
    if (raceMode === 'quiz') {
      const count = Math.min(6, Math.max(2, racerCount));
      return Array.from({ length: count }, (_, i) => ({
        id: `team-${i + 1}`,
        name: `Tổ ${i + 1}`,
        color: DUCK_COLORS[i % DUCK_COLORS.length],
        progress: 0,
        finishOrder: null,
      }));
    }
    const pool = roster.students.slice(0, Math.min(10, Math.max(4, racerCount)));
    return pool.map((s, i) => ({
      id: s.id,
      name: s.name,
      color: DUCK_COLORS[i % DUCK_COLORS.length],
      progress: 0,
      studentId: s.id,
      finishOrder: null,
    }));
  }, [raceMode, racerCount, roster.students]);

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setRacers(initialRacers);
    setStatus('READY');
    setActiveQuestion(null);
    setRevealedAnswer(false);
  }, [initialRacers]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const resetRace = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setRacers(initialRacers.map((r) => ({ ...r, progress: 0, finishOrder: null })));
    setStatus('READY');
    setActiveQuestion(null);
    setRevealedAnswer(false);
  };

  const startRandomRace = () => {
    if (status === 'RACING') return;
    resetRace();
    setStatus('RACING');
    soundFX.playBell();

    let finishCounter = 0;
    let lastTime = performance.now();
    let tickAccumulator = 0;

    // Assign random burst profiles so lead changes dynamically
    const speeds = initialRacers.map(() => 100 / durationSec);
    const localProgress = initialRacers.map(() => 0);
    const finishOrders: (number | null)[] = initialRacers.map(() => null);

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      tickAccumulator += dt;

      if (tickAccumulator > 0.35) {
        tickAccumulator = 0;
        soundFX.playTick(480 + Math.random() * 180);
      }

      let allFinished = true;
      for (let i = 0; i < localProgress.length; i++) {
        if (finishOrders[i] === null) {
          // Random surge factor
          const surge = 0.45 + Math.random() * 1.25;
          localProgress[i] = Math.min(100, localProgress[i] + speeds[i] * surge * dt);
          if (localProgress[i] >= 100) {
            finishCounter += 1;
            finishOrders[i] = finishCounter;
            if (finishCounter === 1) {
              soundFX.playWin();
            }
          } else {
            allFinished = false;
          }
        }
      }

      setRacers(
        initialRacers.map((r, i) => ({
          ...r,
          progress: localProgress[i],
          finishOrder: finishOrders[i],
        }))
      );

      if (!allFinished) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setStatus('FINISHED');
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const openNextQuizQuestion = () => {
    if (pack.questions.length === 0) return;
    setStatus('RACING');
    setRevealedAnswer(false);
    setActiveQuestion(pack.questions[qIndex % pack.questions.length]);
    setQIndex((prev) => prev + 1);
  };

  const boostTeamDuck = (teamId: string) => {
    soundFX.playCorrect();
    setRacers((prev) => {
      let currentMaxOrder = prev.reduce((max, r) => Math.max(max, r.finishOrder || 0), 0);
      const updated = prev.map((r) => {
        if (r.id !== teamId) return r;
        const nextProg = Math.min(100, r.progress + 25);
        let order = r.finishOrder;
        if (nextProg >= 100 && order === null) {
          currentMaxOrder += 1;
          order = currentMaxOrder;
          soundFX.playWin();
          setStatus('FINISHED');
        }
        return { ...r, progress: nextProg, finishOrder: order };
      });
      return updated;
    });
  };

  const podium = useMemo(() => {
    return [...racers]
      .filter((r) => r.finishOrder !== null)
      .sort((a, b) => (a.finishOrder || 99) - (b.finishOrder || 99));
  }, [racers]);

  return (
    <div className="space-y-6">
      {/* Control Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border ${
          projectorDark ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setRaceMode('random')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                raceMode === 'random'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Đua ngẫu nhiên
            </button>
            <button
              type="button"
              onClick={() => setRaceMode('quiz')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                raceMode === 'quiz'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Trả lời câu hỏi để tăng tốc
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <span>Số đường đua:</span>
            <select
              value={racerCount}
              onChange={(e) => setRacerCount(Number(e.target.value))}
              className={`px-2.5 py-1.5 rounded-lg border text-xs ${
                projectorDark
                  ? 'bg-slate-800 border-slate-700 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              {[4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} vịt
                </option>
              ))}
            </select>
          </label>

          {raceMode === 'random' && (
            <label className="flex items-center gap-2 text-xs font-medium">
              <span>Thời gian:</span>
              <select
                value={durationSec}
                onChange={(e) => setDurationSec(Number(e.target.value))}
                className={`px-2.5 py-1.5 rounded-lg border text-xs ${
                  projectorDark
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <option value={8}>8 giây</option>
                <option value={12}>12 giây</option>
                <option value={18}>18 giây</option>
              </select>
            </label>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {raceMode === 'random' ? (
            <button
              type="button"
              disabled={status === 'RACING'}
              onClick={startRandomRace}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'RACING' ? 'Đang đua...' : 'Xuất phát'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openNextQuizQuestion}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{activeQuestion ? 'Câu hỏi tiếp theo' : 'Mở câu hỏi đầu tiên'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={resetRace}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl border cursor-pointer ${
              projectorDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Đua lại</span>
          </button>
        </div>
      </div>

      {/* Quiz Prompt Panel when in Quiz Race Mode */}
      {raceMode === 'quiz' && activeQuestion && (
        <div
          className={`rounded-xl border p-5 space-y-4 ${
            projectorDark ? 'bg-slate-800/80 border-slate-700' : 'bg-sky-50/70 border-sky-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-lg font-bold">{activeQuestion.prompt}</p>
            <button
              type="button"
              onClick={() => setRevealedAnswer((r) => !r)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              {revealedAnswer ? 'Ẩn đáp án' : 'Xem đáp án đúng'}
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            {activeQuestion.options.map((opt, idx) => {
              const isCorrect = idx === activeQuestion.correctIndex;
              return (
                <div
                  key={idx}
                  className={`px-3 py-2 text-sm rounded-lg border font-medium ${
                    revealedAnswer && isCorrect
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : projectorDark
                      ? 'bg-slate-900 border-slate-700 text-slate-200'
                      : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-semibold mr-1">Cộng tốc độ (+25%) cho đội trả lời đúng:</span>
            {racers.map((r) => (
              <button
                key={r.id}
                type="button"
                disabled={status === 'FINISHED'}
                onClick={() => boostTeamDuck(r.id)}
                className="px-3 py-1.5 text-xs font-bold rounded-lg text-white transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: r.color }}
              >
                + {r.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Water Track */}
      <div className="rounded-2xl overflow-hidden border border-sky-300 dark:border-sky-900 bg-gradient-to-b from-sky-500 to-cyan-600 p-4 md:p-5 relative">
        {/* Finish line column */}
        <div
          className="hidden sm:flex flex-col items-center justify-between absolute top-0 bottom-0 right-14 w-5 border-x border-white/50 bg-white/15 pointer-events-none"
          aria-hidden="true"
        >
          <Flag className="w-4 h-4 text-white mt-2" />
          <span className="text-[10px] font-bold text-white tracking-widest rotate-90">ĐÍCH</span>
          <Flag className="w-4 h-4 text-white mb-2" />
        </div>

        <div className="space-y-2.5">
          {racers.map((racer, idx) => (
            <div
              key={racer.id}
              className="relative h-14 rounded-xl bg-sky-700/35 border border-white/20 flex items-center px-3 overflow-hidden"
            >
              {/* Lane Label */}
              <div className="w-32 sm:w-40 shrink-0 z-10 flex items-center gap-2 pr-2">
                <span className="w-6 h-6 rounded-md bg-white/20 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                  {idx + 1}
                </span>
                <span className="text-xs sm:text-sm font-bold text-white truncate">
                  {racer.name}
                </span>
              </div>

              {/* Track Runway */}
              <div className="relative flex-1 h-full flex items-center mr-10">
                <div
                  className="absolute top-1/2 -translate-y-1/2 transition-transform duration-150"
                  style={{
                    left: `calc(${Math.min(96, racer.progress)}% - 20px)`,
                  }}
                >
                  <DuckSVG color={racer.color} bobbing={status === 'RACING' && racer.progress < 100} />
                </div>
              </div>

              {/* Finish Position Badge */}
              <div className="w-12 text-right shrink-0 z-10">
                {racer.finishOrder !== null ? (
                  <span className="text-xs font-bold text-amber-200 tabular-nums">
                    Hạng {racer.finishOrder}
                  </span>
                ) : (
                  <span className="text-xs font-mono text-white/80 tabular-nums">
                    {Math.round(racer.progress)}%
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Podium Results */}
      {podium.length > 0 && status === 'FINISHED' && (
        <div
          className={`rounded-xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
            projectorDark
              ? 'bg-amber-950/30 border-amber-700/40 text-amber-100'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2 font-bold text-base">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Bảng xếp hạng về đích:</span>
            </div>
            {podium.slice(0, 3).map((r, idx) => (
              <div key={r.id} className="flex items-center gap-2 text-sm font-semibold">
                <span className="tabular-nums">#{idx + 1}</span>
                <span>{r.name}</span>
                {r.studentId && idx === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onAwardStudent(r.studentId!, 15);
                      soundFX.playCorrect();
                    }}
                    className="px-2.5 py-1 text-xs rounded-md bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
                  >
                    +15 điểm
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={resetRace}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            Chơi ván mới
          </button>
        </div>
      )}
    </div>
  );
};
