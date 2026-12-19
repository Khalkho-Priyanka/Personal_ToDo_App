import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';

const TABS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
];

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({ pending: 0, completed: 0, overdue: 0, upcoming: 0 });
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // wait a moment after typing before searching
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([
        api.tasks({ status, priority, sort, search: debounced }),
        api.summary(),
      ]);
      setTasks(list);
      setSummary(s);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, priority, sort, debounced]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (data) => {
    if (editing) {
      await api.updateTask(editing._id, data);
      setEditing(null);
    } else {
      await api.createTask(data);
    }
    await load();
  };

  const toggle = async (task) => {
    try {
      await api.toggleTask(task._id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api.deleteTask(task._id);
      if (editing?._id === task._id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const cards = [
    { key: 'pending', label: 'Pending', value: summary.pending },
    { key: 'upcoming', label: 'Upcoming', value: summary.upcoming },
    { key: 'overdue', label: 'Overdue', value: summary.overdue },
    { key: 'completed', label: 'Completed', value: summary.completed },
  ];

  return (
    <main className="container">
      <section className="stats">
        {cards.map((c) => (
          <button
            key={c.key}
            className={`stat stat-${c.key} ${status === c.key ? 'active' : ''}`}
            onClick={() => setStatus(status === c.key ? '' : c.key)}
          >
            <span className="stat-value">{c.value}</span>
            <span className="stat-label">{c.label}</span>
          </button>
        ))}
      </section>

      <div className="layout">
        <aside>
          <TaskForm task={editing} onSave={save} onCancel={() => setEditing(null)} />
        </aside>

        <section>
          <div className="card">
            <div className="tabs">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  className={status === t.key ? 'tab active' : 'tab'}
                  onClick={() => setStatus(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="filters">
              <input
                type="search"
                placeholder="Search tasks…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="">All priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="due">Due date</option>
              </select>
            </div>

            {error && <div className="alert">{error}</div>}

            {loading ? (
              <p className="muted">Loading tasks…</p>
            ) : tasks.length === 0 ? (
              <p className="muted empty">No tasks here yet.</p>
            ) : (
              <ul className="task-list">
                {tasks.map((t) => (
                  <TaskItem key={t._id} task={t} onToggle={toggle} onEdit={setEditing} onDelete={remove} />
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
