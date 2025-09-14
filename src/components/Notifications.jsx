import React, { useEffect, useState } from 'react';
import { getNotifications, markAllNotificationsRead } from '../api';

function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return (window.location.href = '/login');
    getNotifications(token)
      .then(r => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [token]);

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead(token);
      // update local state
      setItems(items.map(n => ({ ...n, is_read: true })));
    } catch (e) {
      // ignore
    }
  };

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center">
        <h2 className="mb-0">Notifications</h2>
        {items.length > 0 && (
          <button className="btn btn-sm btn-outline-secondary" onClick={handleMarkAllRead}>Mark all as read</button>
        )}
      </div>
      {loading ? <div className="spinner-border" role="status"></div> : (
        items.length === 0 ? <div className="alert alert-info">No notifications.</div> : (
          <ul className="list-group">
            {items.map(n => (
              <li className="list-group-item" key={n.id}>
                <div className="d-flex justify-content-between">
                  <div>
                    <strong>{n.title}</strong>
                    <div className="text-muted small">{new Date(n.created_at).toLocaleString()}</div>
                    <div>{n.message}</div>
                  </div>
                  {n.link && <a className="btn btn-sm btn-outline-primary" href={n.link}>Open</a>}
                </div>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}

export default Notifications;


