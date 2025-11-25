import React from 'react';

const EmailMessage = ({ email, isDraft = false }) => {
  if (!email) return null;

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  return (
    <div className={`email-message ${isDraft ? 'draft-reply-in-thread' : ''}`}>
      <div className="email-message-header">
        <div className="email-message-sender">
          {email.sender?.name || email.sender?.email || 'Unknown Sender'}
          {isDraft && ' (Draft)'}
        </div>
        <div className="email-message-timestamp">
          {isDraft ? 'Draft' : formatTimestamp(email.timestamp)}
        </div>
      </div>
      
      <div className="email-message-subject">
        {email.subject || '(No subject)'}
      </div>
      
      {email.recipients && email.recipients.length > 0 && (
        <div className="email-message-recipients">
          <strong>To:</strong> {email.recipients.map(r => r.email || r.name).join(', ')}
        </div>
      )}
      
      <div className="email-message-body">
        {email.body}
      </div>
    </div>
  );
};

export default EmailMessage;