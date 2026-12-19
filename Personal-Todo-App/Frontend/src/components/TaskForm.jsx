import { useEffect, useState } from 'react';

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in local time
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Priority values are capitalised because task_model.js uses enum ["Low","Medium","High"]
const empty = { title: '', description: '', priority: 'Medium', dueDate: '' };

export default function TaskForm({ task, onSave, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(
      task
        ? {
            title: task.title,
            description: task.description || '',
            priority: task.priority || 'Medium',
            dueDate: toLocalInput(task.dueDate),
          }
        : empty
    );
    setError('');
  }, [task]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required');
    setSaving(true);
    try {
      await onSave({
        ...form,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
      });
      if (!task) setForm(empty);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card task-form" onSubmit={submit}>
      <h3>{task ? 'Edit task' : 'Add a task'}</h3>
      {error && <div className="alert">{error}</div>}

      <label>
        Title
        <input value={form.title} onChange={set('title')} maxLength={150} placeholder="What needs to be done?" />
      </label>

      <label>
        Description
        <textarea value={form.description} onChange={set('description')} rows={3} maxLength={1000} placeholder="Optional details" />
      </label>

      <div className="row">
        <label>
          Priority
          <select value={form.priority} onChange={set('priority')}>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </label>
        <label>
          Due date &amp; time
          <input type="datetime-local" value={form.dueDate} onChange={set('dueDate')} />
        </label>
      </div>

      <div className="actions">
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : task ? 'Save changes' : 'Add task'}
        </button>
        {task && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
