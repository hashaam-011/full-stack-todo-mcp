import React, { useState, useEffect } from 'react';
import { Todo, CreateTodoData, UpdateTodoData } from '../types';
import { todoAPI } from '../services/api';

interface TodoItemProps {
  todo: Todo;
  onUpdate: (id: string, data: UpdateTodoData) => void;
  onDelete: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: todo.title,
    description: todo.description || '',
    priority: todo.priority,
    dueDate: todo.dueDate ? todo.dueDate.split('T')[0] : '',
  });

  const handleToggleComplete = () => {
    onUpdate(todo._id, { completed: !todo.completed });
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    onUpdate(todo._id, {
      ...editData,
      dueDate: editData.dueDate || undefined,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority,
      dueDate: todo.dueDate ? todo.dueDate.split('T')[0] : '',
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      onDelete(todo._id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ff4757';
      case 'medium': return '#ffa502';
      case 'low': return '#26de81';
      default: return '#747d8c';
    }
  };

  if (isEditing) {
    return (
      <div className="todo-item editing">
        <div className="todo-edit-form">
          <input
            type="text"
            value={editData.title}
            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
            className="edit-title"
            required
          />
          <textarea
            value={editData.description}
            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
            className="edit-description"
            placeholder="Description (optional)"
          />
          <div className="edit-controls">
            <select
              value={editData.priority}
              onChange={(e) => setEditData({ ...editData, priority: e.target.value as 'low' | 'medium' | 'high' })}
              className="edit-priority"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <input
              type="date"
              value={editData.dueDate}
              onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
              className="edit-due-date"
            />
          </div>
          <div className="edit-buttons">
            <button onClick={handleSave} className="save-button">Save</button>
            <button onClick={handleCancel} className="cancel-button">Cancel</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <div className="todo-content">
        <div className="todo-header">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={handleToggleComplete}
            className="todo-checkbox"
          />
          <h3 className="todo-title">{todo.title}</h3>
          <span 
            className="todo-priority"
            style={{ backgroundColor: getPriorityColor(todo.priority) }}
          >
            {todo.priority}
          </span>
        </div>
        {todo.description && (
          <p className="todo-description">{todo.description}</p>
        )}
        <div className="todo-footer">
          {todo.dueDate && (
            <span className="todo-due-date">
              Due: {formatDate(todo.dueDate)}
            </span>
          )}
          <span className="todo-created">
            Created: {formatDate(todo.createdAt)}
          </span>
        </div>
      </div>
      <div className="todo-actions">
        <button onClick={handleEdit} className="edit-button">Edit</button>
        <button onClick={handleDelete} className="delete-button">Delete</button>
      </div>
    </div>
  );
};

const TodoList: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTodo, setNewTodo] = useState<CreateTodoData>({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
  });

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const fetchedTodos = await todoAPI.getTodos();
      setTodos(fetchedTodos);
      setError(null);
    } catch (error: any) {
      setError('Failed to fetch todos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.title.trim()) return;

    try {
      const todoData = {
        ...newTodo,
        dueDate: newTodo.dueDate || undefined,
      };
      const createdTodo = await todoAPI.createTodo(todoData);
      setTodos([createdTodo, ...todos]);
      setNewTodo({ title: '', description: '', priority: 'medium', dueDate: '' });
      setShowAddForm(false);
      setError(null);
    } catch (error: any) {
      setError('Failed to create todo');
    }
  };

  const handleUpdate = async (id: string, updateData: UpdateTodoData) => {
    try {
      const updatedTodo = await todoAPI.updateTodo(id, updateData);
      setTodos(todos.map(todo => todo._id === id ? updatedTodo : todo));
      setError(null);
    } catch (error: any) {
      setError('Failed to update todo');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await todoAPI.deleteTodo(id);
      setTodos(todos.filter(todo => todo._id !== id));
      setError(null);
    } catch (error: any) {
      setError('Failed to delete todo');
    }
  };

  const handleCancel = () => {
    setNewTodo({ title: '', description: '', priority: 'medium', dueDate: '' });
    setShowAddForm(false);
  };

  if (loading) {
    return <div className="loading">Loading todos...</div>;
  }

  return (
    <div className="todo-list-container">
      <div className="todo-header">
        <h2>My Todos</h2>
        <button 
          onClick={() => setShowAddForm(true)} 
          className="add-todo-button"
          disabled={showAddForm}
        >
          Add Todo
        </button>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {showAddForm && (
        <form onSubmit={handleCreate} className="add-todo-form">
          <div className="form-row">
            <input
              type="text"
              value={newTodo.title}
              onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
              placeholder="Todo title"
              required
              className="todo-title-input"
            />
            <select
              value={newTodo.priority}
              onChange={(e) => setNewTodo({ ...newTodo, priority: e.target.value as 'low' | 'medium' | 'high' })}
              className="todo-priority-select"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <textarea
            value={newTodo.description}
            onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
            placeholder="Description (optional)"
            className="todo-description-input"
          />
          <div className="form-row">
            <input
              type="date"
              value={newTodo.dueDate}
              onChange={(e) => setNewTodo({ ...newTodo, dueDate: e.target.value })}
              className="todo-date-input"
            />
            <div className="form-buttons">
              <button type="submit" className="create-button">Create</button>
              <button type="button" onClick={handleCancel} className="cancel-button">Cancel</button>
            </div>
          </div>
        </form>
      )}

      <div className="todos">
        {todos.length === 0 ? (
          <div className="no-todos">No todos yet. Create your first one!</div>
        ) : (
          todos.map((todo) => (
            <TodoItem
              key={todo._id}
              todo={todo}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default TodoList;