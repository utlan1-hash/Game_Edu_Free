import React, { useState } from 'react';
import { Minus, Plus, RotateCcw, Trash2, UserPlus, Users } from 'lucide-react';
import { ClassRoster, GameId } from '../types';

interface ClassRosterManagerProps {
  rosters: ClassRoster[];
  onSaveRosters: (rosters: ClassRoster[]) => void;
  onLaunchGameWithRoster: (gameId: GameId, rosterId: string) => void;
}

export const ClassRosterManager: React.FC<ClassRosterManagerProps> = ({
  rosters,
  onSaveRosters,
  onLaunchGameWithRoster,
}) => {
  const [selectedId, setSelectedId] = useState(rosters[0]?.id || '');
  const [newClassName, setNewClassName] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [bulkStudents, setBulkStudents] = useState('');
  const [showBulkModal, setShowBulkModal] = useState(false);

  const activeRoster = rosters.find((r) => r.id === selectedId) || rosters[0];

  const updateRoster = (updated: ClassRoster) => {
    onSaveRosters(rosters.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    const created: ClassRoster = {
      id: `class-${Date.now()}`,
      name: newClassName.trim(),
      grade: 'Tùy chỉnh',
      students: [],
    };
    onSaveRosters([...rosters, created]);
    setSelectedId(created.id);
    setNewClassName('');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoster || !newStudentName.trim()) return;
    updateRoster({
      ...activeRoster,
      students: [
        ...activeRoster.students,
        {
          id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: newStudentName.trim(),
          points: 0,
        },
      ],
    });
    setNewStudentName('');
  };

  const handleBulkAddStudents = () => {
    if (!activeRoster || !bulkStudents.trim()) return;
    const names = bulkStudents
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const added = names.map((name, idx) => ({
      id: `stu-${Date.now()}-${idx}`,
      name,
      points: 0,
    }));
    updateRoster({
      ...activeRoster,
      students: [...activeRoster.students, ...added],
    });
    setBulkStudents('');
    setShowBulkModal(false);
  };

  const adjustPoints = (studentId: string, delta: number) => {
    if (!activeRoster) return;
    updateRoster({
      ...activeRoster,
      students: activeRoster.students.map((s) =>
        s.id === studentId ? { ...s, points: Math.max(0, s.points + delta) } : s
      ),
    });
  };

  const removeStudent = (studentId: string) => {
    if (!activeRoster) return;
    updateRoster({
      ...activeRoster,
      students: activeRoster.students.filter((s) => s.id !== studentId),
    });
  };

  const resetAllPoints = () => {
    if (!activeRoster) return;
    updateRoster({
      ...activeRoster,
      students: activeRoster.students.map((s) => ({ ...s, points: 0 })),
    });
  };

  const deleteRoster = (id: string) => {
    if (rosters.length <= 1) return;
    const remaining = rosters.filter((r) => r.id !== id);
    onSaveRosters(remaining);
    setSelectedId(remaining[0].id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Danh sách lớp & Điểm thi đua
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Đồng bộ trực tiếp với Vòng quay may mắn, Đua vịt và Chia nhóm ngẫu nhiên.
          </p>
        </div>

        <form onSubmit={handleCreateClass} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Tên lớp mới (vd: 6A2)..."
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-white outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm lớp</span>
          </button>
        </form>
      </div>

      {/* Class Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {rosters.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedId(r.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeRoster?.id === r.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r.name} ({r.students.length})
            </button>
          ))}
        </div>

        {activeRoster && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onLaunchGameWithRoster('lucky-wheel', activeRoster.id)}
              className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              Quay gọi tên lớp này
            </button>
            <button
              type="button"
              onClick={() => onLaunchGameWithRoster('duck-race', activeRoster.id)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Đua vịt lớp này
            </button>
            {rosters.length > 1 && (
              <button
                type="button"
                onClick={() => deleteRoster(activeRoster.id)}
                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                title="Xóa lớp này"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {activeRoster && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 space-y-5">
          {/* Add student controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <form onSubmit={handleAddStudent} className="flex items-center gap-2 flex-1 min-w-[240px]">
              <input
                type="text"
                placeholder="Nhập họ tên học sinh để thêm..."
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                className="flex-1 max-w-sm px-3.5 py-2 text-sm rounded-lg border border-slate-200 outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Thêm học sinh</span>
              </button>
            </form>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBulkModal((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Dán danh sách nhiều tên</span>
              </button>
              <button
                type="button"
                onClick={resetAllPoints}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại điểm 0</span>
              </button>
            </div>
          </div>

          {showBulkModal && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <p className="text-xs font-semibold text-slate-700">
                Dán danh sách họ tên học sinh (mỗi học sinh 1 dòng):
              </p>
              <textarea
                rows={4}
                value={bulkStudents}
                onChange={(e) => setBulkStudents(e.target.value)}
                placeholder={'Nguyễn Văn A\nTrần Thị B\nLê Hoàng C'}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white outline-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBulkAddStudents}
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                >
                  Thêm vào lớp
                </button>
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          )}

          {/* Roster Table */}
          {activeRoster.students.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Lớp này chưa có học sinh. Hãy thêm từng bạn hoặc dán danh sách ở trên.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 px-3 w-14">STT</th>
                    <th className="py-2.5 px-3">Họ và tên</th>
                    <th className="py-2.5 px-3 text-right">Điểm thi đua</th>
                    <th className="py-2.5 px-3 text-right w-44">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {activeRoster.students.map((stu, idx) => (
                    <tr key={stu.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{stu.name}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-sky-700 tabular-nums">
                        {stu.points}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => adjustPoints(stu.id, -5)}
                            className="w-7 h-7 rounded-md border border-slate-200 inline-flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                            title="Trừ 5 điểm"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustPoints(stu.id, 5)}
                            className="w-7 h-7 rounded-md bg-sky-600 text-white inline-flex items-center justify-center hover:bg-sky-700 cursor-pointer"
                            title="Cộng 5 điểm"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeStudent(stu.id)}
                            className="w-7 h-7 rounded-md text-rose-600 inline-flex items-center justify-center hover:bg-rose-50 cursor-pointer ml-1"
                            title="Xóa học sinh"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
