import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  Users,
} from 'lucide-react';
import { ClassRoster, TeamScore } from '../types';
import { soundFX } from '../utils/sound';

interface ClassroomToolsProps {
  rosters: ClassRoster[];
}

export const ClassroomTools: React.FC<ClassroomToolsProps> = ({ rosters }) => {
  const [activeTool, setActiveTool] = useState<'timer' | 'groups' | 'scoreboard'>('timer');

  // Timer State
  const [presetSec, setPresetSec] = useState(180);
  const [timeLeft, setTimeLeft] = useState(180);
  const [running, setRunning] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(3);

  // Random Group State
  const [selectedRosterId, setSelectedRosterId] = useState(rosters[0]?.id || '');
  const [groupCount, setGroupCount] = useState(4);
  const [groups, setGroups] = useState<string[][]>([]);
  const [copiedGroups, setCopiedGroups] = useState(false);

  // Scoreboard State
  const [teams, setTeams] = useState<TeamScore[]>([
    { id: 'sb-1', name: 'Tổ 1', score: 0, colorKey: 'sky' },
    { id: 'sb-2', name: 'Tổ 2', score: 0, colorKey: 'emerald' },
    { id: 'sb-3', name: 'Tổ 3', score: 0, colorKey: 'amber' },
    { id: 'sb-4', name: 'Tổ 4', score: 0, colorKey: 'rose' },
  ]);

  useEffect(() => {
    if (!running) return;
    if (timeLeft <= 0) {
      setRunning(false);
      soundFX.playBell();
      return;
    }
    const id = setTimeout(() => {
      const next = timeLeft - 1;
      setTimeLeft(next);
      if (next <= 5 && next > 0) soundFX.playTick(720);
    }, 1000);
    return () => clearTimeout(id);
  }, [running, timeLeft]);

  const applyPreset = (seconds: number) => {
    setRunning(false);
    setPresetSec(seconds);
    setTimeLeft(seconds);
  };

  const generateGroups = () => {
    const roster = rosters.find((r) => r.id === selectedRosterId) || rosters[0];
    if (!roster || roster.students.length === 0) return;
    const shuffled = [...roster.students.map((s) => s.name)];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const buckets: string[][] = Array.from({ length: groupCount }, () => []);
    shuffled.forEach((name, idx) => {
      buckets[idx % groupCount].push(name);
    });
    setGroups(buckets);
    soundFX.playCorrect();
  };

  const copyGroupsText = async () => {
    if (groups.length === 0) return;
    const text = groups
      .map((members, idx) => `Nhóm ${idx + 1}: ${members.join(', ')}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedGroups(true);
      setTimeout(() => setCopiedGroups(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedClock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Công cụ tổ chức lớp học
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Đồng hồ đếm ngược, chia nhóm ngẫu nhiên và bảng điểm thi đua trình chiếu trực tiếp.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTool('timer')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              activeTool === 'timer' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Đồng hồ đếm ngược</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('groups')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              activeTool === 'groups' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Chia nhóm ngẫu nhiên</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('scoreboard')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              activeTool === 'scoreboard' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <span>Bảng điểm thi đua</span>
          </button>
        </div>
      </div>

      {/* Tool 1: Classroom Timer */}
      {activeTool === 'timer' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-6 max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: '30 giây', sec: 30 },
              { label: '1 phút', sec: 60 },
              { label: '3 phút', sec: 180 },
              { label: '5 phút', sec: 300 },
              { label: '10 phút', sec: 600 },
            ].map((p) => (
              <button
                key={p.sec}
                type="button"
                onClick={() => applyPreset(p.sec)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                  presetSec === p.sec
                    ? 'bg-sky-600 border-sky-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}

            <div className="flex items-center gap-1.5 ml-2">
              <input
                type="number"
                min={1}
                max={60}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Math.max(1, Number(e.target.value)))}
                className="w-16 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 text-center"
              />
              <button
                type="button"
                onClick={() => applyPreset(customMinutes * 60)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Đặt phút
              </button>
            </div>
          </div>

          <div
            className={`text-7xl md:text-8xl font-extrabold font-mono tabular-nums tracking-tight py-4 ${
              timeLeft === 0
                ? 'text-rose-600'
                : timeLeft <= 10
                ? 'text-amber-600'
                : 'text-slate-900'
            }`}
          >
            {formattedClock}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (timeLeft === 0) setTimeLeft(presetSec);
                setRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 px-7 py-3 text-sm font-bold rounded-xl bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{running ? 'Tạm dừng' : timeLeft === 0 ? 'Chạy lại' : 'Bắt đầu'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setTimeLeft(presetSec);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Đặt lại</span>
            </button>
          </div>
        </div>
      )}

      {/* Tool 2: Random Group Generator */}
      {activeTool === 'groups' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Chọn lớp:</span>
                <select
                  value={selectedRosterId}
                  onChange={(e) => setSelectedRosterId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  {rosters.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.students.length} HS)
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Số nhóm:</span>
                <select
                  value={groupCount}
                  onChange={(e) => setGroupCount(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  {[2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} nhóm
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center gap-2">
              {groups.length > 0 && (
                <button
                  type="button"
                  onClick={copyGroupsText}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {copiedGroups ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedGroups ? 'Đã sao chép' : 'Sao chép danh sách'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={generateGroups}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Chia nhóm ngẫu nhiên</span>
              </button>
            </div>
          </div>

          {groups.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Chọn lớp và số nhóm cần chia, sau đó nhấn “Chia nhóm ngẫu nhiên”.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {groups.map((members, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <h4 className="font-bold text-slate-900">Nhóm {idx + 1}</h4>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {members.length} HS
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {members.map((name, mIdx) => (
                      <li key={mIdx} className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          {mIdx + 1}.
                        </span>
                        <span className="font-medium">{name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tool 3: Live Team Scoreboard */}
      {activeTool === 'scoreboard' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setTeams((prev) => prev.map((t) => ({ ...t, score: 0 })))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại tất cả về 0</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {teams.map((team) => (
              <div
                key={team.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-center"
              >
                <input
                  type="text"
                  value={team.name}
                  onChange={(e) =>
                    setTeams((prev) =>
                      prev.map((t) => (t.id === team.id ? { ...t, name: e.target.value } : t))
                    )
                  }
                  className="text-lg font-bold text-center w-full border-b border-transparent focus:border-sky-500 outline-none pb-1"
                />
                <div className="text-5xl font-extrabold font-mono text-sky-700 tabular-nums py-2">
                  {team.score}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTeams((prev) =>
                        prev.map((t) =>
                          t.id === team.id ? { ...t, score: Math.max(0, t.score - 5) } : t
                        )
                      )
                    }
                    className="px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />5
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playCorrect();
                      setTeams((prev) =>
                        prev.map((t) =>
                          t.id === team.id ? { ...t, score: t.score + 5 } : t
                        )
                      );
                    }}
                    className="px-3 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />5
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playWin();
                      setTeams((prev) =>
                        prev.map((t) =>
                          t.id === team.id ? { ...t, score: t.score + 10 } : t
                        )
                      );
                    }}
                    className="px-3 py-2 text-xs font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    10
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
