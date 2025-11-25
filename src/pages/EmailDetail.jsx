import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmailHeader from '../components/EmailHeader';
import EmailBody from '../components/EmailBody';
import EmailMessage from '../components/EmailMessage';
import ActionItems from '../components/ActionItems';
import DraftReply from '../components/DraftReply';
import ChatInterface from '../components/ChatInterface';
import api from '../utils/api';

const EmailDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(null);
  const [emailThread, setEmailThread] = useState([]);
  const [actionItems, setActionItems] = useState([]);
  const [draftReply, setDraftReply] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    
    fetchEmailAndThread();
  }, [id]);

  const fetchEmailAndThread = async () => {
    try {
      setLoading(true);
      
      // Fetch the actual email from the backend
      const response = await api.get(`/emails/${id}`);
      const emailData = response.data;
      
      setEmail(emailData);
      
      // Set action items if they exist in the email data
      if (emailData.actionItems && emailData.actionItems.length > 0) {
        // Ensure each action item has a completed field
        const actionItemsWithCompleted = emailData.actionItems.map(item => ({
          ...item,
          completed: item.completed || false
        }));
        setActionItems(actionItemsWithCompleted);
      } else {
        // Initialize with empty array if no action items
        setActionItems([]);
      }
      
      // Fetch drafts associated with this email
      const draftsResponse = await api.get(`/emails/drafts?parentId=${emailData._id}`);
      const drafts = draftsResponse.data;
      
      // If there are drafts, show the first one
      if (drafts.length > 0) {
        const draft = drafts[0];
        setDraftReply({
          id: draft._id,
          subject: draft.subject,
          body: draft.body,
          to: draft.recipients.map(r => r.email).join(', ')
        });
      }
      
      // Fetch sent emails that are replies to this email
      const sentResponse = await api.get(`/emails/sent?parentId=${emailData._id}`);
      
      // Combine original email, drafts, and sent emails in chronological order
      const thread = [emailData, ...drafts, ...sentResponse.data].sort((a, b) => 
        new Date(a.timestamp) - new Date(b.timestamp)
      );
      
      setEmailThread(thread);
      
      // Mark email as read if it's currently unread
      if (!emailData.read) {
        await api.put(`/emails/${id}/read`, { read: true });
      }
      
    } catch (error) {
      console.error('Error fetching email:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/', { state: { refresh: true } });
  };

  const handleCategorize = async () => {
    try {
      const response = await api.post('/emails/categorize', { email });
      const { category } = response.data;
      
      // Update email with new category
      setEmail(prev => ({ ...prev, category }));
      
      alert(`Email categorized as: ${category}`);
    } catch (error) {
      console.error('Error categorizing email:', error);
      alert('Failed to categorize email');
    }
  };

  const handleExtractSimpleActions = async () => {
    try {
      const response = await api.post('/emails/extract-simple-actions', { email });
      const { actionItems: extractedItems } = response.data;
      
      setActionItems(extractedItems);
      
      // Save the action items to the email
      const saveResponse = await api.post('/emails/save-actions', { 
        emailId: email._id, 
        actionItems: extractedItems 
      });
      
      // Update the email state with the new action items
      setEmail(saveResponse.data.email);
      
      alert('Simple action items extracted and saved successfully');
    } catch (error) {
      console.error('Error extracting simple action items:', error);
      alert('Failed to extract simple action items');
    }
  };

  const handleDraft = async () => {
    try {
      // Create an intelligent draft based on email content
      const response = await api.post(`/emails/drafts/intelligent/${id}`);
      const newDraft = response.data;
      
      // Set the draft reply to show in the UI
      setDraftReply({
        subject: newDraft.subject,
        body: newDraft.body
      });
      
      alert('Intelligent draft created successfully');
    } catch (error) {
      console.error('Error creating intelligent draft:', error);
      alert('Failed to create intelligent draft');
    }
  };

  const handleReply = async () => {
    try {
      // Create a reply draft that appears in the thread
      const replyDraft = {
        subject: email.subject.startsWith('Re: ') ? email.subject : `Re: ${email.subject}`,
        body: `\n\nOn ${new Date(email.timestamp).toLocaleString()}, ${email.sender.name || email.sender.email} wrote:\n${email.body}`,
        to: email.sender.email
      };
      
      // Set the draft reply to show in the UI thread
      setDraftReply(replyDraft);
      
      // Save to drafts folder in the background with reference to parent email
      const draftResponse = await api.post('/emails/drafts', {
        subject: replyDraft.subject,
        body: replyDraft.body,
        recipients: [{ email: email.sender.email }],
        parentId: email._id, // Reference to the parent email
        isDraft: true
      });
      
      // Store the draft ID for future updates
      setDraftReply({
        ...replyDraft,
        id: draftResponse.data._id
      });
      
    } catch (error) {
      console.error('Error creating reply draft:', error);
      alert('Failed to create reply draft');
    }
  };

  const handleReplyAll = async () => {
    try {
      // Create a reply all draft that appears in the thread
      const allRecipients = [email.sender, ...email.recipients];
      const allRecipientEmails = allRecipients.map(r => r.email).join(', ');
      
      const replyDraft = {
        subject: email.subject.startsWith('Re: ') ? email.subject : `Re: ${email.subject}`,
        body: `\n\nOn ${new Date(email.timestamp).toLocaleString()}, ${email.sender.name || email.sender.email} wrote:\n${email.body}`,
        to: email.sender.email,
        cc: allRecipients.filter(r => r.email !== email.sender.email).map(r => r.email).join(', ')
      };
      
      // Set the draft reply to show in the UI thread
      setDraftReply(replyDraft);
      
      // Save to drafts folder in the background with reference to parent email
      const draftResponse = await api.post('/emails/drafts', {
        subject: replyDraft.subject,
        body: replyDraft.body,
        recipients: allRecipients.map(r => ({ email: r.email })),
        parentId: email._id, // Reference to the parent email
        isDraft: true
      });
      
      // Store the draft ID for future updates
      setDraftReply({
        ...replyDraft,
        id: draftResponse.data._id
      });
      
    } catch (error) {
      console.error('Error creating reply all draft:', error);
      alert('Failed to create reply all draft');
    }
  };

  const handleForward = async () => {
    try {
      // Create a forward draft that appears in the thread
      const forwardDraft = {
        subject: email.subject.startsWith('Fwd: ') ? email.subject : `Fwd: ${email.subject}`,
        body: `
---------- Forwarded message ----------
From: ${email.sender.name || email.sender.email}
Date: ${new Date(email.timestamp).toLocaleString()}
Subject: ${email.subject}
To: ${email.recipients.map(r => r.email).join(', ')}

${email.body}`
      };
      
      // Set the draft reply to show in the UI thread
      setDraftReply(forwardDraft);
      
      // Save to drafts folder in the background with reference to parent email
      const draftResponse = await api.post('/emails/drafts', {
        subject: forwardDraft.subject,
        body: forwardDraft.body,
        parentId: email._id, // Reference to the parent email
        isDraft: true
      });
      
      // Store the draft ID for future updates
      setDraftReply({
        ...forwardDraft,
        id: draftResponse.data._id
      });
      
    } catch (error) {
      console.error('Error creating forward draft:', error);
      alert('Failed to create forward draft');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this email? It will be moved to Trash.')) {
      try {
        // Move email to trash
        await api.delete(`/emails/${id}/trash`);
        alert('Email moved to trash successfully');
        handleBack();
      } catch (error) {
        console.error('Error deleting email:', error);
        alert('Failed to delete email');
      }
    }
  };

  const handleMarkAsUnread = async () => {
    try {
      await api.put(`/emails/${id}/read`, { read: false });
      setEmail(prev => ({ ...prev, read: false }));
      alert('Email marked as unread');
    } catch (error) {
      console.error('Error marking email as unread:', error);
      alert('Failed to mark email as unread');
    }
  };

  const handleArchive = async () => {
    try {
      await api.put(`/emails/${id}/archive`);
      alert('Email archived successfully');
      handleBack();
    } catch (error) {
      console.error('Error archiving email:', error);
      alert('Failed to archive email');
    }
  };

  const handleDraftUpdate = (updatedDraft) => {
    setDraftReply(updatedDraft);
    // If the draft is null, it means it was discarded or sent
    if (!updatedDraft) {
      // Refresh the email thread to reflect any changes
      fetchEmailAndThread();
    }
  };

  const handleDeleteActionItem = async (index) => {
    // Confirm with the user before deleting
    if (!window.confirm('Are you sure you want to delete this action item?')) {
      return;
    }
    
    try {
      // Create a new array without the deleted action item
      const updatedActionItems = actionItems.filter((_, i) => i !== index);
      
      // Update the state
      setActionItems(updatedActionItems);
      
      // Save the updated action items to the email
      const saveResponse = await api.post('/emails/save-actions', { 
        emailId: email._id, 
        actionItems: updatedActionItems 
      });
      
      // Update the email state with the new action items
      setEmail(saveResponse.data.email);
      
    } catch (error) {
      console.error('Error deleting action item:', error);
      // Revert the state change if the API call fails
      fetchEmailAndThread();
      alert('Failed to delete action item');
    }
  };

  const handleUpdateActionItem = async (index, updatedItem) => {
    try {
      // Create a new array with the updated action item
      const updatedActionItems = actionItems.map((item, i) => 
        i === index ? updatedItem : item
      );
      
      // Update the state
      setActionItems(updatedActionItems);
      
      // Save the updated action items to the email
      const saveResponse = await api.post('/emails/save-actions', { 
        emailId: email._id, 
        actionItems: updatedActionItems 
      });
      
      // Update the email state with the new action items
      setEmail(saveResponse.data.email);
      
    } catch (error) {
      console.error('Error updating action item:', error);
      // Revert the state change if the API call fails
      fetchEmailAndThread();
      alert('Failed to update action item');
    }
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

  if (!email) {
    return (
      <div className="no-emails-container">
        <div className="no-emails-icon">
          <i className="bi bi-envelope-exclamation"></i>
        </div>
        <h4>Email not found</h4>
        <button onClick={handleBack} className="btn btn-primary mt-3">
          <i className="bi bi-arrow-left me-2"></i>
          Back to Inbox
        </button>
      </div>
    );
  }

  return (
    <div className="email-detail">
      <div className="detail-header">
        <button onClick={handleBack} className="back-button btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          Back to Inbox
        </button>
      </div>
      
      <div className="detail-content flex-grow-1 overflow-auto">
        {/* Email thread display - row by row */}
        <div className="email-thread">
          {emailThread.map((threadEmail, index) => (
            <EmailMessage 
              key={threadEmail._id || index} 
              email={threadEmail} 
              isDraft={threadEmail.isDraft}
            />
          ))}
        </div>
        
        {/* Reply buttons placed directly below the email date/time section */}
        <div className="email-reply-actions d-flex gap-2 mt-3">
          <button onClick={handleReply} className="btn btn-outline-primary btn-sm">
            <i className="bi bi-reply me-1"></i>
            Reply
          </button>
          <button onClick={handleReplyAll} className="btn btn-outline-primary btn-sm">
            <i className="bi bi-reply-all me-1"></i>
            Reply All
          </button>
          <button onClick={handleForward} className="btn btn-outline-primary btn-sm">
            <i className="bi bi-forward me-1"></i>
            Forward
          </button>
          <button onClick={handleArchive} className="btn btn-outline-warning btn-sm">
            <i className="bi bi-archive me-1"></i>
            Archive
          </button>
          <button onClick={handleDelete} className="btn btn-outline-danger btn-sm">
            <i className="bi bi-trash me-1"></i>
            Delete
          </button>
        </div>
        
        {/* Draft reply composer - hidden when draft is shown in thread */}
        {draftReply && (
          <DraftReply 
            draft={draftReply} 
            emailId={id} 
            onDraftUpdate={handleDraftUpdate}
          />
        )}
        
        {/* Action Items Display */}
        <ActionItems 
          actionItems={actionItems} 
          onDeleteActionItem={handleDeleteActionItem}
          onUpdateActionItem={handleUpdateActionItem}
        />
        
        {/* Essential actions placed below the email content */}
        <div className="email-thread-actions d-flex flex-wrap gap-2 mt-3">
          <button onClick={handleDraft} className="btn btn-outline-info btn-sm">
            <i className="bi bi-file-earmark-text me-1"></i>
            Draft
          </button>
          <button onClick={handleCategorize} className="btn btn-outline-primary btn-sm">
            <i className="bi bi-tag me-1"></i>
            Categorize
          </button>
          <button onClick={handleExtractSimpleActions} className="btn btn-outline-success btn-sm">
            <i className="bi bi-lightning me-1"></i>
            Quick Actions
          </button>
          <button onClick={handleMarkAsUnread} className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-envelope me-1"></i>
            Mark as Unread
          </button>
        </div>
        
        <ChatInterface emailId={id} />
      </div>
    </div>
  );
};

export default EmailDetail;