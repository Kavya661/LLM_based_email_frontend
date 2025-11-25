import React from 'react';
import EmailItem from './EmailItem';

const EmailList = ({ emails, selectedEmails, onSelectEmail, onEmailUpdate, onStarToggle }) => {
  if (!emails || emails.length === 0) {
    return (
      <div className="no-emails-container text-center py-5">
        <div className="no-emails-icon mb-3">
          <i className="bi bi-envelope" style={{ fontSize: '3rem', color: '#6c757d' }}></i>
        </div>
        <h4>No emails found</h4>
        <p className="text-muted">Try adjusting your search or filter criteria</p>
      </div>
    );
  }

  return (
    <div className="email-list list-group list-group-flush">
      {emails.map(email => (
        <EmailItem 
          key={email._id} 
          email={email} 
          isSelected={selectedEmails?.has(email._id)}
          onSelect={onSelectEmail}
          onEmailUpdate={onEmailUpdate}
          onStarToggle={onStarToggle}
        />
      ))}
    </div>
  );
};

export default EmailList;