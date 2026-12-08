import { useEffect, useState } from 'react'
import TodoItem from './TodoItem.jsx'
import './App.css'

const API_URL = 'https://jsonplaceholder.typicode.com/todos'
const STORAGE_KEY = 'todoAppTasks'

function App() {
  const [todos, setTodos] = useState(() => {
    const savedTasks = localStorage.getItem(STORAGE_KEY)

    if (savedTasks) {
      try {
        return JSON.parse(savedTasks)
      } catch (error) {
        return []
      }
    }

    return []
  })
  const [formData, setFormData] = useState({ title: '', description: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function fetchTodos() {
    setLoading(true)
    setError('')

    // Local data is the user's saved copy. It stays available while API data loads.
    const savedTasks = localStorage.getItem(STORAGE_KEY)

    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Could not load tasks.')
      const data = await response.json()

      // If tasks are already saved locally, keep them instead of replacing changes.
      if (!savedTasks) {
        const apiTasks = data.slice(0, 10).map((todo) => ({
          id: todo.id,
          title: todo.title,
          description: 'Complete this task in your own time.',
          completed: todo.completed,
        }))
        setTodos(apiTasks)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(apiTasks))
      }
    } catch (requestError) {
      setError(requestError.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    if (!success) return undefined
    const timer = setTimeout(() => setSuccess(''), 2500)
    return () => clearTimeout(timer)
  }, [success])

  function handleFormChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handleAddTodo(event) {
    event.preventDefault()
    setError('')
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Please enter both a title and description.')
      return
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title.trim(),
          description: formData.description.trim(),
          completed: false,
        }),
      })
      if (!response.ok) throw new Error('Could not add the task.')
      const createdTodo = await response.json()
      setTodos((current) => [{
        id: createdTodo.id || Date.now(),
        title: createdTodo.title,
        description: createdTodo.description,
        completed: false,
      }, ...current])
      setFormData({ title: '', description: '' })
      setSuccess('Task added successfully.')
    } catch (requestError) {
      setError(requestError.message || 'Could not add the task.')
    }
  }

  async function handleEditTodo(todoId, updatedFields) {
    setError('')
    try {
      const response = await fetch(`${API_URL}/${todoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
      })
      if (!response.ok) throw new Error('Could not update the task.')
      await response.json()
      setTodos((current) => current.map((todo) =>
        todo.id === todoId ? { ...todo, ...updatedFields } : todo,
      ))
      setSuccess('Task updated successfully.')
    } catch (requestError) {
      setError(requestError.message || 'Could not update the task.')
    }
  }

  async function handleToggleTodo(todoId) {
    setError('')
    try {
      const selectedTodo = todos.find((todo) => todo.id === todoId)
      const nextCompleted = !selectedTodo.completed
      const response = await fetch(`${API_URL}/${todoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: nextCompleted }),
      })
      if (!response.ok) throw new Error('Could not update the task status.')
      await response.json()
      setTodos((current) => current.map((todo) =>
        todo.id === todoId ? { ...todo, completed: nextCompleted } : todo,
      ))
      setSuccess(nextCompleted ? 'Task marked completed.' : 'Task marked pending.')
    } catch (requestError) {
      setError(requestError.message || 'Could not update the task status.')
    }
  }

  function clearAllTasks() {
    if (todos.length === 0) {
      setError('There are no tasks to clear.')
      return
    }

    if (!window.confirm('Clear all tasks?')) return

    setTodos([])
    localStorage.removeItem(STORAGE_KEY)
    setSuccess('All tasks cleared.')
  }

  async function handleDeleteTodo(todoId) {
    const selectedTodo = todos.find((todo) => todo.id === todoId)
    if (!window.confirm(`Delete "${selectedTodo.title}"?`)) return
    setError('')
    try {
      const response = await fetch(`${API_URL}/${todoId}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Could not delete the task.')
      setTodos((current) => current.filter((todo) => todo.id !== todoId))
      setSuccess('Task deleted successfully.')
    } catch (requestError) {
      setError(requestError.message || 'Could not delete the task.')
    }
  }

  const totalTasks = todos.length
  const completedTasks = todos.filter((todo) => todo.completed).length
  const pendingTasks = totalTasks - completedTasks
  const completionPercentage = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100)

  const filteredTodos = todos
    .filter((todo) => {
      if (filterStatus === 'completed') return todo.completed
      if (filterStatus === 'pending') return !todo.completed
      return true
    })
    .filter((todo) => todo.title.toLowerCase().includes(searchTerm.trim().toLowerCase()))

  return (
    <main className="app-shell">
      <header className="app-header">
        <div><p className="eyebrow">MY WORKSPACE</p><h1>Todo List</h1></div>
        <div>
          <button className="refresh-button" type="button" onClick={fetchTodos}>Refresh</button>
          <button className="clear-button" type="button" onClick={clearAllTasks}>Clear All</button>
        </div>
      </header>

      {error && <div className="message error-message" role="alert">{error}</div>}
      {success && <div className="message success-message" role="status">{success}</div>}

      <section className="stats-grid" aria-label="Task statistics">
        <article className="stat-card"><span>Total Tasks</span><strong>{totalTasks}</strong></article>
        <article className="stat-card"><span>Completed</span><strong>{completedTasks}</strong></article>
        <article className="stat-card"><span>Pending</span><strong>{pendingTasks}</strong></article>
        <article className="stat-card"><span>Completion</span><strong>{completionPercentage}%</strong></article>
      </section>

      <section className="add-section">
        <div className="section-heading"><h2>Add a task</h2><p>Organize what needs to be done.</p></div>
        <form className="todo-form" onSubmit={handleAddTodo}>
          <div className="form-group">
            <label htmlFor="task-title">Title</label>
            <input id="task-title" name="title" type="text" placeholder="What needs to be done?" value={formData.title} onChange={handleFormChange} />
          </div>
          <div className="form-group">
            <label htmlFor="task-description">Description</label>
            <textarea id="task-description" name="description" rows="3" placeholder="Add a short description" value={formData.description} onChange={handleFormChange} />
          </div>
          <button className="primary-button add-button" type="submit">Add Task</button>
        </form>
      </section>

      <section className="task-section">
        <div className="task-toolbar">
          <div className="search-box">
            <label htmlFor="task-search">Search tasks</label>
            <input id="task-search" type="search" placeholder="Search by title..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          </div>
          <div className="filter-buttons" aria-label="Filter tasks">
            <button type="button" className={filterStatus === 'all' ? 'active' : ''} onClick={() => setFilterStatus('all')}>All Tasks</button>
            <button type="button" className={filterStatus === 'pending' ? 'active' : ''} onClick={() => setFilterStatus('pending')}>Pending</button>
            <button type="button" className={filterStatus === 'completed' ? 'active' : ''} onClick={() => setFilterStatus('completed')}>Completed</button>
          </div>
        </div>

        {loading ? (
          <div className="empty-state"><strong>Loading tasks...</strong></div>
        ) : filteredTodos.length === 0 ? (
          <div className="empty-state">
            <strong>{todos.length === 0 ? 'No tasks yet' : 'No matching tasks'}</strong>
            <p>{todos.length === 0 ? 'Add your first task using the form above.' : 'Try a different search or filter.'}</p>
          </div>
        ) : (
          <div className="todo-list">
            {filteredTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onToggle={handleToggleTodo} onEdit={handleEditTodo} onDelete={handleDeleteTodo} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default App
