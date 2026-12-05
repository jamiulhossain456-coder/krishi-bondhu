import { useState } from 'react';
import { CalendarDays, Check, Plus, Trash2 } from 'lucide-react';
import type { Language } from '../../types';
import { loadFarmTasks, saveFarmTasks, type FarmTask } from '../../lib/farmTasks';

function dateLabel(value: string, lang: Language): string {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

function todayKey(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function FarmTaskBoard({ lang, onToast }: { lang: Language; onToast: (message: string) => void }) {
  const [tasks, setTasks] = useState<FarmTask[]>(loadFarmTasks);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(todayKey);
  const [adding, setAdding] = useState(false);

  const persist = (nextTasks: FarmTask[]) => {
    setTasks(nextTasks);
    if (!saveFarmTasks(nextTasks)) {
      onToast(lang === 'bn' ? 'ব্রাউজারের স্থান কম বা সুরক্ষা নিষেধ করছে। কাজ সংরক্ষণ হয়নি।' : 'Browser storage is unavailable. The task was not saved.');
    }
  };

  const addTask = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      onToast(lang === 'bn' ? 'কাজের নাম লিখুন।' : 'Enter a task name.');
      return;
    }
    const nextTask: FarmTask = {
      id: `task-${Date.now()}`,
      title: cleanTitle,
      titleBn: cleanTitle,
      dueDate,
      completed: false,
      createdAt: Date.now(),
    };
    persist([...tasks, nextTask].sort((a, b) => a.dueDate.localeCompare(b.dueDate)));
    setTitle('');
    setDueDate(todayKey());
    setAdding(false);
    onToast(lang === 'bn' ? 'নতুন কৃষি কাজ যোগ হয়েছে।' : 'New farm task added.');
  };

  const toggleTask = (id: string) => {
    persist(tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  };

  const removeTask = (id: string) => {
    persist(tasks.filter((task) => task.id !== id));
  };

  const clearCompleted = () => {
    persist(tasks.filter((task) => !task.completed));
  };

  const completedCount = tasks.filter((task) => task.completed).length;
  const openCount = tasks.length - completedCount;

  return (
    <section className="rounded-3xl border border-emerald-100 bg-white p-4 shadow-soft sm:p-5" aria-labelledby="farm-task-heading">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-700">{lang === 'bn' ? 'আজকের খামার পরিকল্পনা' : 'Today’s farm plan'}</p>
          <h2 id="farm-task-heading" className="mt-1 text-xl font-extrabold text-slate-900">{lang === 'bn' ? 'কাজের তালিকা' : 'Farm tasks'}</h2>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {lang === 'bn'
              ? `${openCount}টি বাকি · ${completedCount}টি সম্পন্ন`
              : `${openCount} open · ${completedCount} completed`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding((old) => !old)}
          aria-expanded={adding}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-900"
        >
          <Plus size={15} />{lang === 'bn' ? 'নতুন' : 'Add'}
        </button>
      </div>

      {adding && (
        <div className="mt-4 grid gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <label className="sr-only" htmlFor="farm-task-title">{lang === 'bn' ? 'কাজের নাম' : 'Task name'}</label>
          <input
            id="farm-task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') addTask(); }}
            placeholder={lang === 'bn' ? 'কাজের নাম লিখুন' : 'Enter task name'}
            className="min-h-11 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500"
          />
          <label className="sr-only" htmlFor="farm-task-date">{lang === 'bn' ? 'কাজের তারিখ' : 'Task date'}</label>
          <input
            id="farm-task-date"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 outline-none focus:border-emerald-500"
          />
          <button type="button" onClick={addTask} className="min-h-11 rounded-xl bg-emerald-700 px-4 text-xs font-extrabold text-white hover:bg-emerald-800">
            {lang === 'bn' ? 'যোগ করুন' : 'Add task'}
          </button>
        </div>
      )}

      <div className="mt-4 space-y-2">
        {tasks.length ? tasks.map((task) => (
          <div key={task.id} className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${task.completed ? 'border-slate-100 bg-slate-50' : 'border-slate-100 bg-white hover:border-emerald-100'}`}>
            <button
              type="button"
              onClick={() => toggleTask(task.id)}
              aria-pressed={task.completed}
              aria-label={task.completed
                ? (lang === 'bn' ? 'কাজটি অসম্পন্ন করুন' : 'Mark task incomplete')
                : (lang === 'bn' ? 'কাজটি সম্পন্ন করুন' : 'Mark task complete')}
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition ${task.completed ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-200 bg-white text-transparent hover:border-emerald-400'}`}
            >
              <Check size={16} strokeWidth={3} />
            </button>
            <div className="min-w-0 flex-1">
              <p className={`truncate text-sm font-bold ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                {lang === 'bn' ? task.titleBn : task.title}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                <CalendarDays size={11} />{dateLabel(task.dueDate, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeTask(task.id)}
              aria-label={lang === 'bn' ? 'কাজ মুছুন' : 'Delete task'}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-300 opacity-70 transition hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <Trash2 size={15} />
            </button>
          </div>
        )) : (
          <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-xs font-semibold text-slate-400">
            {lang === 'bn' ? 'কোনো কাজ নেই। নতুন কাজ যোগ করুন।' : 'No tasks yet. Add a farm task.'}
          </div>
        )}
      </div>

      {completedCount > 0 && (
        <button type="button" onClick={clearCompleted} className="mt-3 text-[11px] font-extrabold text-slate-400 underline decoration-slate-200 underline-offset-4 hover:text-rose-600">
          {lang === 'bn' ? 'সম্পন্ন কাজগুলো মুছুন' : 'Clear completed tasks'}
        </button>
      )}
    </section>
  );
}
