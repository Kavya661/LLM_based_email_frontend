import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import EmailList from '../components/EmailList';

const Trash = () => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrashEmails();
  }, []);

  const fetchTrashEmails = async () => {
    try {
      setLoading(true);
      const response = await api.get('/emails/trash');
      setEmails(response.data);
    } catch (err) {
      setError('Failed to fetch trash emails');
      console.error('Error fetching trash emails:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEmail = (emailId) => {
    const newSelected = new Set(selectedEmails);
    if (newSelected.has(emailId)) {
      newSelected.delete(emailId);
    } else {
      newSelected.add(emailId);
    }
    setSelectedEmails(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedEmails.size === emails.length) {
      // Deselect all
      setSelectedEmails(new Set());
    } else {
      // Select all
      const allEmailIds = new Set(emails.map(email => email._id));
      setSelectedEmails(allEmailIds);
    }
  };

  const handleBulkRestore = async () => {
    if (selectedEmails.size === 0) {
      alert('Please select at least one email to restore');
      return;
    }

    if (window.confirm(`Are you sure you want to restore ${selectedEmails.size} email(s)?`)) {
      try {
        const emailIds = Array.from(selectedEmails);
        for (const emailId of emailIds) {
          await api.put(`/emails/${emailId}/restore`);
        }
        
        // Remove restored emails from the list
        setEmails(emails.filter(email => !selectedEmails.has(email._id)));
        setSelectedEmails(new Set());
        alert(`${emailIds.length} email(s) restored successfully`);
      } catch (error) {
        console.error('Error restoring emails:', error);
        alert('Failed to restore some emails');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (selectedEmails.size === 0) {
      alert('Please select at least one email to delete');
      return;
    }

    if (window.confirm(`Are you sure you want to permanently delete ${selectedEmails.size} email(s)? This action cannot be undone.`)) {
      try {
        const emailIds = Array.from(selectedEmails);
        for (const emailId of emailIds) {
          await api.delete(`/emails/${emailId}`);
        }
        
        // Remove deleted emails from the list
        setEmails(emails.filter(email => !selectedEmails.has(email._id)));
        setSelectedEmails(new Set());
        alert(`${emailIds.length} email(s) permanently deleted`);
      } catch (error) {
        console.error('Error permanently deleting emails:', error);
        alert('Failed to permanently delete some emails');
      }
    }
  };

  const handleEmptyTrash = async () => {
    if (emails.length === 0) {
      alert('Trash is already empty');
      return;
    }

    if (window.confirm(`Are you sure you want to permanently delete all ${emails.length} email(s) in trash? This action cannot be undone.`)) {
      try {
        // Delete all emails in trash
        for (const email of emails) {
          await api.delete(`/emails/${email._id}`);
        }
        
        // Clear the email list
        setEmails([]);
        setSelectedEmails(new Set());
        alert('Trash emptied successfully');
      } catch (error) {
        console.error('Error emptying trash:', error);
        alert('Failed to empty trash');
      }
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-border text-primary spinner" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="alert alert-danger">{error}</div>
        <button onClick={handleBack} className="btn btn-primary mt-3">
          <i className="bi bi-arrow-left me-2"></i>
          Back to Inbox
        </button>
      </div>
    );
  }

  return (
    <div className="email-dashboard">
      <div className="dashboard-header d-flex align-items-center">
        <button onClick={handleBack} className="back-button btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          Back to Inbox
        </button>
        <h2 className="mb-0 mx-3">
          <i className="bi bi-trash me-2"></i>
          Trash
        </h2>
        <button 
          className="btn btn-outline-danger ms-auto"
          onClick={handleEmptyTrash}
          disabled={emails.length === 0}
        >
          <i className="bi bi-trash-fill me-1"></i>
          Empty Trash
        </button>
      </div>
      
      {emails.length > 0 && (
        <div className="bulk-actions-bar p-3 border-bottom">
          <div className="d-flex align-items-center">
            <div className="form-check me-3">
              <input 
                className="form-check-input" 
                type="checkbox" 
                checked={selectedEmails.size === emails.length && emails.length > 0}
                onChange={handleSelectAll}
                id="selectAll"
              />
              <label className="form-check-label" htmlFor="selectAll">
                Select All
              </label>
            </div>
            <div className="bulk-actions d-flex gap-2">
              <button 
                className="btn btn-outline-success btn-sm"
                onClick={handleBulkRestore}
                disabled={selectedEmails.size === 0}
              >
                <i className="bi bi-arrow-counterclockwise me-1"></i>
                Restore
              </button>
              <button 
                className="btn btn-outline-danger btn-sm"
                onClick={handleBulkDelete}
                disabled={selectedEmails.size === 0}
              >
                <i className="bi bi-trash-fill me-1"></i>
                Delete Forever
              </button>
              <div className="selected-count ms-2 text-muted">
                {selectedEmails.size} selected
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="dashboard-content">
        {emails.length === 0 ? (
          <div className="no-emails-container">
            <div className="no-emails-icon">
              <i className="bi bi-trash"></i>
            </div>
            <h4>No emails in trash</h4>
            <p>All deleted emails will appear here</p>
          </div>
        ) : (
          <div className="email-list-container">
            <EmailList 
              emails={emails} 
              selectedEmails={selectedEmails}
              onSelectEmail={handleSelectEmail}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Trash;