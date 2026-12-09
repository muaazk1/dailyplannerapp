/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the Planner.jsx page for the Daily Planner app. It is responsible for rendering the planner interface and managing the task list.
*/

import { useEffect, useState } from 'react';
import Weather from './Weather.jsx';

const today = () => new Date().toLocaleDateString('en-CA');

/**
 * The formatDate function that formats a date string for display.
 * @param {string} dateStr - The date string to format.
 * @returns {string} The formatted date string.
 */
function formatDate(dateStr) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric'
  });
}

/**
 * The TaskItem component that renders a single task item and manages its state.
 * @param {Object} props - The component props.
 * @param {Object} props.task - The task object to render.
 * @param {Function} props.onChange - The callback function to be called when the task is updated.
 * @param {Function} props.onDelete - The callback function to be called when the task is deleted.
 * @param {Function} props.onError - The callback function to be called when an error occurs.
 * @returns {JSX.Element} The rendered TaskItem component.
 */
function TaskItem({ task, onChange, onDelete, onError }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task);

  /**
   * The save function that saves the updated task to the server.
   * @param {Object} updated - The updated task object.
   * @returns {Promise<boolean>} A promise that resolves to true if the save was successful, false otherwise.
   */
  async function save(updated) {
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updated)
      });
      const saved = await res.json();
      if (!res.ok) throw new Error(saved.error || 'Something went wrong');
      onChange(saved);
      return true;
    } catch (err) {
      onError(err.message);
      return false;
    }
  }

  /**
   * The handleEditSubmit function that handles the submission of the edit form.
   * @param {Object} e - The event object.
   */
  async function handleEditSubmit(e) {
    e.preventDefault();
    if (await save(draft)) setEditing(false);
  }

  /**
   * If the component is in editing mode, render the edit form. Otherwise, render the task item with its details and actions.
   */
  if (editing) {
    return (
      <li className="task editing">
        <form onSubmit={handleEditSubmit}>
          <label>Title
            <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required maxLength={200} />
          </label>
          <label>Notes
            <input value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} maxLength={1000} />
          </label>
          <div className="row">
            <button type="submit">Save</button>
            <button type="button" className="ghost" onClick={() => { setDraft(task); setEditing(false); }}>Cancel</button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`task${task.completed ? ' done' : ''}`}>
      <input type="checkbox" checked={task.completed} 
        onChange={() => save({ ...task, completed: !task.completed })} />
      <div className="body">
        <p className="title">{task.title}</p>
        {task.notes && (
          <p className="meta">
            {task.notes}
          </p>
        )}
      </div>
      <div className="actions">
        <button className="ghost" onClick={() => { setDraft(task); setEditing(true); }}>Edit</button>
        <button className="ghost danger" onClick={() => onDelete(task)}>Delete</button>
      </div>
    </li>
  );
}

/** * The Planner component that renders the planner interface and manages the task list.
 * @returns {JSX.Element} The rendered Planner component.
 */
export default function Planner() {
  const [date, setDate] = useState(today());
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', notes: '' });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function loadTasks() {
      try {
        const res = await fetch(`/api/tasks?date=${date}`, { credentials: 'include' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Something went wrong');
        if (!cancelled) { setTasks(data); setError(''); }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadTasks();
    return () => { cancelled = true; };
  }, [date]);

  /**
   * The handleAdd function that handles the submission of the add task form.
   * @param {Object} e - The event object.
   */
  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title: form.title, notes: form.notes, due_date: date, completed: false })
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error || 'Something went wrong');
      setTasks((prev) => [...prev, created]);
      setForm({ title: '', notes: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  /**
   * The handleDelete function that handles the deletion of a task.
   * @param {Object} task - The task object to delete.
   */
  async function handleDelete(task) {
    setError('');
    try {
      const res = await fetch(`/api/tasks/${task.id}`, { method: 'DELETE', credentials: 'include' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Something went wrong');
      }
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      setError(err.message);
    }
  }

  /**
   * The handleChange function that handles the update of a task.
   * @param {Object} saved - The updated task object.
   */
  function handleChange(saved) {
    setTasks((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
  }

  const doneCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="planner">
      <section>
        <div className="day-header">
          <div>
            <h2 id="day-title">{formatDate(date)}</h2>
            <p className="count">{tasks.length ? `${doneCount} of ${tasks.length} done` : 'Nothing planned yet'}</p>
          </div>
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)}/>
        </div>

        <form className="add" onSubmit={handleAdd}>
          <label>What needs doing?
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={200} />
          </label>
          <label>Notes
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={1000} />
          </label>
          <button type="submit">Add task</button>
        </form>

        {error && <p className="error" role="alert">{error}</p>}
        {loading ? (
          <p className="status" role="status">Loading tasks…</p>
        ) : (
          <ul className="tasks">
            {tasks.map((t) => (
              <TaskItem key={t.id} task={t} onChange={handleChange} onDelete={handleDelete} onError={setError} />
            ))}
          </ul>
        )}
        {!loading && tasks.length === 0 && <p className="empty">Add your first task for this day above.</p>}
      </section>
      <Weather date={date} />
    </div>
  );
}

