import React from 'react';

const EmailHeader = ({ email }) => {
  if (!email) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <div className="email-header-detail">
      <h1 className="email-subject-detail">{email.subject}</h1>
      
      <div className="sender-info-detail">
        <div className="sender-avatar">
          {getInitials(email.sender.name)}
        </div>
        <div className="sender-details">
          <div className="sender-name-detail">{email.sender.name}</div>
          <div className="sender-email-detail">&lt;{email.sender.email}&gt;</div>
        </div>
        <div className="email-date-detail">
          {formatDate(email.date)}
        </div>
      </div>
      
      {email.category && (
        <div className="mt-3">
          <span className={`email-category-detail email-category-badge ${getCategoryClass(email.category)}`}>
            {email.category}
          </span>
        </div>
      )}
    </div>
  );
};

export default EmailHeader;