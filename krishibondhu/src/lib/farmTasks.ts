export interface FarmTask {
  id: string;
  title: string;
  titleBn: string;
  dueDate: string;
  completed: boolean;
  createdAt: number;
}

const STORAGE_KEY = 'krishibondhu.farm-tasks.v1';

function dateKey(offset: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function createDefaultFarmTasks(): FarmTask[] {
  const now = Date.now();
  return [
    { id: 'morning-irrigation', title: 'Morning irrigation check', titleBn: 'সকালের সেচ পরীক্ষা', dueDate: dateKey(0), completed: false, createdAt: now },
    { id: 'leaf-inspection', title: 'Inspect potato leaves', titleBn: 'আলুর পাতা পরীক্ষা', dueDate: dateKey(0), completed: false, createdAt: now + 1 },
    { id: 'market-record', title: 'Record today’s market price', titleBn: 'আজকের বাজারদর লিখুন', dueDate: dateKey(1), completed: false, createdAt: now + 2 },
  ];
}

export function loadFarmTasks(): FarmTask[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultFarmTasks();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createDefaultFarmTasks();
    return parsed.filter((task): task is FarmTask =>
      typeof task?.id === 'string'
      && typeof task?.title === 'string'
      && typeof task?.titleBn === 'string'
      && typeof task?.dueDate === 'string'
      && typeof task?.completed === 'boolean'
      && typeof task?.createdAt === 'number'
    );
  } catch {
    return createDefaultFarmTasks();
  }
}

export function saveFarmTasks(tasks: FarmTask[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}
