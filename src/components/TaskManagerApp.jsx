import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Plus, Trash2, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { subscribeTasks, saveTasks } from "@/firebase";

const initialMembers = [
  {
    id: 2,
    name: "Jackson",
    color: "bg-blue-500",
    tasks: [],
  },
  {
    id: 1,
    name: "Flora",
    color: "bg-pink-500",
    tasks: [],
  },
];

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function applyDayLogic(savedData) {
  if (!savedData || !savedData.members) return null;
  const { date, members } = savedData;
  const isNewDay = date !== getToday();
  if (isNewDay) {
    return initialMembers.map((def) => {
      const savedMember = members.find((m) => m.id === def.id);
      if (!savedMember) return def;
      return { ...def, tasks: (savedMember.tasks || []).filter((t) => !t.done) };
    });
  }
  return initialMembers.map((def) => {
    const savedMember = members.find((m) => m.id === def.id);
    if (!savedMember) return def;
    return { ...def, tasks: savedMember.tasks || [] };
  });
}

function AvatarCircle({ label, color }) {
  return (
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm ${color}`}
    >
      {label.slice(0, 2).toUpperCase()}
    </div>
  );
}

function MemberCard({ member, onAddTask, onToggleTask, onDeleteTask, onMarkAllDone }) {
  const [draft, setDraft] = useState("");

  const completedCount = member.tasks.filter((task) => task.done).length;
  const allDone = member.tasks.length > 0 && completedCount === member.tasks.length;

  const handleAdd = () => {
    const value = draft.trim();
    if (!value) return;
    onAddTask(member.id, value);
    setDraft("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card className="h-full rounded-2xl border border-slate-200 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
          <div className="flex items-center gap-3">
            <AvatarCircle label={member.name} color={member.color} />
            <div>
              <CardTitle className="text-base font-semibold text-slate-800">
                {member.name}
              </CardTitle>
              <p className="text-xs text-slate-500">
                {member.tasks.length} task{member.tasks.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant={allDone ? "default" : "secondary"}
            className="rounded-full text-xs"
            onClick={() => onMarkAllDone(member.id)}
            disabled={member.tasks.length === 0}
          >
            <Check className="mr-1 h-3.5 w-3.5" />
            All done
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
              }}
              placeholder={`Add a task for ${member.name}...`}
              className="rounded-xl"
            />
            <Button onClick={handleAdd} className="rounded-xl">
              <Plus className="mr-1 h-4 w-4" />
              Add
            </Button>
          </div>

          <div className="min-h-[120px] rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3">
            {member.tasks.length === 0 ? (
              <div className="flex h-full min-h-[92px] items-center justify-center text-center text-sm text-slate-400">
                No tasks yet — add one above.
              </div>
            ) : (
              <div className="space-y-2">
                {member.tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2"
                  >
                    <button
                      className="flex flex-1 items-center gap-3 text-left"
                      onClick={() => onToggleTask(member.id, task.id)}
                    >
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-full border text-white ${
                          task.done
                            ? "border-emerald-500 bg-emerald-500"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {task.done ? <Check className="h-3.5 w-3.5" /> : null}
                      </div>
                      <span
                        className={`text-sm ${
                          task.done ? "text-slate-400 line-through" : "text-slate-700"
                        }`}
                      >
                        {task.text}
                      </span>
                    </button>

                    <div className="ml-3 flex items-center gap-2">
                      <Badge variant="secondary" className="rounded-full">
                        {task.done ? "Done" : "Pending"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full text-slate-500 hover:text-red-500"
                        onClick={() => onDeleteTask(member.id, task.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{completedCount} completed</span>
            <span>{member.tasks.length - completedCount} remaining</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function TaskManagerApp() {
  const [members, setMembers] = useState(initialMembers);
  const [loaded, setLoaded] = useState(false);
  const skipNextSync = useRef(false);

  // Subscribe to Firebase for real-time sync
  useEffect(() => {
    const unsubscribe = subscribeTasks((data) => {
      if (skipNextSync.current) {
        skipNextSync.current = false;
        return;
      }
      if (data) {
        const resolved = applyDayLogic(data);
        if (resolved) setMembers(resolved);
      }
      setLoaded(true);
    });
    return unsubscribe;
  }, []);

  // Save to Firebase whenever tasks change (after initial load)
  const saveToFirebase = (updatedMembers) => {
    skipNextSync.current = true;
    saveTasks({ date: getToday(), members: updatedMembers });
  };

  const addTask = (memberId, text) => {
    setMembers((current) => {
      const updated = current.map((member) =>
        member.id === memberId
          ? {
              ...member,
              tasks: [
                {
                  id: crypto.randomUUID(),
                  text,
                  done: false,
                },
                ...member.tasks,
              ],
            }
          : member
      );
      saveToFirebase(updated);
      return updated;
    });
  };

  const toggleTask = (memberId, taskId) => {
    setMembers((current) => {
      const updated = current.map((member) =>
        member.id === memberId
          ? {
              ...member,
              tasks: member.tasks.map((task) =>
                task.id === taskId ? { ...task, done: !task.done } : task
              ),
            }
          : member
      );
      saveToFirebase(updated);
      return updated;
    });
  };

  const deleteTask = (memberId, taskId) => {
    setMembers((current) => {
      const updated = current.map((member) =>
        member.id === memberId
          ? {
              ...member,
              tasks: member.tasks.filter((task) => task.id !== taskId),
            }
          : member
      );
      saveToFirebase(updated);
      return updated;
    });
  };

  const markAllDone = (memberId) => {
    setMembers((current) => {
      const updated = current.map((member) =>
        member.id === memberId
          ? {
              ...member,
              tasks: member.tasks.map((task) => ({ ...task, done: true })),
            }
          : member
      );
      saveToFirebase(updated);
      return updated;
    });
  };

  const stats = useMemo(() => {
    const totalMembers = members.length;
    const totalTasks = members.reduce((sum, member) => sum + member.tasks.length, 0);
    const completedTasks = members.reduce(
      (sum, member) => sum + member.tasks.filter((task) => task.done).length,
      0
    );
    return { totalMembers, totalTasks, completedTasks };
  }, [members]);

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-6 text-white shadow-lg md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-slate-300">
              <Users className="h-4 w-4" />
              <span className="text-sm">Family Task Manager</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Task Manager</h1>
            <p className="mt-1 text-sm text-slate-300">
              Assign tasks to each person and track progress in one place.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-xs text-slate-300">Members</p>
              <p className="text-xl font-semibold">{stats.totalMembers}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-xs text-slate-300">Tasks</p>
              <p className="text-xl font-semibold">{stats.totalTasks}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-xs text-slate-300">Done</p>
              <p className="text-xl font-semibold">{stats.completedTasks}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 grid-cols-1 md:grid-cols-2">
          {members.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              onAddTask={addTask}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
              onMarkAllDone={markAllDone}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
