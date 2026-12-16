import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bell, BookOpen, Menu, Play, Users, X } from 'lucide-react';
import { ClassRosterManager } from './components/ClassRosterManager';
import { ClassroomTools } from './components/ClassroomTools';
import { GameStageShell } from './components/GameStageShell';
import { QuestionBankManager } from './components/QuestionBankManager';
import { DuckRaceGame } from './components/games/DuckRaceGame';
import { GoldenBellGame } from './components/games/GoldenBellGame';
import { LuckyWheelGame } from './components/games/LuckyWheelGame';
import { MysteryBoxGame } from './components/games/MysteryBoxGame';
import { TugOfWarGame } from './components/games/TugOfWarGame';
import {
  GAME_CATALOG,
  loadClassRosters,
  loadQuestionPacks,
  saveClassRosters,
  saveQuestionPacks,
} from './data/defaultData';
import { GAME_CARD_IMAGES, HERO_CLASSROOM_IMAGE } from './assets/gameImages';
import { ClassRoster, GameId, NavSection, QuestionPack } from './types';

function SafeIllustration({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`bg-gradient-to-br from-sky-50 to-slate-100 flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <BookOpen className="w-8 h-8 text-sky-600 mb-2" />
        <span className="text-sm font-bold text-slate-700">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

const GoldenBellIllustration: React.FC = () => (
  <div className="w-full h-full bg-gradient-to-br from-amber-50 via-sky-50 to-slate-100 flex items-center justify-center p-6">
    <svg viewBox="0 0 280 210" className="w-full h-full max-h-[190px]" fill="none">
      <rect x="24" y="18" width="232" height="174" rx="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="44" y="36" width="192" height="22" rx="6" fill="#0F172A" />
      <text x="140" y="51" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">
        RUNG CHUÔNG VÀNG · 15s
      </text>
      <circle cx="140" cy="96" r="26" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
      <path
        d="M140 78C133 78 128 83 128 90V100L124 105H156L152 100V90C152 83 147 78 140 78Z"
        fill="#F59E0B"
        stroke="#92400E"
        strokeWidth="2"
      />
      <circle cx="140" cy="108" r="3" fill="#92400E" />
      <rect x="44" y="136" width="90" height="20" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
      <rect x="146" y="136" width="90" height="20" rx="6" fill="#DCFCE7" stroke="#059669" strokeWidth="1.5" />
      <rect x="44" y="162" width="90" height="20" rx="6" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="146" y="162" width="90" height="20" rx="6" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
    </svg>
  </div>
);

export default function App() {
  const [nav, setNav] = useState<NavSection>('games');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [gameCategoryFilter, setGameCategoryFilter] = useState<'all' | 'warmup' | 'team'>('all');

  const [packs, setPacks] = useState<QuestionPack[]>(() => loadQuestionPacks());
  const [rosters, setRosters] = useState<ClassRoster[]>(() => loadClassRosters());
  const [selectedPackId, setSelectedPackId] = useState<string>(() => packs[0]?.id || '');
  const [selectedRosterId, setSelectedRosterId] = useState<string>(() => rosters[0]?.id || '');
  const [triggerCreatePack, setTriggerCreatePack] = useState(false);

  useEffect(() => {
    saveQuestionPacks(packs);
    if (!packs.some((p) => p.id === selectedPackId) && packs[0]) {
      setSelectedPackId(packs[0].id);
    }
  }, [packs, selectedPackId]);

  useEffect(() => {
    saveClassRosters(rosters);
    if (!rosters.some((r) => r.id === selectedRosterId) && rosters[0]) {
      setSelectedRosterId(rosters[0].id);
    }
  }, [rosters, selectedRosterId]);

  const activePack = packs.find((p) => p.id === selectedPackId) || packs[0];
  const activeRoster = rosters.find((r) => r.id === selectedRosterId) || rosters[0];

  const totalQuestions = useMemo(
    () => packs.reduce((sum, p) => sum + p.questions.length, 0),
    [packs]
  );

  const filteredGames = useMemo(() => {
    if (gameCategoryFilter === 'all') return GAME_CATALOG;
    if (gameCategoryFilter === 'warmup') {
      return GAME_CATALOG.filter((g) => g.id === 'lucky-wheel' || g.id === 'duck-race');
    }
    return GAME_CATALOG.filter(
      (g) => g.id === 'tug-of-war' || g.id === 'mystery-box' || g.id === 'golden-bell'
    );
  }, [gameCategoryFilter]);

  const handleAwardStudent = (studentId: string, delta: number) => {
    setRosters((prev) =>
      prev.map((r) =>
        r.id !== activeRoster.id
          ? r
          : {
              ...r,
              students: r.students.map((s) =>
                s.id === studentId ? { ...s, points: Math.max(0, s.points + delta) } : s
              ),
            }
      )
    );
  };

  const openSection = (section: NavSection) => {
    setNav(section);
    setActiveGame(null);
    setMobileMenuOpen(false);
  };

  const launchGame = (gameId: GameId, opts?: { packId?: string; rosterId?: string }) => {
    if (opts?.packId) setSelectedPackId(opts.packId);
    if (opts?.rosterId) setSelectedRosterId(opts.rosterId);
    setNav('games');
    setActiveGame(gameId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeGameMeta = GAME_CATALOG.find((g) => g.id === activeGame);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => openSection('games')}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Bảng Vàng
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            {[
              { id: 'games' as NavSection, label: 'Kho trò chơi' },
              { id: 'questions' as NavSection, label: 'Ngân hàng câu hỏi' },
              { id: 'classes' as NavSection, label: 'Danh sách lớp' },
              { id: 'tools' as NavSection, label: 'Công cụ lớp học' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openSection(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  nav === item.id
                    ? 'border-sky-600 text-slate-900'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTriggerCreatePack(true);
                openSection('questions');
              }}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-bold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tạo bộ câu hỏi
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Mở menu điều hướng"
              className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {[
              { id: 'games' as NavSection, label: 'Kho trò chơi' },
              { id: 'questions' as NavSection, label: 'Ngân hàng câu hỏi' },
              { id: 'classes' as NavSection, label: 'Danh sách lớp' },
              { id: 'tools' as NavSection, label: 'Công cụ lớp học' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openSection(item.id)}
                className={`block w-full text-left px-3 py-2.5 text-sm font-semibold rounded-lg ${
                  nav === item.id ? 'bg-sky-50 text-sky-700' : 'text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setTriggerCreatePack(true);
                openSection('questions');
              }}
              className="w-full mt-2 px-4 py-2.5 text-xs font-bold text-white bg-sky-600 rounded-lg"
            >
              Tạo bộ câu hỏi
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 md:px-6 py-8 md:py-10">
        {nav === 'games' && activeGame && activeGameMeta ? (
          <GameStageShell
            title={activeGameMeta.title}
            subtitle={`${activeGameMeta.category} · ${activeGameMeta.modeLabel}`}
            onExit={() => setActiveGame(null)}
            packs={packs}
            selectedPackId={activePack.id}
            onSelectPack={setSelectedPackId}
            rosters={
              activeGame === 'lucky-wheel' || activeGame === 'duck-race'
                ? rosters
                : undefined
            }
            selectedRosterId={activeRoster.id}
            onSelectRoster={setSelectedRosterId}
          >
            {({ projectorDark }) => (
              <>
                {activeGame === 'lucky-wheel' && (
                  <LuckyWheelGame
                    roster={activeRoster}
                    pack={activePack}
                    projectorDark={projectorDark}
                    onAwardStudent={handleAwardStudent}
                  />
                )}
                {activeGame === 'duck-race' && (
                  <DuckRaceGame
                    roster={activeRoster}
                    pack={activePack}
                    projectorDark={projectorDark}
                    onAwardStudent={handleAwardStudent}
                  />
                )}
                {activeGame === 'tug-of-war' && (
                  <TugOfWarGame pack={activePack} projectorDark={projectorDark} />
                )}
                {activeGame === 'mystery-box' && (
                  <MysteryBoxGame pack={activePack} projectorDark={projectorDark} />
                )}
                {activeGame === 'golden-bell' && (
                  <GoldenBellGame pack={activePack} projectorDark={projectorDark} />
                )}
              </>
            )}
          </GameStageShell>
        ) : null}

        {nav === 'games' && !activeGame && (
          <div className="space-y-12">
            {/* Hero 2-Column Balanced Split */}
            <section className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-5 py-2">
                  <p className="text-xs font-semibold text-sky-700 tracking-wide">
                    Nền tảng học liệu tương tác cho lớp học
                  </p>
                  <h1 className="text-4xl md:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                    Tổ chức trò chơi dạy học sinh động ngay trên lớp
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                    Khởi động tiết học, gọi tên học sinh công bằng và ôn tập kiến thức bằng
                    Vòng quay may mắn, Đua vịt, Kéo co, Hộp quà bí mật và Rung chuông vàng.
                    Chỉ cần chọn lớp hoặc bộ câu hỏi là trình chiếu được ngay.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => launchGame('lucky-wheel')}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>Mở Vòng Quay May Mắn</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openSection('questions')}
                      className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-slate-700 hover:text-sky-700 transition-colors cursor-pointer"
                    >
                      <span>Soạn bộ câu hỏi</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
                    <SafeIllustration
                      src={HERO_CLASSROOM_IMAGE}
                      alt="Bảng tương tác lớp học hiển thị vòng quay câu hỏi và thẻ kiến thức"
                      fallbackTitle="Lớp học tương tác Bảng Vàng"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* 4-Column Summary Strip below Hero Split */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                {[
                  { value: '5 trò chơi', label: 'Chơi trực tiếp trên máy chiếu' },
                  { value: `${totalQuestions} câu hỏi`, label: 'Có sẵn theo 5 môn học' },
                  { value: `${rosters.length} danh sách lớp`, label: 'Gọi tên & cộng điểm nhanh' },
                  { value: '3 công cụ', label: 'Đếm ngược, chia nhóm, bảng điểm' },
                ].map((stat, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-xl border border-slate-200 px-5 py-4"
                  >
                    <p className="text-xl font-extrabold text-slate-900 tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Quick Pre-Class Context Bar */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h2 className="text-base font-bold text-slate-900">
                  Thiết lập nhanh trước khi vào lớp
                </h2>
                <p className="text-xs text-slate-500">
                  Dữ liệu chọn sẵn sẽ áp dụng ngay khi thầy cô mở bất kỳ trò chơi nào bên dưới.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Users className="w-4 h-4 text-slate-400" />
                  <span>Lớp học:</span>
                  <select
                    value={selectedRosterId}
                    onChange={(e) => setSelectedRosterId(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 outline-none"
                  >
                    {rosters.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.students.length} HS)
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <BookOpen className="w-4 h-4 text-slate-400" />
                  <span>Bộ câu hỏi:</span>
                  <select
                    value={selectedPackId}
                    onChange={(e) => setSelectedPackId(e.target.value)}
                    className="max-w-[240px] px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 outline-none"
                  >
                    {packs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.questions.length} câu)
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            {/* Game Catalog Grid */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                    Kho trò chơi tương tác
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Chọn một hoạt động phù hợp với mục tiêu khởi động, luyện tập hoặc tổng kết bài học.
                  </p>
                </div>

                {/* Segmented Filter Control */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {[
                    { id: 'all' as const, label: 'Tất cả (5)' },
                    { id: 'warmup' as const, label: 'Khởi động & Gọi tên' },
                    { id: 'team' as const, label: 'Đối kháng & Ôn tập' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGameCategoryFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        gameCategoryFilter === tab.id
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGames.map((game) => (
                  <article
                    key={game.id}
                    onClick={() => launchGame(game.id)}
                    className="group bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between transition-colors hover:border-sky-400 cursor-pointer"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-100">
                        {GAME_CARD_IMAGES[game.id] || game.image ? (
                          <SafeIllustration
                            src={GAME_CARD_IMAGES[game.id] || game.image || ''}
                            alt={game.title}
                            fallbackTitle={game.title}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                          />
                        ) : (
                          <GoldenBellIllustration />
                        )}
                      </div>

                      <div className="p-5 space-y-2">
                        {/* Unboxed Zero-Pill Metadata */}
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-sky-700">{game.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{game.duration}</span>
                          <span aria-hidden="true">·</span>
                          <span>{game.modeLabel}</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                          {game.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {game.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          launchGame(game.id);
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-slate-900 text-white group-hover:bg-sky-600 transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Mở trò chơi</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {nav === 'questions' && (
          <QuestionBankManager
            packs={packs}
            onSavePacks={setPacks}
            onLaunchGameWithPack={(gameId, packId) => launchGame(gameId, { packId })}
            openCreateInitially={triggerCreatePack}
            onHandledCreateTrigger={() => setTriggerCreatePack(false)}
          />
        )}

        {nav === 'classes' && (
          <ClassRosterManager
            rosters={rosters}
            onSaveRosters={setRosters}
            onLaunchGameWithRoster={(gameId, rosterId) => launchGame(gameId, { rosterId })}
          />
        )}

        {nav === 'tools' && <ClassroomTools rosters={rosters} />}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Bell className="w-3.5 h-3.5 text-sky-600" />
            <span className="font-semibold text-slate-700">Bảng Vàng</span>
            <span>· Học liệu trò chơi tương tác cho lớp học</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => openSection('games')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Kho trò chơi
            </button>
            <button
              type="button"
              onClick={() => openSection('questions')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Ngân hàng câu hỏi
            </button>
            <button
              type="button"
              onClick={() => openSection('classes')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Danh sách lớp
            </button>
            <button
              type="button"
              onClick={() => openSection('tools')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Công cụ lớp học
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
