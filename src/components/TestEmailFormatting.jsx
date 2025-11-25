import React, { useState } from 'react';
import api from '../utils/api';

const TestEmailFormatting = () => {
  const [emailContent, setEmailContent] = useState('');
  const [formattedDisplay, setFormattedDisplay] = useState('');
  const [aiDraft, setAiDraft] = useState('');

  const handleFormatTest = () => {
    setFormattedDisplay(emailContent);
  };

  const handleAiDraft = async () => {
    try {
      const response = await api.post('/emails/draft-reply', {
        email: {
          sender: {
            name: 'Test User',
            email: 'test@example.com'
          },
          subject: 'Test Email for AI Draft',
          body: emailContent
        }
      });
      
      setAiDraft(response.data.draftReply.body);
    } catch (error) {
      console.error('Error generating AI draft:', error);
      setAiDraft('Failed to generate AI draft');
    }
  };

  return (
    <div className="container mt-4">
      <h2>Email Formatting and AI Draft Test</h2>
      
      <div className="mb-3">
        <label className="form-label">Email Content (with formatting):</label>
        <textarea
          className="form-control"
          rows="10"
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          placeholder="Enter email content with specific formatting (spaces, tabs, line breaks, etc.)"
        />
      </div>
      
      <div className="d-flex gap-2 mb-4">
        <button className="btn btn-primary" onClick={handleFormatTest}>
          Test Formatting Preservation
        </button>
        <button className="btn btn-info" onClick={handleAiDraft}>
          Generate AI Draft Reply
        </button>
      </div>
      
      {formattedDisplay && (
        <div className="mb-4">
          <h4>Formatted Display:</h4>
          <div className="border p-3 bg-light">
            <pre style={{ 
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: 'monospace'
            }}>
              {formattedDisplay}
            </pre>
          </div>
        </div>
      )}
      
      {aiDraft && (
        <div className="mb-4">
          <h4>AI Generated Draft Reply:</h4>
          <div className="border p-3 bg-light">
            <pre style={{ 
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: 'monospace'
            }}>
              {aiDraft}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestEmailFormatting;