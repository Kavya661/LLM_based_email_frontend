import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const DraftReply = ({ draft, emailId, onDraftUpdate }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [to, setTo] = useState(draft?.to || '');
  const [cc, setCc] = useState(draft?.cc || '');
  const [bcc, setBcc] = useState(draft?.bcc || '');
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [subject, setSubject] = useState(draft?.subject || '');
  const [body, setBody] = useState(draft?.body || '');
  const [saving, setSaving] = useState(false);
  const [autoSaveTimeout, setAutoSaveTimeout] = useState(null);
  const [draftId, setDraftId] = useState(draft?.id || null);

  // Initialize state with draft data when component mounts
  useEffect(() => {
    if (draft) {
      setTo(draft.to || '');
      setCc(draft.cc || '');
      setBcc(draft.bcc || '');
      setSubject(draft.subject || '');
      setBody(draft.body || '');
      setDraftId(draft.id || null);
    }
  }, [draft]);

  // Toggle expand/collapse
  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  // Toggle Cc/Bcc visibility
  const toggleCcBcc = () => {
    setShowCcBcc(!showCcBcc);
  };

  // Auto-save draft with 2-second delay
  useEffect(() => {
    // Clear existing timeout
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
    }

    // Set new timeout
    const timeout = setTimeout(() => {
      if (to || cc || bcc || subject || body) {
        handleAutoSave();
      }
    }, 2000);

    setAutoSaveTimeout(timeout);

    // Cleanup timeout on unmount or when dependencies change
    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [to, cc, bcc, subject, body]);

  const handleAutoSave = async () => {
    try {
      setSaving(true);
      
      // Prepare draft data
      const draftData = {
        subject: subject || '(No subject)',
        body: body || '',
        recipients: []
      };
      
      // Add recipients if provided
      if (to) {
        draftData.recipients.push({ name: to, email: to });
      }
      
      if (cc) {
        cc.split(',').forEach(email => {
          if (email.trim()) {
            draftData.recipients.push({ name: email.trim(), email: email.trim() });
          }
        });
      }
      
      if (bcc) {
        bcc.split(',').forEach(email => {
          if (email.trim()) {
            draftData.recipients.push({ name: email.trim(), email: email.trim() });
          }
        });
      }
      
      let response;
      let updatedDraftId = draftId;
      
      // For new drafts (no draftId), create a new draft
      if (!draftId) {
        // Add parentId if emailId is provided
        if (emailId) {
          draftData.parentId = emailId;
        }
        response = await api.post('/emails/drafts', draftData);
        updatedDraftId = response.data._id;
        setDraftId(updatedDraftId);
      } else {
        // For existing drafts, update the draft
        response = await api.put(`/emails/drafts/${draftId}`, draftData);
      }
      
      setSaving(false);
    } catch (error) {
      console.error('Error auto-saving draft:', error);
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      // Clear auto-save timeout
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
      
      // Prepare draft data
      const draftData = {
        subject: subject || '(No subject)',
        body: body || '',
        recipients: []
      };
      
      // Add recipients if provided
      if (to) {
        draftData.recipients.push({ name: to, email: to });
      }
      
      if (cc) {
        cc.split(',').forEach(email => {
          if (email.trim()) {
            draftData.recipients.push({ name: email.trim(), email: email.trim() });
          }
        });
      }
      
      if (bcc) {
        bcc.split(',').forEach(email => {
          if (email.trim()) {
            draftData.recipients.push({ name: email.trim(), email: email.trim() });
          }
        });
      }
      
      let response;
      let currentDraftId = draftId;
      
      // For new drafts (no draftId), create a new draft first
      if (!draftId) {
        // Add parentId if emailId is provided
        if (emailId) {
          draftData.parentId = emailId;
        }
        response = await api.post('/emails/drafts', draftData);
        currentDraftId = response.data._id;
        setDraftId(currentDraftId);
      } else {
        // For existing drafts, update the draft
        response = await api.put(`/emails/drafts/${draftId}`, draftData);
      }
      
      alert('Draft saved successfully');
      setSaving(false);
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft');
      setSaving(false);
    }
  };

  const handleSendDraft = async () => {
    try {
      // Clear auto-save timeout
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
      
      // Prepare draft data
      const draftData = {
        subject: subject || '(No subject)',
        body: body || '',
        recipients: []
      };
      
      // Add recipients if provided
      if (to) {
        draftData.recipients.push({ name: to, email: to });
      }
      
      if (cc) {
        cc.split(',').forEach(email => {
          if (email.trim()) {
            draftData.recipients.push({ name: email.trim(), email: email.trim() });
          }
        });
      }
      
      if (bcc) {
        bcc.split(',').forEach(email => {
          if (email.trim()) {
            draftData.recipients.push({ name: email.trim(), email: email.trim() });
          }
        });
      }
      
      let currentDraftId = draftId;
      
      // For new drafts (no draftId), create a new draft first
      if (!draftId) {
        // Add parentId if emailId is provided
        if (emailId) {
          draftData.parentId = emailId;
        }
        const response = await api.post('/emails/drafts', draftData);
        currentDraftId = response.data._id;
        setDraftId(currentDraftId);
      } else {
        // For existing drafts, update the draft
        await api.put(`/emails/drafts/${draftId}`, draftData);
      }
      
      // Send the draft
      await api.post(`/emails/drafts/${currentDraftId}/send`);
      alert('Email sent successfully');
      
      // Notify parent component to close the draft
      if (onDraftUpdate) {
        onDraftUpdate(null);
      }
    } catch (error) {
      console.error('Error sending draft:', error);
      alert('Failed to send email');
    }
  };

  const handleDiscardDraft = async () => {
    // Check if there's any content in the draft
    const hasContent = to.trim() || cc.trim() || bcc.trim() || subject.trim() || body.trim();
    
    // If no content, simply close the composer
    if (!hasContent) {
      // Clear auto-save timeout
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
      
      // Notify parent component to close the draft
      if (onDraftUpdate) {
        onDraftUpdate(null);
      }
      return;
    }
    
    // Show confirmation dialog for drafts with content
    if (window.confirm('Discard this draft? You\'ll lose the current content.')) {
      try {
        // Clear auto-save timeout
        if (autoSaveTimeout) {
          clearTimeout(autoSaveTimeout);
        }
        
        // If this is an existing draft (has draftId), delete it from the server
        if (draftId) {
          await api.delete(`/emails/drafts/${draftId}`);
        }
        
        // Notify parent component to close the draft
        if (onDraftUpdate) {
          onDraftUpdate(null);
        }
      } catch (error) {
        console.error('Error discarding draft:', error);
        alert('Failed to discard draft');
      }
    }
  };

  return (
    <div className="draft-reply-card card mt-3">
      <div className="draft-header card-header d-flex justify-content-between align-items-center" onClick={toggleExpand} style={{ cursor: 'pointer' }}>
        <h5 className="mb-0">
          <i className="bi bi-pencil me-2"></i>
          Reply
        </h5>
        <span className="expand-icon">{isExpanded ? <i className="bi bi-chevron-up"></i> : <i className="bi bi-chevron-down"></i>}</span>
      </div>
      
      {isExpanded && (
        <div className="draft-content">
          <div className="card-body">
            {/* To, Cc, Bcc fields */}
            <div className="mb-3">
              <div className="d-flex align-items-center mb-2">
                <label className="form-label me-2 mb-0"><strong>To:</strong></label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="Recipient email"
                />
              </div>
              
              {showCcBcc && (
                <>
                  <div className="d-flex align-items-center mb-2">
                    <label className="form-label me-2 mb-0"><strong>Cc:</strong></label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={cc}
                      onChange={(e) => setCc(e.target.value)}
                      placeholder="Cc recipients"
                    />
                  </div>
                  <div className="d-flex align-items-center mb-2">
                    <label className="form-label me-2 mb-0"><strong>Bcc:</strong></label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={bcc}
                      onChange={(e) => setBcc(e.target.value)}
                      placeholder="Bcc recipients"
                    />
                  </div>
                </>
              )}
              
              {!showCcBcc && (
                <button 
                  className="btn btn-link p-0 text-decoration-none" 
                  onClick={toggleCcBcc}
                  style={{ fontSize: '0.875rem' }}
                >
                  <i className="bi bi-plus-circle me-1"></i>
                  Cc, Bcc
                </button>
              )}
            </div>
            
            {/* Subject field */}
            <div className="mb-3">
              <label className="form-label"><strong>Subject:</strong></label>
              <input
                type="text"
                className="form-control"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
              />
            </div>
            
            {/* Body field */}
            <div className="mb-3">
              <label className="form-label"><strong>Body:</strong></label>
              <textarea
                className="form-control"
                rows="8"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your reply here..."
              />
            </div>
            
            {/* Action buttons */}
            <div className="draft-actions d-flex gap-2">
              <button className="send-button btn btn-primary" onClick={handleSendDraft}>
                <i className="bi bi-send me-2"></i>
                Send
              </button>
              <button className="discard-button btn btn-outline-secondary" onClick={handleDiscardDraft}>
                <i className="bi bi-x-circle me-2"></i>
                Discard
              </button>
              <button className="save-button btn btn-outline-secondary" onClick={handleSaveDraft} disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="bi bi-save me-2"></i>
                    Save Draft
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DraftReply;