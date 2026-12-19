
import { useEffect, useState } from 'react';
import './App.css';

const starterTasks = [
  {
    id: 1,
    title: 'Complete React Project',
    description: 'Finish my semester project.',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 2,
    title: 'Study for HAT',
    description: 'Prepare notes and practice questions.',
    priority: 'Medium',
    status: 'Completed',
  },
  {
    id: 3,
    title: 'Design Portfolio',
    description: 'Work on my personal portfolio.',
    priority: 'Low',
    status: 'Pending',
  },
  {
    id: 4,
    title: 'Read a Book',
    description: 'Read for thirty minutes.',
    priority: 'Low',
    status: 'Completed',
  },
];

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem('taskflow-tasks');
      return savedTasks ? JSON.parse(savedTasks) : starterTasks;
    } catch {
      return starterTasks;
    }
  });

  const [page, setPage] = useState('Dashboard');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Pending',
  });

  useEffect(() => {
    localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const completed = tasks.filter(
    (task) => task.status === 'Completed'
  ).length;

  const pending = tasks.filter(
    (task) => task.status === 'Pending'
  ).length;

  const deleted = 0;

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm({
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
    });
    setEditingId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      alert('Please enter a task title.');
      return;
    }

    if (editingId !== null) {
      setTasks((previous) =>
        previous.map((task) =>
          task.id === editingId
            ? { ...task, ...form }
            : task
        )
      );
    } else {
      const newTask = {
        id: Date.now(),
        ...form,
      };

      setTasks((previous) => [...previous, newTask]);
    }

    resetForm();
    setPage('My Tasks');
  }

  function editTask(task) {
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
    });

    setEditingId(task.id);
    setPage('Add Task');
  }

  function deleteTask(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (confirmed) {
      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );
    }
  }

  function toggleStatus(id) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              status:
                task.status === 'Completed'
                  ? 'Pending'
                  : 'Completed',
            }
          : task
      )
    );
  }

  function navigate(destination) {
    resetForm();
    setSearch('');
    setFilter('All');
    setPage(destination);
  }

  const navigation = [
    { name: 'Dashboard', icon: '⌂' },
    { name: 'Add Task', icon: '+' },
    { name: 'My Tasks', icon: '▤' },
    { name: 'About', icon: 'ⓘ' },
    { name: 'Contact', icon: '✉' },
  ];

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✓</span>
          <span>TaskFlow</span>
        </div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={
                page === item.name
                  ? 'nav-link active'
                  : 'nav-link'
              }
              onClick={() => navigate(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="avatar">S</div>
          <div>
            <strong>Student User</strong>
            <small>Online</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{page}</h2>
            <p>Welcome back! Let's stay productive.</p>
          </div>

          <div className="topbar-right">
            <span className="date-label">
              {new Date().toLocaleDateString()}
            </span>
            <div className="avatar top-avatar">S</div>
          </div>
        </header>

        {page === 'Dashboard' && (
          <>
            <section className="welcome-banner">
              <div>
                <span className="eyebrow">YOUR PRODUCTIVITY SPACE</span>
                <h1>Stay Productive!</h1>
                <p>
                  Organize your work and achieve your goals,
                  one task at a time.
                </p>
                <button
                  className="primary-button"
                  onClick={() => navigate('Add Task')}
                >
                  + Add New Task
                </button>
              </div>
              <div className="banner-emoji">📋</div>
            </section>

            <section className="stats-grid">
              <StatCard
                icon="▤"
                number={tasks.length}
                label="Total Tasks"
                color="blue"
              />
              <StatCard
                icon="✓"
                number={completed}
                label="Completed"
                color="green"
              />
              <StatCard
                icon="◷"
                number={pending}
                label="Pending"
                color="orange"
              />
              <StatCard
                icon="↗"
                number={deleted}
                label="Deleted"
                color="purple"
              />
            </section>

            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h2>Your Tasks</h2>
                  <p>Here is what you are working on.</p>
                </div>
                <button
                  className="primary-button small-button"
                  onClick={() => navigate('Add Task')}
                >
                  + Add Task
                </button>
              </div>

              <TaskTable
                tasks={tasks.slice(0, 5)}
                onEdit={editTask}
                onDelete={deleteTask}
                onToggle={toggleStatus}
              />
            </section>
          </>
        )}

        {page === 'Add Task' && (
          <section className="content-card form-card">
            <div className="section-heading">
              <div>
                <h2>{editingId ? 'Edit Task' : 'Create New Task'}</h2>
                <p>Enter the details of your task below.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="task-form">
              <label>
                Task Title *
                <input
                  type="text"
                  name="title"
                  placeholder="Enter task title"
                  value={form.title}
                  onChange={handleFormChange}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  placeholder="Describe your task..."
                  value={form.description}
                  onChange={handleFormChange}
                  rows="4"
                />
              </label>

              <div className="form-row">
                <label>
                  Priority
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleFormChange}
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                  >
                    <option>Pending</option>
                    <option>Completed</option>
                  </select>
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => navigate('My Tasks')}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  {editingId ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </section>
        )}

        {page === 'My Tasks' && (
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h2>All My Tasks</h2>
                <p>Manage and organize your tasks.</p>
              </div>
              <button
                className="primary-button small-button"
                onClick={() => navigate('Add Task')}
              >
                + Add Task
              </button>
            </div>

            <div className="filters">
              <input
                type="search"
                placeholder="Search tasks..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option>All</option>
                <option>Pending</option>
                <option>Completed</option>
              </select>
            </div>

            <TaskTable
              tasks={filteredTasks}
              onEdit={editTask}
              onDelete={deleteTask}
              onToggle={toggleStatus}
            />
            <p className="results-count">
              Showing {filteredTasks.length} task(s)
            </p>
          </section>
        )}

        {page === 'About' && (
          <section className="content-card information-card">
            <div className="info-icon">✓</div>
            <h1>About TaskFlow</h1>
            <p>
              TaskFlow is a simple and user-friendly task
              management application designed to help people
              organize their daily activities.
            </p>
            <h3>Our Features</h3>
            <ul>
              <li>Create and manage tasks.</li>
              <li>Track pending and completed work.</li>
              <li>Set task priorities.</li>
              <li>Search and filter tasks.</li>
              <li>Save your tasks in browser storage.</li>
            </ul>
          </section>
        )}

        {page === 'Contact' && (
          <section className="content-card information-card">
            <div className="info-icon">✉</div>
            <h1>Contact Us</h1>
            <p>
              Have a question or suggestion? We'd love to hear
              from you.
            </p>

            <form
              className="task-form"
              onSubmit={(event) => {
                event.preventDefault();
                alert('Thank you! Your message has been received.');
                event.target.reset();
              }}
            >
              <label>
                Your Name
                <input required placeholder="Enter your name" />
              </label>
              <label>
                Your Email
                <input
                  required
                  type="email"
                  placeholder="Enter your email"
                />
              </label>
              <label>
                Message
                <textarea required rows="4" placeholder="Write your message..." />
              </label>
              <button className="primary-button" type="submit">
                Send Message
              </button>
            </form>
          </section>
        )}

        <footer className="footer">
          <span>© 2026 TaskFlow. All rights reserved.</span>
          <span>Privacy · Terms · Contact</span>
        </footer>
      </main>
    </div>
  );
}

function StatCard({ icon, number, label, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <h2>{number}</h2>
      <p>{label}</p>
    </div>
  );
}

function TaskTable({ tasks, onEdit, onDelete, onToggle }) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div>📋</div>
        <h3>No tasks found</h3>
        <p>Add a new task or change your search.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="task-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Task Title</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {tasks.map((task, index) => (
            <tr key={task.id}>
              <td>{index + 1}</td>
              <td>
                <strong>{task.title}</strong>
                {task.description && (
                  <small className="task-description">
                    {task.description}
                  </small>
                )}
              </td>
              <td>
                <button
                  className={`status-badge ${
                    task.status === 'Completed'
                      ? 'completed'
                      : 'pending'
                  }`}
                  onClick={() => onToggle(task.id)}
                  title="Click to change status"
                >
                  {task.status}
                </button>
              </td>
              <td>
                <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                  {task.priority}
                </span>
              </td>
              <td>
                <div className="action-buttons">
                  <button
                    className="edit-button"
                    onClick={() => onEdit(task)}
                    title="Edit task"
                  >
                    ✎
                  </button>
                  <button
                    className="delete-button"
                    onClick={() => onDelete(task.id)}
                    title="Delete task"
                  >
                    ×
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
