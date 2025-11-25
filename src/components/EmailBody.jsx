import React from 'react';

const EmailBody = ({ email }) => {
  if (!email) return null;

  return (
    <div className="email-body-detail">
      <div className="email-content-detail">
        {email.body}
      </div>
    </div>
  );
};

export default EmailBody;