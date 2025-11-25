import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import 'bootstrap/dist/css/bootstrap.min.css';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: ''
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');
      
      console.log('Fetching profile...');
      const res = await authAPI.getProfile();
      console.log('Profile response:', res.data);
      setUser(res.data);
      setProfileForm({
        name: res.data.name || '',
        email: res.data.email || ''
      });
    } catch (err) {
      console.error('Error fetching profile:', err);
      console.error('Error response:', err.response);
      setError('Failed to fetch profile information: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      // Redirect to login page
      window.location.href = '/login';
    } catch (err) {
      console.error('Error logging out:', err);
      // Still redirect to login page
      window.location.href = '/login';
    }
  };

  const handleLogoutAll = async () => {
    try {
      await authAPI.logoutAll();
      // Redirect to login page
      window.location.href = '/login';
    } catch (err) {
      console.error('Error logging out from all devices:', err);
      // Still redirect to login page
      window.location.href = '/login';
    }
  };

  const handleEditProfileClick = () => {
    setShowEditProfile(true);
    setShowChangePassword(false);
    setFormErrors({});
    setSuccessMessage('');
  };

  const handleChangePasswordClick = () => {
    setShowChangePassword(true);
    setShowEditProfile(false);
    setFormErrors({});
    setSuccessMessage('');
  };

  const handleCloseForms = () => {
    setShowEditProfile(false);
    setShowChangePassword(false);
    setFormErrors({});
    setSuccessMessage('');
    // Reset form fields
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || ''
      });
    }
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const handleProfileFormChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordFormChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateProfileForm = () => {
    const errors = {};
    
    if (!profileForm.name.trim()) {
      errors.name = 'Name is required';
    }
    
    if (!profileForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(profileForm.email)) {
      errors.email = 'Email is invalid';
    }
    
    return errors;
  };

  const validatePasswordForm = () => {
    const errors = {};
    
    if (!passwordForm.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }
    
    if (!passwordForm.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordForm.newPassword.length < 6) {
      errors.newPassword = 'Password must be at least 6 characters';
    }
    
    if (!passwordForm.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password';
    } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    return errors;
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    
    const errors = validateProfileForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    try {
      setLoading(true);
      setFormErrors({});
      setSuccessMessage('');
      
      const res = await authAPI.updateProfile(profileForm);
      setUser(res.data.user);
      setSuccessMessage(res.data.message);
      
      // Close the form after successful update
      setTimeout(() => {
        handleCloseForms();
      }, 2000);
    } catch (err) {
      console.error('Error updating profile:', err);
      const errorMessage = err.response?.data?.message || 'Failed to update profile';
      setFormErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    const errors = validatePasswordForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    try {
      setLoading(true);
      setFormErrors({});
      setSuccessMessage('');
      
      const res = await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword
      });
      
      setSuccessMessage(res.data.message);
      
      // Close the form and reset password fields after successful update
      setTimeout(() => {
        handleCloseForms();
      }, 2000);
    } catch (err) {
      console.error('Error changing password:', err);
      const errorMessage = err.response?.data?.message || 'Failed to change password';
      setFormErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  if (loading && !user) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5" style={{ backgroundColor: '#ffffff' }}>
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {/* Profile Header Card */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <div className="profile-avatar mx-auto mb-3" style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  backgroundColor: '#0d6efd',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '40px',
                  boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                }}>
                  {user && user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <h2 className="mb-1">{user?.name || 'User'}</h2>
                <p className="text-muted mb-0">{user?.email || 'user@example.com'}</p>
                <div className="mt-2">
                  <span className={`badge ${user?.isVerified ? 'bg-success' : 'bg-warning'}`}>
                    {user?.isVerified ? 'Verified Account' : 'Unverified Account'}
                  </span>
                </div>
              </div>
              
              <div className="row text-center mt-4">
                <div className="col-6 border-end">
                  <h4 className="mb-1">0</h4>
                  <p className="text-muted mb-0">Emails Processed</p>
                </div>
                <div className="col-6">
                  <h4 className="mb-1">Member</h4>
                  <p className="text-muted mb-0">Since {user?.createdAt ? new Date(user.createdAt).getFullYear() : 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Action Buttons Card */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white py-3">
              <h5 className="mb-0">Account Actions</h5>
            </div>
            <div className="card-body bg-white">
              <div className="d-grid gap-3 d-md-flex justify-content-md-end">
                <button 
                  className="btn btn-outline-secondary flex-fill flex-md-grow-0" 
                  type="button"
                  onClick={handleEditProfileClick}
                >
                  <i className="bi bi-pencil me-2"></i>
                  Edit Profile
                </button>
                <button 
                  className="btn btn-outline-secondary flex-fill flex-md-grow-0" 
                  type="button"
                  onClick={handleChangePasswordClick}
                >
                  <i className="bi bi-key me-2"></i>
                  Change Password
                </button>
                <button 
                  className="btn btn-outline-danger flex-fill flex-md-grow-0" 
                  type="button"
                  onClick={handleLogoutAll}
                >
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Logout from All Devices
                </button>
                <button 
                  className="btn btn-danger flex-fill flex-md-grow-0" 
                  type="button"
                  onClick={handleLogout}
                >
                  <i className="bi bi-power me-2"></i>
                  Logout
                </button>
              </div>
            </div>
          </div>
          
          {/* Edit Profile Form Modal */}
          {showEditProfile && (
            <div className="modal d-block" tabIndex="-1" role="dialog" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <div className="modal-dialog" role="document">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Edit Profile</h5>
                    <button type="button" className="btn-close" onClick={handleCloseForms}></button>
                  </div>
                  <form onSubmit={handleUpdateProfile}>
                    <div className="modal-body">
                      {formErrors.general && (
                        <div className="alert alert-danger">{formErrors.general}</div>
                      )}
                      {successMessage && (
                        <div className="alert alert-success">{successMessage}</div>
                      )}
                      <div className="mb-3">
                        <label htmlFor="name" className="form-label">Full Name</label>
                        <input
                          type="text"
                          className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
                          id="name"
                          name="name"
                          value={profileForm.name}
                          onChange={handleProfileFormChange}
                        />
                        {formErrors.name && <div className="invalid-feedback">{formErrors.name}</div>}
                      </div>
                      <div className="mb-3">
                        <label htmlFor="email" className="form-label">Email Address</label>
                        <input
                          type="email"
                          className={`form-control ${formErrors.email ? 'is-invalid' : ''}`}
                          id="email"
                          name="email"
                          value={profileForm.email}
                          onChange={handleProfileFormChange}
                        />
                        {formErrors.email && <div className="invalid-feedback">{formErrors.email}</div>}
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={handleCloseForms}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Updating...
                          </>
                        ) : (
                          'Update Profile'
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
          
          {/* Change Password Form Modal */}
          {showChangePassword && (
            <div className="modal d-block" tabIndex="-1" role="dialog" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <div className="modal-dialog" role="document">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Change Password</h5>
                    <button type="button" className="btn-close" onClick={handleCloseForms}></button>
                  </div>
                  <form onSubmit={handleChangePassword}>
                    <div className="modal-body">
                      {formErrors.general && (
                        <div className="alert alert-danger">{formErrors.general}</div>
                      )}
                      {successMessage && (
                        <div className="alert alert-success">{successMessage}</div>
                      )}
                      <div className="mb-3">
                        <label htmlFor="currentPassword" className="form-label">Current Password</label>
                        <input
                          type="password"
                          className={`form-control ${formErrors.currentPassword ? 'is-invalid' : ''}`}
                          id="currentPassword"
                          name="currentPassword"
                          value={passwordForm.currentPassword}
                          onChange={handlePasswordFormChange}
                        />
                        {formErrors.currentPassword && <div className="invalid-feedback">{formErrors.currentPassword}</div>}
                      </div>
                      <div className="mb-3">
                        <label htmlFor="newPassword" className="form-label">New Password</label>
                        <input
                          type="password"
                          className={`form-control ${formErrors.newPassword ? 'is-invalid' : ''}`}
                          id="newPassword"
                          name="newPassword"
                          value={passwordForm.newPassword}
                          onChange={handlePasswordFormChange}
                        />
                        {formErrors.newPassword && <div className="invalid-feedback">{formErrors.newPassword}</div>}
                      </div>
                      <div className="mb-3">
                        <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
                        <input
                          type="password"
                          className={`form-control ${formErrors.confirmPassword ? 'is-invalid' : ''}`}
                          id="confirmPassword"
                          name="confirmPassword"
                          value={passwordForm.confirmPassword}
                          onChange={handlePasswordFormChange}
                        />
                        {formErrors.confirmPassword && <div className="invalid-feedback">{formErrors.confirmPassword}</div>}
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={handleCloseForms}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Changing...
                          </>
                        ) : (
                          'Change Password'
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
          
          {/* Profile Details Card */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3">
              <h5 className="mb-0">Account Information</h5>
            </div>
            <div className="card-body bg-white">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}
              
              {!user && !error && (
                <div className="alert alert-warning" role="alert">
                  No profile data available
                </div>
              )}
              
              {user && (
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small mb-0">Full Name</label>
                    <p className="fw-bold mb-0">{user.name}</p>
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small mb-0">Email Address</label>
                    <p className="fw-bold mb-0">{user.email}</p>
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small mb-0">Account Status</label>
                    <p className="fw-bold mb-0">
                      <span className={`badge ${user.isVerified ? 'bg-success' : 'bg-warning'}`}>
                        {user.isVerified ? 'Verified' : 'Not Verified'}
                      </span>
                    </p>
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small mb-0">Member Since</label>
                    <p className="fw-bold mb-0">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : 'N/A'}
                    </p>
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small mb-0">Last Login</label>
                    <p className="fw-bold mb-0">Just now</p>
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small mb-0">Account Type</label>
                    <p className="fw-bold mb-0">
                      <span className="badge bg-primary">Free Plan</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;