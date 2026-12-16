import React, { useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QuestionPack } from '../../types';
import { soundFX } from '../../utils/sound';

interface GoldenBellGameProps {
  pack: QuestionPack;
  projectorDark: boolean;
}

type QuizState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

export const GoldenBellGame: React.FC<GoldenBellGameProps> = ({ pack, projectorDark }) => {
  const [gameState, setGameState] = useState<QuizState>('TITLE_MENU');
  const [secondsPerQ, setSecondsPerQ] = useState(15);
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [paused, setPaused] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const questions = pack.questions;
  const currentQ = questions[qIndex];

  useEffect(() => {
    setGameState('TITLE_MENU');
    setQIndex(0);
    setCorrectCount(0);
    setSelectedIdx(null);
    setRevealed(false);
  }, [pack.id]);

  useEffect(() => {
    if (gameState !== 'PLAYING' || paused || revealed) return;
    if (timeLeft <= 0) {
      soundFX.playBell();
      setRevealed(true);
      return;
    }
    const timer = setTimeout(() => {
      const next = timeLeft - 1;
      setTimeLeft(next);
      if (next <= 5 && next > 0) {
        soundFX.playTick(760);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [gameState, paused, revealed, timeLeft]);

  const startQuiz = () => {
    if (questions.length === 0) return;
    soundFX.playBell();
    setQIndex(0);
    setCorrectCount(0);
    setSelectedIdx(null);
    setRevealed(false);
    setTimeLeft(secondsPerQ);
    setPaused(false);
    setGameState('PLAYING');
  };

  const handleSelectOption = (idx: number) => {
    if (revealed || !currentQ) return;
    setSelectedIdx(idx);
    setRevealed(true);
    if (idx === currentQ.correctIndex) {
      soundFX.playCorrect();
      setCorrectCount((c) => c + 1);
    } else {
      soundFX.playWrong();
    }
  };

  const nextQuestion = () => {
    if (qIndex + 1 >= questions.length) {
      soundFX.playWin();
      setGameState('ROUND_SUMMARY');
      return;
    }
    setQIndex((i) => i + 1);
    setSelectedIdx(null);
    setRevealed(false);
    setTimeLeft(secondsPerQ);
    setPaused(false);
  };

  if (questions.length === 0) {
    return (
      <div className="p-10 text-center text-sm text-slate-500">
        Bộ câu hỏi này chưa có câu hỏi nào. Hãy thêm câu hỏi ở mục Ngân hàng câu hỏi.
      </div>
    );
  }

  if (gameState === 'TITLE_MENU') {
    return (
      <div className="max-w-2xl mx-auto py-8 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
          <Bell className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-3xl font-extrabold tracking-tight">Rung Chuông Vàng</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Bộ câu hỏi đang chọn: <strong>{pack.title}</strong> ({questions.length} câu hỏi)
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="text-xs font-semibold">Thời gian mỗi câu:</span>
          {[10, 15, 20, 30].map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSecondsPerQ(sec)}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg border cursor-pointer ${
                secondsPerQ === sec
                  ? 'bg-sky-600 border-sky-600 text-white'
                  : projectorDark
                  ? 'border-slate-700 bg-slate-800 text-slate-200'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {sec} giây
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={startQuiz}
          className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>Bắt đầu Rung Chuông Vàng</span>
        </button>
      </div>
    );
  }

  if (gameState === 'ROUND_SUMMARY') {
    return (
      <div className="max-w-xl mx-auto py-10 text-center space-y-5">
        <Trophy className="w-14 h-14 mx-auto text-amber-500" />
        <h3 className="text-3xl font-extrabold">Hoàn thành phần thi!</h3>
        <p className="text-base text-slate-600 dark:text-slate-300">
          Số câu trả lời đúng trên bảng:{' '}
          <strong className="font-mono tabular-nums text-sky-600 dark:text-sky-400">
            {correctCount} / {questions.length}
          </strong>{' '}
          câu
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={startQuiz}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Chơi lại</span>
          </button>
        </div>
      </div>
    );
  }

  const timeRatio = Math.max(0, (timeLeft / secondsPerQ) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold font-mono tabular-nums">
            Câu {qIndex + 1} / {questions.length}
          </span>
          <span className="text-xs text-slate-500">· {pack.subject}</span>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border font-mono text-base font-bold tabular-nums ${
              timeLeft <= 5 && !revealed
                ? 'border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300'
                : projectorDark
                ? 'border-slate-700 bg-slate-800 text-slate-100'
                : 'border-slate-200 bg-slate-50 text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{timeLeft}s</span>
          </div>

          {!revealed && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                projectorDark
                  ? 'border-slate-700 bg-slate-800 text-slate-200'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{paused ? 'Tiếp tục' : 'Tạm dừng'}</span>
            </button>
          )}

          {!revealed && (
            <button
              type="button"
              onClick={() => {
                soundFX.playBell();
                setRevealed(true);
              }}
              className="px-3.5 py-2 text-xs font-bold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              Mở đáp án
            </button>
          )}
        </div>
      </div>

      {/* Countdown Progress Bar */}
      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            timeLeft <= 5 ? 'bg-rose-600' : 'bg-sky-600'
          }`}
          style={{ width: `${timeRatio}%` }}
        />
      </div>

      {/* Question Card */}
      <div
        className={`rounded-2xl border p-6 md:p-8 space-y-6 ${
          projectorDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <h3 className="text-2xl md:text-3xl font-extrabold leading-snug text-center">
          {currentQ.prompt}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {currentQ.options.map((opt, idx) => {
            const isRight = idx === currentQ.correctIndex;
            const isPicked = idx === selectedIdx;
            let cardCls = projectorDark
              ? 'bg-slate-900 border-slate-700 text-slate-100 hover:border-sky-500'
              : 'bg-white border-slate-200 text-slate-900 hover:border-sky-500';
            if (revealed) {
              if (isRight) cardCls = 'bg-emerald-600 border-emerald-600 text-white';
              else if (isPicked) cardCls = 'bg-rose-600 border-rose-600 text-white';
              else cardCls = 'opacity-50 border-slate-300 dark:border-slate-700';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={revealed}
                onClick={() => handleSelectOption(idx)}
                className={`flex items-center justify-between gap-3 text-left p-4 md:p-5 rounded-xl border text-base font-bold transition-colors cursor-pointer ${cardCls}`}
              >
                <span>
                  <span className="inline-block w-7 font-mono">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </span>
                {revealed && isRight && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                {revealed && isPicked && !isRight && <XCircle className="w-5 h-5 shrink-0" />}
              </button>
            );
          })}
        </div>

        {revealed && (
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {currentQ.explanation
                ? `Giải thích: ${currentQ.explanation}`
                : `Đáp án đúng là ${String.fromCharCode(65 + currentQ.correctIndex)}.`}
            </p>
            <button
              type="button"
              onClick={nextQuestion}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              <span>{qIndex + 1 >= questions.length ? 'Xem tổng kết' : 'Câu tiếp theo'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
