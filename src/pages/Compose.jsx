import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';

const Compose = () => {
  const [emailData, setEmailData] = useState({
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    body: ''
  });
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [draftId, setDraftId] = useState(null); // Track draft ID if editing existing draft
  const navigate = useNavigate();
  const location = useLocation(); // To get URL parameters

  useEffect(() => {
    // Check if we're editing an existing draft
    const searchParams = new URLSearchParams(location.search);
    const draftIdParam = searchParams.get('draftId');
    if (draftIdParam) {
      setDraftId(draftIdParam);
      fetchDraft(draftIdParam);
    }
    
    // Fetch current user profile to get user ID
    const fetchUserProfile = async () => {
      try {
        const response = await api.get('/users/profile');
        setCurrentUser(response.data);
      } catch (err) {
        console.error('Error fetching user profile:', err);
        setError('Failed to load user profile');
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUserProfile();
  }, [location]);

  const fetchDraft = async (id) => {
    try {
      const response = await api.get(`/emails/${id}`);
      const draft = response.data;
      
      setEmailData({
        to: draft.recipients.map(r => r.email).join(', ') || '',
        cc: '',
        bcc: '',
        subject: draft.subject || '',
        body: draft.body || ''
      });
    } catch (err) {
      console.error('Error fetching draft:', err);
      setError('Failed to load draft');
    }
  };

  const handleChange = (e) => {
    setEmailData({
      ...emailData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      setError('User not loaded. Please try again.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Send email through the backend API
      await api.post('/users/send-email', {
        senderId: currentUser._id,
        recipientEmail: emailData.to,
        subject: emailData.subject,
        body: emailData.body
      });
      
      setSuccess(true);
      // Reset form
      setEmailData({
        to: '',
        cc: '',
        bcc: '',
        subject: '',
        body: ''
      });
      
      // Redirect to inbox after a short delay
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setError('Failed to send email. Please try again.');
      console.error('Error sending email:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!currentUser) {
      setError('User not loaded. Please try again.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      let response;
      
      if (draftId) {
        // Update existing draft
        const draftData = {
          subject: emailData.subject || '(No subject)',
          body: emailData.body,
          recipients: [{ name: emailData.to, email: emailData.to }]
        };
        
        response = await api.put(`/emails/drafts/${draftId}`, draftData);
      } else {
        // Create new draft
        const draftData = {
          subject: emailData.subject || '(No subject)',
          body: emailData.body,
          recipients: [{ name: emailData.to, email: emailData.to }]
        };
        
        response = await api.post('/emails/drafts', draftData);
        // Set the draft ID for future updates
        setDraftId(response.data._id);
      }
      
      setSuccess(true);
      // Redirect to drafts folder after a short delay
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setError('Failed to save draft. Please try again.');
      console.error('Error saving draft:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDiscard = async () => {
    if (!draftId) {
      // If it's a new draft with no ID, just navigate back
      navigate('/');
      return;
    }
    
    try {
      // Delete the draft
      await api.delete(`/emails/drafts/${draftId}`);
      navigate('/');
    } catch (err) {
      console.error('Error discarding draft:', err);
      setError('Failed to discard draft. Please try again.');
    }
  };

  const toggleCcBcc = () => {
    setShowCcBcc(!showCcBcc);
  };

  if (loadingUser) {
    return (
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body">
                <div className="text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2">Loading user profile...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-0" style={{ height: '100vh' }}>
      {/* Compose Header */}
      <div className="compose-header bg-white border-bottom d-flex justify-content-between align-items-center px-3 py-2">
        <div className="d-flex align-items-center">
          <h5 className="mb-0">New Message</h5>
        </div>
        <div className="d-flex align-items-center">
          <button 
            className="btn btn-sm btn-light me-2"
            onClick={() => setIsMinimized(!isMinimized)}
          >
            <i className={`bi ${isMinimized ? 'bi-arrows-angle-expand' : 'bi-dash-lg'}`}></i>
          </button>
          <button 
            className="btn btn-sm btn-light"
            onClick={() => navigate('/')}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      </div>

      {!isMinimized && (
        <div className="compose-body" style={{ height: 'calc(100vh - 60px)', overflow: 'hidden' }}>
          <div className="card h-100 border-0 rounded-0">
            <div className="card-body p-0">
              {success && (
                <div className="alert alert-success alert-dismissible fade show m-0" role="alert">
                  <div className="d-flex justify-content-between">
                    <span>Email sent successfully!</span>
                    <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
                  </div>
                </div>
              )}
              
              {error && (
                <div className="alert alert-danger m-0" role="alert">
                  {error}
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="h-100 d-flex flex-column">
                {/* To field */}
                <div className="d-flex align-items-center border-bottom px-3 py-2">
                  <label htmlFor="to" className="form-label mb-0 me-3 text-muted" style={{ width: '50px' }}>To</label>
                  <input
                    type="email"
                    className="form-control border-0 rounded-0 px-0"
                    id="to"
                    name="to"
                    value={emailData.to}
                    onChange={handleChange}
                    placeholder="Recipients"
                    required
                  />
                  <button 
                    type="button" 
                    className="btn btn-sm btn-link text-decoration-none"
                    onClick={toggleCcBcc}
                  >
                    Cc, Bcc
                  </button>
                </div>
                
                {/* Cc/Bcc fields (conditionally shown) */}
                {showCcBcc && (
                  <>
                    <div className="d-flex align-items-center border-bottom px-3 py-2">
                      <label htmlFor="cc" className="form-label mb-0 me-3 text-muted" style={{ width: '50px' }}>Cc</label>
                      <input
                        type="email"
                        className="form-control border-0 rounded-0 px-0"
                        id="cc"
                        name="cc"
                        value={emailData.cc}
                        onChange={handleChange}
                        placeholder="Cc recipients"
                      />
                    </div>
                    <div className="d-flex align-items-center border-bottom px-3 py-2">
                      <label htmlFor="bcc" className="form-label mb-0 me-3 text-muted" style={{ width: '50px' }}>Bcc</label>
                      <input
                        type="email"
                        className="form-control border-0 rounded-0 px-0"
                        id="bcc"
                        name="bcc"
                        value={emailData.bcc}
                        onChange={handleChange}
                        placeholder="Bcc recipients"
                      />
                    </div>
                  </>
                )}
                
                {/* Subject field */}
                <div className="d-flex align-items-center border-bottom px-3 py-2">
                  <label htmlFor="subject" className="form-label mb-0 me-3 text-muted" style={{ width: '50px' }}>Subject</label>
                  <input
                    type="text"
                    className="form-control border-0 rounded-0 px-0"
                    id="subject"
                    name="subject"
                    value={emailData.subject}
                    onChange={handleChange}
                    placeholder="Subject"
                  />
                </div>
                
                {/* Body field - flex-grow to fill remaining space */}
                <div className="flex-grow-1 d-flex flex-column">
                  <textarea
                    className="form-control border-0 rounded-0 flex-grow-1 px-3 py-2"
                    id="body"
                    name="body"
                    value={emailData.body}
                    onChange={handleChange}
                    placeholder="Compose email..."
                    style={{ resize: 'none' }}
                  ></textarea>
                </div>
                
                {/* Action buttons */}
                <div className="compose-actions border-top px-3 py-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex">
                      <button 
                        type="submit" 
                        className="btn btn-primary me-2"
                        disabled={loading || !currentUser}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Sending...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-send me-2"></i>
                            Send
                          </>
                        )}
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-outline-secondary"
                        onClick={handleSaveDraft}
                        disabled={loading || !currentUser}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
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
                    <div className="d-flex">
                      <button 
                        type="button" 
                        className="btn btn-light"
                        onClick={handleDiscard}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Compose;