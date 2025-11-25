import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const ChatInterface = ({ emailId }) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [emailContext, setEmailContext] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load initial assistant message and email context when component mounts
  useEffect(() => {
    // Add initial assistant message
    const initialMessage = {
      id: 1,
      text: "Hello! I'm your Email Productivity Assistant. I can help you:\n• Create a draft reply\n• Explain the email\n• Summarize the email\n\nHow can I help you with this email?",
      sender: 'assistant',
      timestamp: new Date()
    };
    
    setMessages([initialMessage]);
    
    // Fetch email context
    fetchEmailContext();
  }, [emailId]);

  const fetchEmailContext = async () => {
    try {
      const response = await api.get(`/emails/${emailId}`);
      setEmailContext(response.data);
    } catch (error) {
      console.error('Error fetching email context:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim() || !emailContext) return;
    
    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Clear input
    setInputValue('');
    
    // Show loading state
    setLoading(true);
    
    try {
      // Process specific commands
      let responseText = '';
      
      if (inputValue.toLowerCase().includes('draft') || inputValue.toLowerCase().includes('reply')) {
        // Handle draft creation request
        const draftResponse = await api.post('/emails/draft-reply', { email: emailContext });
        responseText = `I've created a draft reply for you:\n\nSubject: ${draftResponse.data.draftReply.subject}\n\n${draftResponse.data.draftReply.body}\n\nYou can find this draft in your Drafts folder.`;
      } else if (inputValue.toLowerCase().includes('explain')) {
        // Handle email explanation request
        const summaryResponse = await api.post('/emails/summarize', { email: emailContext });
        responseText = `Here's a brief explanation of this email:\n\n${summaryResponse.data.summary.summary}\n\nKey points:\n${summaryResponse.data.summary.keyPoints.map(point => `• ${point}`).join('\n')}`;
      } else if (inputValue.toLowerCase().includes('summarize')) {
        // Handle email summarization request
        const summaryResponse = await api.post('/emails/summarize', { email: emailContext });
        responseText = `Here's a summary of this email:\n\n${summaryResponse.data.summary.summary}\n\nKey points:\n${summaryResponse.data.summary.keyPoints.map(point => `• ${point}`).join('\n')}`;
      } else {
        // Handle general chat message
        const response = await api.post('/emails/chat/message', {
          message: inputValue,
          emailContext: {
            subject: emailContext.subject,
            body: emailContext.body
          }
        });
        responseText = response.data.response;
      }
      
      // Add AI response
      const aiResponse = {
        id: messages.length + 2,
        text: responseText,
        sender: 'assistant',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      
      // Add error message
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I'm having trouble processing your request right now. Please try again.",
        sender: 'assistant',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-interface-card card">
      <div className="card-header">
        <h5 className="mb-0">
          <i className="bi bi-chat-dots me-2"></i>
          Email Assistant
        </h5>
      </div>
      
      <div className="card-body">
        <div className="chat-messages-container">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`chat-message ${message.sender}`}
            >
              <div className="message-content">
                {message.text.split('\n').map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </div>
              <div className="message-time">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
          {loading && (
            <div className="chat-message assistant">
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <form className="chat-input-container" onSubmit={handleSendMessage}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask me anything about this email..."
            className="form-control chat-input"
            disabled={loading}
          />
          <button 
            type="submit" 
            className="send-button btn btn-primary"
            disabled={loading || !inputValue.trim()}
          >
            {loading ? (
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
            ) : (
              <i className="bi bi-send"></i>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;