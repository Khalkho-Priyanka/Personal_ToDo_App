const fmt = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const overdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();
  const priority = task.priority || 'Medium';

  return (
    <li className={`task ${task.completed ? 'done' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        aria-label={task.completed ? 'Reopen task' : 'Mark complete'}
      />
      <div className="task-body">
        <div className="task-title">
          {task.title}
          <span className={`badge badge-${priority.toLowerCase()}`}>{priority}</span>
          {overdue && <span className="badge badge-overdue">overdue</span>}
        </div>
        {task.description && <p className="task-desc">{task.description}</p>}
        {task.dueDate && <div className="muted small">Due {fmt(task.dueDate)}</div>}
      </div>
      <div className="task-actions">
        <button className="btn btn-ghost" onClick={() => onEdit(task)}>Edit</button>
        <button className="btn btn-danger" onClick={() => onDelete(task)}>Delete</button>
      </div>
    </li>
  );
}
