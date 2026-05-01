import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Plus } from 'lucide-react';

const ProjectDetails = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', assigneeId: '', dueDate: '' });
  const [error, setError] = useState('');
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchProject();
    if (user?.role === 'ADMIN') {
      fetchUsers();
    }
  }, [id, user]);

  const fetchProject = async () => {
    try {
      const response = await api.get(`/api/projects/${id}`);
      setProject(response.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load project. Please try again.');
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users');
      setUsers(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/tasks', { ...newTask, projectId: id });
      setShowModal(false);
      setNewTask({ title: '', description: '', assigneeId: '', dueDate: '' });
      fetchProject();
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/api/tasks/${taskId}/status`, { status: newStatus });
      fetchProject();
    } catch (err) {
      console.error(err);
    }
  };

  const handleProjectStatusChange = async () => {
    try {
      const newStatus = project.status === 'COMPLETED' ? 'ACTIVE' : 'COMPLETED';
      await api.patch(`/api/projects/${id}/status`, { status: newStatus });
      fetchProject();
    } catch (err) {
      console.error(err);
    }
  };

  if (error) return <div style={{ padding: '2rem', color: 'var(--danger)' }}>{error}</div>;
  if (!project) return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading...</div>;

  const getTasksByStatus = (status) => project.tasks.filter(t => t.status === status);

  const Column = ({ title, status, tasks }) => (
    <div style={{ backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', padding: '1rem', border: '1px solid var(--border-color)', minHeight: '400px' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-secondary)' }}>{title} ({tasks.length})</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {tasks.map(task => (
          <div key={task.id} className="card" style={{ padding: '1rem', cursor: 'pointer' }}>
            <h4 style={{ fontWeight: '500', marginBottom: '0.5rem' }}>{task.title}</h4>
            {task.description && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{task.description}</p>}
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.75rem', fontWeight: 'bold' }}>
                  {task.assignee?.name?.charAt(0) || '?'}
                </div>
              </div>
              
              <select 
                value={task.status} 
                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                style={{ padding: '0.25rem', borderRadius: 'var(--border-radius)', backgroundColor: 'var(--bg-color)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', fontSize: '0.75rem' }}
                disabled={user.role !== 'ADMIN' && task.assigneeId !== user.id}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <h1 style={{ fontSize: '1.875rem', margin: 0 }}>{project.name}</h1>
            <span className={`badge ${project.status === 'COMPLETED' ? 'badge-done' : 'badge-in_progress'}`}>
              {project.status === 'COMPLETED' ? 'Completed' : 'Active'}
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>{project.description}</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {user?.role === 'ADMIN' && (
            <button className="btn btn-secondary" onClick={handleProjectStatusChange}>
              {project.status === 'COMPLETED' ? 'Reopen Project' : 'Mark as Completed'}
            </button>
          )}
          {user?.role === 'ADMIN' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={18} /> New Task
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <Column title="To Do" status="TODO" tasks={getTasksByStatus('TODO')} />
        <Column title="In Progress" status="IN_PROGRESS" tasks={getTasksByStatus('IN_PROGRESS')} />
        <Column title="Done" status="DONE" tasks={getTasksByStatus('DONE')} />
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Create New Task</h2>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label>Task Title</label>
                <input type="text" className="input" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="input" rows="3" value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}></textarea>
              </div>
              <div className="form-group">
                <label>Assign To</label>
                <select className="input" value={newTask.assigneeId} onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })} required>
                  <option value="">Select User</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" className="input" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;
