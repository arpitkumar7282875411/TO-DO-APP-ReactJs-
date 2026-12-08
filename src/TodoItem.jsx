import { useEffect, useState } from 'react'

function TodoItem({ todo, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    title: todo.title,
    description: todo.description || '',
  })
  const [editError, setEditError] = useState('')

  useEffect(() => {
    setEditForm({
      title: todo.title,
      description: todo.description || '',
    })
  }, [todo])

  function handleEditChange(event) {
    const { name, value } = event.target
    setEditForm((current) => ({ ...current, [name]: value }))
  }

  function handleSave(event) {
    event.preventDefault()

    if (!editForm.title.trim() || !editForm.description.trim()) {
      setEditError('Title and description are required.')
      return
    }

    setEditError('')
    onEdit(todo.id, {
      title: editForm.title.trim(),
      description: editForm.description.trim(),
    })
    setIsEditing(false)
  }

  function handleCancel() {
    setEditForm({
      title: todo.title,
      description: todo.description || '',
    })
    setEditError('')
    setIsEditing(false)
  }

  return (
    <article className={`todo-card ${todo.completed ? 'completed' : ''}`}>
      {isEditing ? (
        <form className="edit-form" onSubmit={handleSave}>
          <h3>Edit task</h3>
          {editError && <p className="form-error">{editError}</p>}
          <label htmlFor={`edit-title-${todo.id}`}>Title</label>
          <input
            id={`edit-title-${todo.id}`}
            name="title"
            value={editForm.title}
            onChange={handleEditChange}
          />
          <label htmlFor={`edit-description-${todo.id}`}>Description</label>
          <textarea
            id={`edit-description-${todo.id}`}
            name="description"
            rows="3"
            value={editForm.description}
            onChange={handleEditChange}
          />
          <div className="card-actions">
            <button className="primary-button" type="submit">
              Save changes
            </button>
            <button className="secondary-button" type="button" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="todo-main">
            <label className="check-label">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => onToggle(todo.id)}
                aria-label={`Mark ${todo.title} as ${todo.completed ? 'pending' : 'completed'}`}
              />
              <span className="custom-check" aria-hidden="true">✓</span>
            </label>
            <div className="todo-content">
              <h3>{todo.title}</h3>
              <p>{todo.description || 'No description provided.'}</p>
            </div>
            <span className={`status-badge ${todo.completed ? 'status-completed' : 'status-pending'}`}>
              {todo.completed ? 'Completed' : 'Pending'}
            </span>
          </div>
          <div className="card-actions">
            <button className="secondary-button" type="button" onClick={() => setIsEditing(true)}>
              Edit
            </button>
            <button className="danger-button" type="button" onClick={() => onDelete(todo.id)}>
              Delete
            </button>
          </div>
        </>
      )}
    </article>
  )
}

export default TodoItem
