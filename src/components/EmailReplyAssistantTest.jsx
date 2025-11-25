import React, { useState } from 'react';
import api from '../utils/api';

const EmailReplyAssistantTest = () => {
  const [emailContent, setEmailContent] = useState({
    sender: {
      name: 'John Doe',
      email: 'john@example.com'
    },
    subject: 'Project Discussion',
    body: 'Hi there,\n\nI wanted to follow up on our project discussion. Do you have any updates on the timeline?\n\nBest regards,\nJohn'
  });
  
  const [replyContent, setReplyContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReply = async () => {
    setIsGenerating(true);
    try {
      const response = await api.post('/emails/draft-reply', { email: emailContent });
      setReplyContent(response.data.draftReply.body);
    } catch (error) {
      console.error('Error generating reply:', error);
      setReplyContent('Failed to generate reply. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Email Reply Assistant Test</h2>
      
      <div className="card mb-4">
        <div className="card-header">
          <h5>Original Email</h5>
        </div>
        <div className="card-body">
          <p><strong>From:</strong> {emailContent.sender.name} &lt;{emailContent.sender.email}&gt;</p>
          <p><strong>Subject:</strong> {emailContent.subject}</p>
          <div className="border p-3 bg-light">
            <pre style={{ 
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: 'monospace',
              margin: 0
            }}>
              {emailContent.body}
            </pre>
          </div>
        </div>
      </div>
      
      <div className="d-flex gap-2 mb-4">
        <button 
          className="btn btn-primary" 
          onClick={handleGenerateReply}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Generating Reply...
            </>
          ) : (
            'Generate AI Reply'
          )}
        </button>
      </div>
      
      {replyContent && (
        <div className="card">
          <div className="card-header">
            <h5>Generated Reply</h5>
          </div>
          <div className="card-body">
            <div className="border p-3 bg-light">
              <pre style={{ 
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontFamily: 'monospace',
                margin: 0
              }}>
                {replyContent}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailReplyAssistantTest;