import React, { useState } from 'react';
import { emailAPI } from '../utils/api';

const SendEmail = ({ senderId }) => {
  const [formData, setFormData] = useState({
    recipientEmail: '',
    subject: '',
    body: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { recipientEmail, subject, body } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    if (!recipientEmail || !subject || !body) {
      setError('Please fill in all fields');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      await emailAPI.sendEmail({ senderId, recipientEmail, subject, body });
      
      setSuccess('Email sent successfully!');
      
      // Reset form
      setFormData({
        recipientEmail: '',
        subject: '',
        body: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="send-email-card card mt-4">
      <div className="card-header">
        <h5 className="mb-0">
          <i className="bi bi-envelope-paper me-2"></i>
          Send Email to Registered User
        </h5>
      </div>
      
      <div className="card-body">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        
        {success && (
          <div className="alert alert-success" role="alert">
            {success}
          </div>
        )}
        
        <form onSubmit={onSubmit}>
          <div className="mb-3">
            <label htmlFor="recipientEmail" className="form-label">Recipient Email</label>
            <input
              type="email"
              className="form-control"
              id="recipientEmail"
              name="recipientEmail"
              value={recipientEmail}
              onChange={onChange}
              placeholder="Enter recipient's registered email"
              required
            />
          </div>
          
          <div className="mb-3">
            <label htmlFor="subject" className="form-label">Subject</label>
            <input
              type="text"
              className="form-control"
              id="subject"
              name="subject"
              value={subject}
              onChange={onChange}
              required
            />
          </div>
          
          <div className="mb-3">
            <label htmlFor="body" className="form-label">Message</label>
            <textarea
              className="form-control"
              id="body"
              name="body"
              rows="5"
              value={body}
              onChange={onChange}
              required
            ></textarea>
          </div>
          
          <div className="d-grid">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Sending...
                </>
              ) : (
                'Send Email'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SendEmail;