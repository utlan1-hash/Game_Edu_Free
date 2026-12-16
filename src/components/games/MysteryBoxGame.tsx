import React, { useEffect, useState } from 'react';
import { CheckCircle2, Gift, Minus, Plus, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { Question, QuestionPack, TeamScore } from '../../types';
import { soundFX } from '../../utils/sound';

interface MysteryBoxGameProps {
  pack: QuestionPack;
  projectorDark: boolean;
}

type BoxItem =
  | {
      id: number;
      type: 'question';
      question: Question;
      opened: boolean;
    }
  | {
      id: number;
      type: 'bonus';
      title: string;
      description: string;
      delta?: number;
      doubleScore?: boolean;
      loseTurn?: boolean;
      opened: boolean;
    };

const INITIAL_TEAMS: TeamScore[] = [
  { id: 't1', name: 'Tổ 1', score: 0, colorKey: 'sky' },
  { id: 't2', name: 'Tổ 2', score: 0, colorKey: 'emerald' },
  { id: 't3', name: 'Tổ 3', score: 0, colorKey: 'amber' },
  { id: 't4', name: 'Tổ 4', score: 0, colorKey: 'rose' },
];

const BOX_COLORS = [
  'from-sky-500 to-sky-600',
  'from-emerald-500 to-emerald-600',
  'from-amber-500 to-amber-600',
  'from-rose-500 to-rose-600',
  'from-indigo-500 to-indigo-600',
  'from-teal-500 to-teal-600',
];

function createBoxes(pack: QuestionPack): BoxItem[] {
  const specials: Array<Omit<Extract<BoxItem, { type: 'bonus' }>, 'id' | 'opened'>> = [
    {
      type: 'bonus',
      title: 'Ngôi sao may mắn (+30 điểm)',
      description: 'Đội đang mở hộp nhận ngay 30 điểm thưởng mà không cần trả lời câu hỏi!',
      delta: 30,
    },
    {
      type: 'bonus',
      title: 'Nhân đôi điểm số',
      description: 'Điểm số hiện tại của đội được nhân đôi (nếu đang 0 điểm sẽ được +20 điểm)!',
      doubleScore: true,
    },
    {
      type: 'bonus',
      title: 'Hộp quà bí ẩn (+15 điểm)',
      description: 'Cộng ngay 15 điểm tinh thần đồng đội!',
      delta: 15,
    },
    {
      type: 'bonus',
      title: 'Tạm mất lượt',
      description: 'Ôi không! Hộp trống, lượt chơi được chuyển sang đội tiếp theo.',
      loseTurn: true,
    },
  ];

  const items: BoxItem[] = [];
  const totalBoxes = 12;
  const questions = pack.questions;

  // Mix 8 questions (cycling if fewer) + 4 specials
  const rawList: Array<
    | { type: 'question'; question: Question }
    | Omit<Extract<BoxItem, { type: 'bonus' }>, 'id' | 'opened'>
  > = [];

  for (let i = 0; i < 8; i++) {
    if (questions.length > 0) {
      rawList.push({ type: 'question', question: questions[i % questions.length] });
    }
  }
  specials.forEach((s) => rawList.push(s));

  while (rawList.length < totalBoxes && questions.length > 0) {
    rawList.push({
      type: 'question',
      question: questions[rawList.length % questions.length],
    });
  }

  // Deterministic-feeling shuffle
  for (let i = rawList.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rawList[i], rawList[j]] = [rawList[j], rawList[i]];
  }

  rawList.forEach((entry, idx) => {
    if (entry.type === 'question') {
      items.push({ id: idx + 1, type: 'question', question: entry.question, opened: false });
    } else {
      items.push({ id: idx + 1, ...entry, opened: false });
    }
  });

  return items;
}

export const MysteryBoxGame: React.FC<MysteryBoxGameProps> = ({ pack, projectorDark }) => {
  const [teams, setTeams] = useState<TeamScore[]>(INITIAL_TEAMS);
  const [activeTeamIdx, setActiveTeamIdx] = useState(0);
  const [boxes, setBoxes] = useState<BoxItem[]>(() => createBoxes(pack));
  const [activeBox, setActiveBox] = useState<BoxItem | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    setBoxes(createBoxes(pack));
    setActiveBox(null);
    setSelectedOption(null);
  }, [pack]);

  const activeTeam = teams[activeTeamIdx];

  const adjustScore = (teamId: string, delta: number) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, score: Math.max(0, t.score + delta) } : t))
    );
  };

  const openBox = (box: BoxItem) => {
    if (box.opened || activeBox) return;
    soundFX.playBoxOpen();
    setBoxes((prev) => prev.map((b) => (b.id === box.id ? { ...b, opened: true } : b)));
    setActiveBox(box);
    setSelectedOption(null);

    if (box.type === 'bonus') {
      if (box.delta) {
        adjustScore(activeTeam.id, box.delta);
        soundFX.playWin();
      } else if (box.doubleScore) {
        setTeams((prev) =>
          prev.map((t) =>
            t.id === activeTeam.id
              ? { ...t, score: t.score > 0 ? t.score * 2 : 20 }
              : t
          )
        );
        soundFX.playWin();
      } else if (box.loseTurn) {
        soundFX.playWrong();
      }
    }
  };

  const handleAnswer = (optIdx: number) => {
    if (!activeBox || activeBox.type !== 'question' || selectedOption !== null) return;
    setSelectedOption(optIdx);
    if (optIdx === activeBox.question.correctIndex) {
      soundFX.playCorrect();
      adjustScore(activeTeam.id, 20);
    } else {
      soundFX.playWrong();
    }
  };

  const closeModalAndNextTurn = () => {
    setActiveBox(null);
    setSelectedOption(null);
    setActiveTeamIdx((prev) => (prev + 1) % teams.length);
  };

  const resetGame = () => {
    setTeams(INITIAL_TEAMS);
    setActiveTeamIdx(0);
    setBoxes(createBoxes(pack));
    setActiveBox(null);
    setSelectedOption(null);
  };

  const openedCount = boxes.filter((b) => b.opened).length;

  return (
    <div className="space-y-6">
      {/* Teams Scoreboard Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {teams.map((team, idx) => {
          const isTurn = idx === activeTeamIdx;
          return (
            <div
              key={team.id}
              onClick={() => setActiveTeamIdx(idx)}
              className={`rounded-xl border p-3.5 transition-colors cursor-pointer ${
                isTurn
                  ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:border-sky-500'
                  : projectorDark
                  ? 'border-slate-800 bg-slate-900/60'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <input
                  type="text"
                  value={team.name}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    setTeams((prev) =>
                      prev.map((t) => (t.id === team.id ? { ...t, name: e.target.value } : t))
                    )
                  }
                  className="text-sm font-bold bg-transparent outline-none w-24 truncate"
                />
                {isTurn && (
                  <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
                    Đang chọn hộp
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-extrabold font-mono tabular-nums">
                  {team.score}
                </span>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => adjustScore(team.id, -5)}
                    aria-label="Trừ 5 điểm"
                    className="w-7 h-7 rounded-md border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustScore(team.id, 10)}
                    aria-label="Cộng 10 điểm"
                    className="w-7 h-7 rounded-md bg-sky-600 text-white flex items-center justify-center hover:bg-sky-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Lượt hiện tại: <strong className="text-sky-600 dark:text-sky-400">{activeTeam.name}</strong>{' '}
          · Đã mở <span className="font-mono tabular-nums">{openedCount}/{boxes.length}</span> hộp quà
        </p>
        <button
          type="button"
          onClick={resetGame}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
            projectorDark
              ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Trộn lại hộp quà</span>
        </button>
      </div>

      {/* 12 Mystery Boxes Grid or Active Box Modal */}
      {activeBox ? (
        <div
          className={`rounded-2xl border p-6 md:p-8 max-w-3xl mx-auto space-y-5 ${
            projectorDark ? 'bg-slate-800/90 border-slate-700' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Hộp quà số {activeBox.id} · Lượt của {activeTeam.name}
            </span>
          </div>

          {activeBox.type === 'bonus' ? (
            <div className="py-6 text-center space-y-4">
              <Sparkles className="w-12 h-12 mx-auto text-amber-500" />
              <h3 className="text-2xl font-extrabold">{activeBox.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                {activeBox.description}
              </p>
              <button
                type="button"
                onClick={closeModalAndNextTurn}
                className="px-6 py-2.5 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
              >
                Tiếp tục lượt kế tiếp
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xl font-bold leading-snug">{activeBox.question.prompt}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeBox.question.options.map((opt, idx) => {
                  const revealed = selectedOption !== null;
                  const isRight = idx === activeBox.question.correctIndex;
                  const isPicked = idx === selectedOption;
                  let style = projectorDark
                    ? 'bg-slate-900 border-slate-700 text-slate-100 hover:border-sky-500'
                    : 'bg-white border-slate-200 text-slate-900 hover:border-sky-500';
                  if (revealed) {
                    if (isRight) style = 'bg-emerald-600 border-emerald-600 text-white';
                    else if (isPicked) style = 'bg-rose-600 border-rose-600 text-white';
                    else style = 'opacity-50 border-slate-300 dark:border-slate-700';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleAnswer(idx)}
                      className={`flex items-center justify-between gap-2 text-left px-4 py-3.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${style}`}
                    >
                      <span>
                        <strong className="mr-2">{String.fromCharCode(65 + idx)}.</strong>
                        {opt}
                      </span>
                      {revealed && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {revealed && isPicked && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {activeBox.question.explanation ||
                      (selectedOption === activeBox.question.correctIndex
                        ? 'Chính xác! Đội bạn được cộng +20 điểm.'
                        : 'Chưa chính xác! Chuyển lượt sang đội tiếp theo.')}
                  </p>
                  <button
                    type="button"
                    onClick={closeModalAndNextTurn}
                    className="px-5 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                  >
                    Đóng hộp & Chuyển lượt
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {boxes.map((box, idx) => (
            <button
              key={box.id}
              type="button"
              disabled={box.opened}
              onClick={() => openBox(box)}
              className={`h-32 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-transform cursor-pointer ${
                box.opened
                  ? projectorDark
                    ? 'bg-slate-900/40 border-slate-800 text-slate-600 cursor-default'
                    : 'bg-slate-100 border-slate-200 text-slate-400 cursor-default'
                  : `bg-gradient-to-br ${BOX_COLORS[idx % BOX_COLORS.length]} border-white/20 text-white hover:-translate-y-1 shadow-sm`
              }`}
            >
              <Gift className={`w-7 h-7 ${box.opened ? 'opacity-30' : ''}`} />
              <span className="text-lg font-extrabold font-mono tabular-nums">
                {box.opened ? 'Đã mở' : `Hộp ${box.id}`}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
