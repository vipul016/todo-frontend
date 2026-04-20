import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://todobackend-ftg5h4ftc7g2f0fq.centralindia-01.azurewebsites.net/api/todos';

function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch todos on mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get(API_URL);
      setTodos(res.data);
    } catch (err) {
      setError('Failed to connect to server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    try {
      setError('');
      const res = await axios.post(API_URL, { title: input.trim() });
      setTodos([res.data, ...todos]);
      setInput('');
    } catch (err) {
      setError('Failed to add todo.');
    }
  };

  const toggleTodo = async (id, completed) => {
    try {
      setError('');
      const res = await axios.put(`${API_URL}/${id}`, { completed: !completed });
      setTodos(todos.map((t) => (t._id === id ? res.data : t)));
    } catch (err) {
      setError('Failed to update todo.');
    }
  };

  const deleteTodo = async (id) => {
    try {
      setError('');
      await axios.delete(`${API_URL}/${id}`);
      setTodos(todos.filter((t) => t._id !== id));
    } catch (err) {
      setError('Failed to delete todo.');
    }
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const totalCount = todos.length;
  const doneCount = todos.filter((t) => t.completed).length;
  const activeCount = totalCount - doneCount;

  return (
    <div className="app">
      <div className="container">
        {/* Header */}
        <header className="header">
          <div className="header-icon">✓</div>
          <h1>Todo App</h1>
          <p>Stay organized, get things done</p>
        </header>

        {/* Stats */}
        <div className="stats-bar">
          <div className="stat-card">
            <div className="stat-number">{totalCount}</div>
            <div className="stat-label">Total</div>
          </div>
          <div className="stat-card">
            <div className="stat-number accent">{activeCount}</div>
            <div className="stat-label">Active</div>
          </div>
          <div className="stat-card">
            <div className="stat-number success">{doneCount}</div>
            <div className="stat-label">Done</div>
          </div>
        </div>

        {/* Input */}
        <form className="input-form" onSubmit={addTodo}>
          <div className="input-wrapper">
            <input
              id="todo-input"
              type="text"
              className="todo-input"
              placeholder="What needs to be done?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
          </div>
          <button id="add-btn" type="submit" className="add-btn" disabled={!input.trim()}>
            Add Task
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="error-banner">
            <span>⚠</span> {error}
          </div>
        )}

        {/* Filters */}
        <div className="filter-tabs">
          {['all', 'active', 'completed'].map((f) => (
            <button
              key={f}
              id={`filter-${f}`}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="loading">
            <div className="spinner" />
          </div>
        ) : filteredTodos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>
              {filter === 'all'
                ? 'No todos yet'
                : filter === 'active'
                ? 'No active todos'
                : 'No completed todos'}
            </h3>
            <p>
              {filter === 'all'
                ? 'Add your first task above to get started!'
                : 'Nothing to show here.'}
            </p>
          </div>
        ) : (
          <div className="todo-list">
            {filteredTodos.map((todo) => (
              <div
                key={todo._id}
                className={`todo-item ${todo.completed ? 'completed' : ''}`}
              >
                <label className="checkbox-wrapper">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo._id, todo.completed)}
                  />
                  <span className="checkmark" />
                </label>
                <span className="todo-text">{todo.title}</span>
                <button
                  className="delete-btn"
                  onClick={() => deleteTodo(todo._id)}
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
