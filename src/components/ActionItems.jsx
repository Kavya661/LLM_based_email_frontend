import React from 'react';

const ActionItems = ({ actionItems, onDeleteActionItem, onUpdateActionItem }) => {
  if (!actionItems || actionItems.length === 0) return null;

  return (
    <div className="action-items-card card">
      <div className="card-header">
        <h5 className="mb-0">
          <i className="bi bi-list-check me-2"></i>
          Action Items
        </h5>
      </div>
      <ul className="list-group list-group-flush">
        {actionItems.map((item, index) => (
          <li key={item._id || item.id || index} className={`action-item list-group-item ${item.completed ? 'completed' : ''}`}>
            <div className="d-flex flex-column">
              <div className="d-flex align-items-center mb-1">
                <input 
                  type="checkbox" 
                  checked={item.completed || false} 
                  onChange={() => onUpdateActionItem && onUpdateActionItem(index, { ...item, completed: !item.completed })} 
                  className="form-check-input action-checkbox me-2"
                />
                <span className="action-description flex-grow-1 fw-bold">
                  {item.action_required}
                </span>
                <div className="d-flex gap-2">
                  {!item.completed && onUpdateActionItem && (
                    <button 
                      className="btn btn-sm btn-outline-success"
                      onClick={() => onUpdateActionItem(index, { ...item, completed: true })}
                    >
                      Completed
                    </button>
                  )}
                  {item.completed && onUpdateActionItem && (
                    <button 
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => onUpdateActionItem(index, { ...item, completed: false })}
                    >
                      In Progress
                    </button>
                  )}
                  {onDeleteActionItem && (
                    <button 
                      className="btn btn-sm btn-outline-danger ms-2"
                      onClick={() => onDeleteActionItem(index)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  )}
                </div>
              </div>
              {/* Only show additional details if they exist (for complex action items) */}
              {(item.requested_time || item.from || item.confirmation_needed) && (
                <div className="d-flex flex-wrap gap-2 ms-4">
                  {item.requested_time && (
                    <span className="action-due-date badge bg-info">
                      <i className="bi bi-clock me-1"></i>
                      {item.requested_time}
                    </span>
                  )}
                  <span className="action-from badge bg-secondary">
                    <i className="bi bi-person me-1"></i>
                    {item.from}
                  </span>
                  <span className="confirmation-needed badge bg-warning text-dark">
                    Confirmation: {item.confirmation_needed}
                  </span>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ActionItems;