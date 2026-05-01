import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { format, isPast, parseISO } from 'date-fns';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await api.get('/api/tasks');
        setTasks(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  if (loading) return <div>Loading...</div>;

  const todoTasks = tasks.filter(t => t.status === 'TODO');
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS');
  const doneTasks = tasks.filter(t => t.status === 'DONE');
  const overdueTasks = tasks.filter(t => t.dueDate && isPast(parseISO(t.dueDate)) && t.status !== 'DONE');

  const StatCard = ({ title, count, icon, color }) => (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <div style={{ padding: '1rem', borderRadius: '12px', backgroundColor: `rgba(${color}, 0.1)`, color: `rgb(${color})` }}>
        {icon}
      </div>
      <div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>{title}</p>
        <h3 style={{ fontSize: '1.5rem', marginTop: '0.25rem' }}>{count}</h3>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', marginBottom: '0.5rem' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {user?.name}. Here's an overview of your tasks.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatCard title="To Do" count={todoTasks.length} icon={<AlertCircle size={24} />} color="148, 163, 184" />
        <StatCard title="In Progress" count={inProgressTasks.length} icon={<Clock size={24} />} color="99, 102, 241" />
        <StatCard title="Done" count={doneTasks.length} icon={<CheckCircle2 size={24} />} color="16, 185, 129" />
        <StatCard title="Overdue" count={overdueTasks.length} icon={<AlertCircle size={24} />} color="239, 68, 68" />
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Recent Tasks</h2>
        {tasks.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No tasks found.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {tasks.slice(0, 5).map(task => (
              <div key={task.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--border-radius)', border: '1px solid var(--border-color)' }}>
                <div>
                  <h4 style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{task.title}</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Project: {task.project?.name ?? 'Unknown'}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span className={`badge badge-${task.status.toLowerCase()}`}>{task.status.replace('_', ' ')}</span>
                  {task.dueDate && (
                    <span style={{ fontSize: '0.875rem', color: isPast(parseISO(task.dueDate)) && task.status !== 'DONE' ? 'var(--danger)' : 'var(--text-secondary)' }}>
                      Due {format(parseISO(task.dueDate), 'MMM d, yyyy')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
