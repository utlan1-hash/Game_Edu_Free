import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Monitor,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ClassRoster, QuestionPack } from '../types';
import { soundFX } from '../utils/sound';

interface GameStageShellProps {
  title: string;
  subtitle: string;
  onExit: () => void;
  packs?: QuestionPack[];
  selectedPackId?: string;
  onSelectPack?: (packId: string) => void;
  rosters?: ClassRoster[];
  selectedRosterId?: string;
  onSelectRoster?: (rosterId: string) => void;
  children: (ctx: { projectorDark: boolean }) => React.ReactNode;
}

export const GameStageShell: React.FC<GameStageShellProps> = ({
  title,
  subtitle,
  onExit,
  packs,
  selectedPackId,
  onSelectPack,
  rosters,
  selectedRosterId,
  onSelectRoster,
  children,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [projectorDark, setProjectorDark] = useState(false);
  const [muted, setMuted] = useState(soundFX.isMuted());

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setExpanded(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleExpand = async () => {
    if (!expanded) {
      setExpanded(true);
      try {
        if (stageRef.current?.requestFullscreen) {
          await stageRef.current.requestFullscreen();
        }
      } catch {
        // Fallback to CSS fixed overlay when iframe restricts native fullscreen
      }
    } else {
      setExpanded(false);
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // ignore
      }
    }
  };

  const toggleMute = () => {
    const next = !muted;
    soundFX.setMuted(next);
    setMuted(next);
  };

  return (
    <div
      ref={stageRef}
      className={`transition-colors duration-200 ${
        expanded
          ? 'fixed inset-0 z-50 overflow-y-auto p-4 md:p-6'
          : 'rounded-2xl border p-4 md:p-6'
      } ${
        projectorDark
          ? 'dark bg-[#0F172A] text-slate-100 border-slate-800'
          : 'bg-white text-slate-900 border-slate-200'
      }`}
    >
      {/* Workspace Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b ${
          projectorDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className={`inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              projectorDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kho trò chơi</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-xl font-bold tracking-tight truncate">{title}</h2>
            <p
              className={`text-xs truncate ${
                projectorDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {rosters && rosters.length > 0 && onSelectRoster && (
            <label className="flex items-center gap-2 text-xs font-medium">
              <span className={projectorDark ? 'text-slate-400' : 'text-slate-600'}>
                Lớp:
              </span>
              <select
                value={selectedRosterId}
                onChange={(e) => onSelectRoster(e.target.value)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border outline-none cursor-pointer ${
                  projectorDark
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                {rosters.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.students.length} HS)
                  </option>
                ))}
              </select>
            </label>
          )}

          {packs && packs.length > 0 && onSelectPack && (
            <label className="flex items-center gap-2 text-xs font-medium">
              <span className={projectorDark ? 'text-slate-400' : 'text-slate-600'}>
                Bộ câu hỏi:
              </span>
              <select
                value={selectedPackId}
                onChange={(e) => onSelectPack(e.target.value)}
                className={`max-w-[240px] px-3 py-2 text-xs font-medium rounded-lg border outline-none cursor-pointer ${
                  projectorDark
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                {packs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.questions.length} câu)
                  </option>
                ))}
              </select>
            </label>
          )}

          <button
            type="button"
            onClick={() => setProjectorDark((d) => !d)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              projectorDark
                ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            title="Chuyển nền bảng tối cho máy chiếu"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>{projectorDark ? 'Nền sáng' : 'Nền máy chiếu'}</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              projectorDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{muted ? 'Đang tắt tiếng' : 'Âm thanh'}</span>
          </button>

          <button
            type="button"
            onClick={toggleExpand}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {expanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Thu nhỏ</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Toàn màn hình</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Game Stage */}
      <div>{children({ projectorDark })}</div>
    </div>
  );
};
