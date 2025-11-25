import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const EmailItem = ({ email, isSelected, onSelect, onEmailUpdate, onStarToggle }) => {
  const navigate = useNavigate();
  const [isStarred, setIsStarred] = useState(email.starred || false);
  const [isRead, setIsRead] = useState(email.read || false);
  
  const handleClick = async () => {
    // Mark email as read when clicked
    if (!isRead) {
      try {
        await api.put(`/emails/${email._id}/read`, { read: true });
        setIsRead(true);
        // Notify parent component of the update
        if (onEmailUpdate) {
          onEmailUpdate(email._id, { read: true });
        }
      } catch (error) {
        console.error('Error marking email as read:', error);
      }
    }
    
    navigate(`/email/${email._id}`);
  };

  const handleStarClick = async (e) => {
    e.stopPropagation();
    try {
      // Make API call to toggle star status
      const response = await api.put(`/emails/${email._id}/star`, { starred: !isStarred });
      
      // Update local state
      setIsStarred(response.data.starred);
      
      // If onStarToggle prop exists, call it to notify parent component
      if (onStarToggle) {
        onStarToggle(email._id, response.data.starred);
      }
      
      console.log(`Toggled star for email ${email._id}`);
    } catch (error) {
      console.error('Error toggling star:', error);
      // Revert the state if the API call fails
      setIsStarred(isStarred);
    }
  };

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(email._id);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else if (diffInDays < 7) {
      return date.toLocaleDateString('en-US', {
        weekday: 'short'
      });
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const getCategoryClass = (category) => {
    switch (category) {
      case 'Important':
        return 'work';
      case 'Newsletter':
        return 'personal';
      case 'Spam':
        return 'social';
      case 'To-Do':
        return 'promotions';
      default:
        return 'secondary';
    }
  };

  // Apply styling for unread emails
  const textClass = isRead ? 'text-muted' : '';
  const fontWeightClass = isRead ? 'fw-normal' : 'fw-bold';

  return (
    <div 
      className={`email-item list-group-item border-0 ${isRead ? 'read' : 'unread'} ${isSelected ? 'bg-primary bg-opacity-10' : ''}`} 
      onClick={handleClick}
      style={{ 
        backgroundColor: isRead ? '#f5f5f5' : '#e9ecef',
        cursor: 'pointer',
        borderBottom: '1px solid #dee2e6'
      }}
    >
      <div className="d-flex align-items-center">
        {/* Checkbox for bulk selection */}
        <div className="form-check me-3">
          <input 
            className="form-check-input" 
            type="checkbox" 
            checked={isSelected || false}
            onChange={handleCheckboxClick}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        
        {/* Star icon */}
        <div className="me-3" onClick={(e) => e.stopPropagation()}>
          <i 
            className={`bi ${isStarred ? 'bi-star-fill text-warning' : 'bi-star'}`} 
            style={{ cursor: 'pointer', fontSize: '1.2rem' }}
            onClick={handleStarClick}
          ></i>
        </div>
        
        {/* Sender name */}
        <div className={`sender-name ${fontWeightClass} ${textClass}`} style={{ minWidth: '150px', flexShrink: 0 }}>
          {email.sender?.name || email.sender?.email || 'Unknown Sender'}
        </div>
        
        {/* Email content */}
        <div className="flex-grow-1">
          <div className="d-flex justify-content-between">
            <div className={`email-subject ${fontWeightClass} ${textClass}`} style={{ 
              whiteSpace: 'nowrap', 
              overflow: 'hidden', 
              textOverflow: 'ellipsis',
              maxWidth: '60%'
            }}>
              {email.subject}
            </div>
            <div className={`email-date ${textClass} small`} style={{ minWidth: '80px', textAlign: 'right' }}>
              {formatDate(email.timestamp)}
            </div>
          </div>
          <div className="d-flex justify-content-between align-items-center mt-1">
            <div className={`email-preview ${textClass} small`} style={{ 
              whiteSpace: 'nowrap', 
              overflow: 'hidden', 
              textOverflow: 'ellipsis',
              maxWidth: '80%'
            }}>
              {email.body.substring(0, 100)}...
            </div>
            <div className="d-flex">
              {email.category && (
                <span className={`email-category-badge ${getCategoryClass(email.category)} badge me-2`}>
                  {email.category}
                </span>
              )}
              {/* Attachment icon if email has attachments */}
              {email.hasAttachments && (
                <i className="bi bi-paperclip text-muted"></i>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailItem;