import React, { useState, useEffect } from 'react';
import EmailList from '../components/EmailList';
import api from '../utils/api';
import { useNavigate, useLocation } from 'react-router-dom';

const EmailDashboard = () => {
  const [emails, setEmails] = useState([]);
  const [filteredEmails, setFilteredEmails] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [categorizing, setCategorizing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [emailsPerPage] = useState(10);
  const navigate = useNavigate();
  const location = useLocation();

  // Get active folder from URL query parameters
  const getActiveFolder = () => {
    const params = new URLSearchParams(location.search);
    return params.get('folder') || 'inbox';
  };

  const activeFolder = getActiveFolder();

  // Gmail-like category tabs
  const categoryTabs = [
    { id: 'primary', label: 'Primary', icon: 'bi bi-inbox' },
    { id: 'promotions', label: 'Promotions', icon: 'bi bi-tag' },
    { id: 'social', label: 'Social', icon: 'bi bi-people' },
    { id: 'updates', label: 'Updates', icon: 'bi bi-info-circle' },
    { id: 'forums', label: 'Forums', icon: 'bi bi-chat' }
  ];

  const [activeTab, setActiveTab] = useState('primary');

  useEffect(() => {
    fetchEmails();
    setCurrentPage(1); // Reset to first page when folder changes
  }, [activeFolder]);

  // Refresh emails when returning from email detail view
  useEffect(() => {
    if (location.state?.refresh) {
      fetchEmails();
    }
  }, [location]);

  const fetchEmails = async () => {
    try {
      setLoading(true);
      
      let response;
      switch (activeFolder) {
        case 'inbox':
          response = await api.get('/emails/inbox');
          break;
        case 'starred':
          response = await api.get('/emails/starred');
          break;
        case 'sent':
          response = await api.get('/emails/sent');
          break;
        case 'drafts':
          response = await api.get('/emails/drafts');
          break;
        case 'trash':
          response = await api.get('/emails/trash');
          break;
        case 'important':
          // Get all emails and filter for starred/important ones
          response = await api.get('/emails/inbox');
          break;
        case 'newsletter':
          response = await api.get('/emails/newsletter');
          break;
        case 'spam':
          response = await api.get('/emails/spam');
          break;
        case 'todo':
          response = await api.get('/emails/todo');
          break;
        default:
          response = await api.get('/emails/inbox');
      }
      
      let emailData = response.data;
      
      // Apply client-side filtering for important view only
      if (activeFolder === 'important') {
        emailData = emailData.filter(email => email.starred);
      }
      
      setEmails(emailData);
      setFilteredEmails(emailData);
      setCurrentPage(1); // Reset to first page when emails change
    } catch (error) {
      console.error('Error fetching emails:', error);
      // If there's an error, initialize with empty array
      setEmails([]);
      setFilteredEmails([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = emails;
    
    // Filter by category (from dropdown filter)
    if (selectedCategory !== 'All') {
      result = result.filter(email => email.category === selectedCategory);
    }
    
    // Filter by Gmail-like category tabs
    if (activeFolder === 'inbox') {
      switch (activeTab) {
        case 'primary':
          // Primary includes emails that don't fall into other categories
          result = result.filter(email => 
            !['Newsletter', 'Social', 'Updates', 'Forums'].includes(email.category)
          );
          break;
        case 'promotions':
          result = result.filter(email => email.category === 'Newsletter');
          break;
        case 'social':
          // Social could be emails from social networks or contacts
          result = result.filter(email => 
            email.category === 'Social' || 
            (email.sender.email.includes('facebook.com') || 
             email.sender.email.includes('twitter.com') || 
             email.sender.email.includes('linkedin.com'))
          );
          break;
        case 'updates':
          result = result.filter(email => email.category === 'Updates');
          break;
        case 'forums':
          result = result.filter(email => email.category === 'Forums');
          break;
        default:
          break;
      }
    }
    
    // Filter by search term
    if (searchTerm) {
      result = result.filter(email => 
        email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.body.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.sender.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.sender.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (email.recipients && email.recipients.some(recipient => 
          recipient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          recipient.email.toLowerCase().includes(searchTerm.toLowerCase())
        ))
      );
    }
    
    setFilteredEmails(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [emails, selectedCategory, searchTerm, activeTab, activeFolder]);

  // Get current emails for pagination
  const indexOfLastEmail = currentPage * emailsPerPage;
  const indexOfFirstEmail = indexOfLastEmail - emailsPerPage;
  const currentEmails = filteredEmails.slice(indexOfFirstEmail, indexOfLastEmail);
  
  // Calculate total pages
  const totalPages = Math.ceil(filteredEmails.length / emailsPerPage);
  
  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // Previous page
  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  // Next page
  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleCategorizeInbox = async () => {
    if (activeFolder !== 'inbox') {
      alert('Please go to the Inbox folder to categorize emails.');
      return;
    }
    
    if (categorizing) return;
    
    setCategorizing(true);
    try {
      const response = await api.post('/emails/categorize-inbox');
      alert(response.data.message);
      // Refresh the email list to show updated categories
      await fetchEmails();
    } catch (error) {
      console.error('Error categorizing inbox:', error);
      alert('Failed to categorize emails');
    } finally {
      setCategorizing(false);
    }
  };

  const getFolderTitle = () => {
    switch (activeFolder) {
      case 'inbox':
        return 'Inbox';
      case 'starred':
        return 'Starred';
      case 'sent':
        return 'Sent';
      case 'drafts':
        return 'Drafts';
      case 'trash':
        return 'Trash';
      case 'important':
        return 'Important';
      case 'newsletter':
        return 'Newsletters';
      case 'spam':
        return 'Spam';
      case 'todo':
        return 'To-Do';
      default:
        return 'Inbox';
    }
  };

  // Bulk action handlers
  const handleSelectAll = () => {
    if (selectedEmails.size === currentEmails.length) {
      // Deselect all
      setSelectedEmails(new Set());
    } else {
      // Select all
      const allEmailIds = new Set(currentEmails.map(email => email._id));
      setSelectedEmails(allEmailIds);
    }
  };

  const handleSelectEmail = (emailId) => {
    const newSelected = new Set(selectedEmails);
    if (newSelected.has(emailId)) {
      newSelected.delete(emailId);
    } else {
      newSelected.add(emailId);
    }
    setSelectedEmails(newSelected);
  };

  // Action handlers
  const handleArchive = async () => {
    try {
      const emailIds = Array.from(selectedEmails);
      
      // Archive each email
      for (const emailId of emailIds) {
        await api.put(`/emails/${emailId}/archive`);
      }
      
      // Refresh the email list
      await fetchEmails();
      
      // Clear selection
      setSelectedEmails(new Set());
      
      alert(`${emailIds.length} email(s) archived successfully`);
    } catch (error) {
      console.error('Error archiving emails:', error);
      alert('Failed to archive emails');
    }
  };

  const handleDelete = async () => {
    try {
      const emailIds = Array.from(selectedEmails);
      
      if (activeFolder === 'trash') {
        // Permanently delete emails from trash
        if (window.confirm(`Are you sure you want to permanently delete ${emailIds.length} email(s)? This action cannot be undone.`)) {
          for (const emailId of emailIds) {
            await api.delete(`/emails/${emailId}`);
          }
          
          alert(`${emailIds.length} email(s) permanently deleted`);
        }
      } else {
        // Move emails to trash
        for (const emailId of emailIds) {
          await api.delete(`/emails/${emailId}/trash`);
        }
        
        alert(`${emailIds.length} email(s) moved to trash`);
      }
      
      // Refresh the email list
      await fetchEmails();
      
      // Clear selection
      setSelectedEmails(new Set());
    } catch (error) {
      console.error('Error deleting emails:', error);
      alert('Failed to delete emails');
    }
  };

  const handleMarkAsRead = async () => {
    try {
      const emailIds = Array.from(selectedEmails);
      
      // Mark each email as read
      for (const emailId of emailIds) {
        await api.put(`/emails/${emailId}/read`, { read: true });
      }
      
      // Update the local state to reflect the changes
      setEmails(prevEmails => 
        prevEmails.map(email => 
          selectedEmails.has(email._id) ? { ...email, read: true } : email
        )
      );
      
      // Clear selection
      setSelectedEmails(new Set());
      
      alert(`${emailIds.length} email(s) marked as read`);
    } catch (error) {
      console.error('Error marking emails as read:', error);
      alert('Failed to mark emails as read');
    }
  };

  const handleMarkAsUnread = async () => {
    try {
      const emailIds = Array.from(selectedEmails);
      
      // Mark each email as unread
      for (const emailId of emailIds) {
        await api.put(`/emails/${emailId}/read`, { read: false });
      }
      
      // Update the local state to reflect the changes
      setEmails(prevEmails => 
        prevEmails.map(email => 
          selectedEmails.has(email._id) ? { ...email, read: false } : email
        )
      );
      
      // Clear selection
      setSelectedEmails(new Set());
      
      alert(`${emailIds.length} email(s) marked as unread`);
    } catch (error) {
      console.error('Error marking emails as unread:', error);
      alert('Failed to mark emails as unread');
    }
  };

  const handleEmailUpdate = (emailId, updates) => {
    // Update the local state to reflect the changes
    setEmails(prevEmails => 
      prevEmails.map(email => 
        email._id === emailId ? { ...email, ...updates } : email
      )
    );
    
    // Also update filtered emails
    setFilteredEmails(prevEmails => 
      prevEmails.map(email => 
        email._id === emailId ? { ...email, ...updates } : email
      )
    );
  };
  
  const handleStarToggle = (emailId, isStarred) => {
    // Update the local state to reflect the changes
    setEmails(prevEmails => 
      prevEmails.map(email => 
        email._id === emailId ? { ...email, starred: isStarred } : email
      )
    );
    
    // Also update filtered emails
    setFilteredEmails(prevEmails => 
      prevEmails.map(email => 
        email._id === emailId ? { ...email, starred: isStarred } : email
      )
    );
    
    // Refresh the email list to ensure consistency across all views
    fetchEmails();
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

  return (
    <div className="email-dashboard d-flex flex-column" style={{ height: '100%' }}>
      {/* Header with title and email count */}
      <div className="dashboard-header d-flex justify-content-between align-items-center p-3 border-bottom">
        <div className="d-flex align-items-center">
          <h2 className="dashboard-title mb-0">{getFolderTitle()}</h2>
          <div className="email-count ms-3 text-muted">
            {filteredEmails.length} {filteredEmails.length === 1 ? 'email' : 'emails'}
          </div>
        </div>
        
        {/* Refresh and Categorize buttons */}
        <div className="d-flex gap-2">
          {activeFolder === 'inbox' && (
            <button 
              className="btn btn-outline-info btn-sm" 
              onClick={handleCategorizeInbox}
              disabled={categorizing}
            >
              {categorizing ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Categorizing...
                </>
              ) : (
                'Categorize the Mail'
              )}
            </button>
          )}
          <button className="btn btn-outline-secondary btn-sm" onClick={fetchEmails}>
            <i className="bi bi-arrow-clockwise"></i>
          </button>
        </div>
      </div>
      
      {/* Gmail-style category tabs (only for inbox) */}
      {activeFolder === 'inbox' && (
        <div className="category-tabs border-bottom">
          <div className="d-flex">
            {categoryTabs.map(tab => (
              <button
                key={tab.id}
                className={`btn border-0 rounded-0 px-4 py-2 ${activeTab === tab.id ? 'active fw-bold border-bottom border-primary border-3' : 'text-muted'}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <i className={`${tab.icon} me-2`}></i>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* Controls: Search, category filter, and bulk actions */}
      <div className="dashboard-controls d-flex justify-content-between align-items-center p-3">
        <div className="d-flex align-items-center">
          {/* Select all checkbox */}
          <div className="form-check me-3">
            <input 
              className="form-check-input" 
              type="checkbox" 
              checked={selectedEmails.size > 0 && selectedEmails.size === currentEmails.length}
              onChange={handleSelectAll}
            />
          </div>
          
          {/* Bulk action buttons (only show when emails are selected) */}
          {selectedEmails.size > 0 ? (
            <div className="bulk-actions d-flex gap-2">
              <button className="btn btn-outline-secondary btn-sm" onClick={handleArchive}>
                <i className="bi bi-archive me-1"></i>
                Archive
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={handleDelete}>
                <i className="bi bi-trash me-1"></i>
                Delete
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={handleMarkAsRead}>
                Mark as read
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={handleMarkAsUnread}>
                Mark as unread
              </button>
              <div className="selected-count ms-2 text-muted">
                {selectedEmails.size} selected
              </div>
            </div>
          ) : (
            <>
              {/* Search bar */}
              <div className="search-container position-relative" style={{ width: '300px' }}>
                <i className="bi bi-search search-icon position-absolute top-50 translate-middle-y ms-3"></i>
                <input
                  type="text"
                  placeholder="Search emails..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="form-control ps-5"
                />
              </div>
              
              {/* Category filter */}
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="form-select ms-3"
                style={{ width: '200px' }}
              >
                <option value="All">All Categories</option>
                <option value="Important">Important</option>
                <option value="Newsletter">Newsletter</option>
                <option value="Spam">Spam</option>
                <option value="To-Do">To-Do</option>
              </select>
            </>
          )}
        </div>
        
        {/* Pagination info */}
        <div className="pagination-info text-muted">
          Showing {indexOfFirstEmail + 1}-{Math.min(indexOfLastEmail, filteredEmails.length)} of {filteredEmails.length} emails
        </div>
      </div>
      
      {/* Email list - flex-grow to take remaining space */}
      <div className="email-list-container flex-grow-1 overflow-auto">
        <EmailList 
          emails={currentEmails} 
          selectedEmails={selectedEmails}
          onSelectEmail={handleSelectEmail}
          onEmailUpdate={handleEmailUpdate}
          onStarToggle={handleStarToggle}
        />
      </div>
      
      {/* Footer with pagination controls */}
      <div className="dashboard-footer border-top p-3">
        <div className="d-flex justify-content-between align-items-center">
          <div className="text-muted">
            Page {currentPage} of {totalPages}
          </div>
          <div className="pagination-controls">
            <nav>
              <ul className="pagination pagination-sm mb-0">
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={prevPage} tabIndex="-1">Previous</button>
                </li>
                
                {/* Show first page */}
                {currentPage > 3 && (
                  <>
                    <li className="page-item">
                      <button className="page-link" onClick={() => paginate(1)}>1</button>
                    </li>
                    {currentPage > 4 && (
                      <li className="page-item disabled">
                        <span className="page-link">...</span>
                      </li>
                    )}
                  </>
                )}
                
                {/* Show pages around current page */}
                {[...Array(totalPages)].map((_, index) => {
                  const pageNumber = index + 1;
                  if (
                    pageNumber === 1 || 
                    pageNumber === totalPages || 
                    (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                  ) {
                    return (
                      <li key={pageNumber} className={`page-item ${currentPage === pageNumber ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => paginate(pageNumber)}>
                          {pageNumber}
                        </button>
                      </li>
                    );
                  }
                  return null;
                })}
                
                {/* Show last page */}
                {currentPage < totalPages - 2 && (
                  <>
                    {currentPage < totalPages - 3 && (
                      <li className="page-item disabled">
                        <span className="page-link">...</span>
                      </li>
                    )}
                    <li className="page-item">
                      <button className="page-link" onClick={() => paginate(totalPages)}>
                        {totalPages}
                      </button>
                    </li>
                  </>
                )}
                
                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={nextPage}>Next</button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailDashboard;