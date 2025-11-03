// Ticket Details Modal and Forms Extension

TicketDashboard.prototype.showTicketDetails = async function(ticketId) {
    try {
        const ticket = await this.apiCall(`/tickets/${ticketId}`);
        this.showTicketModal(ticket);
    } catch (error) {
        this.showError('Failed to load ticket details');
    }
};

TicketDashboard.prototype.showTicketModal = function(ticket) {
    const modal = document.createElement('div');
    modal.className = 'ticket-modal-overlay';
    modal.innerHTML = `
        <div class="ticket-modal">
            <div class="modal-header">
                <h2>${ticket.number} - ${ticket.title}</h2>
                <button class="modal-close" onclick="this.closest('.ticket-modal-overlay').remove()">×</button>
            </div>
            
            <div class="modal-body">
                <div class="ticket-details-grid">
                    <!-- Left Column -->
                    <div class="ticket-info-section">
                        <div class="info-group">
                            <label>Status:</label>
                            <select class="status-update" data-field="status" data-ticket-id="${ticket.id}">
                                <option value="New" ${ticket.status === 'New' ? 'selected' : ''}>New</option>
                                <option value="In Progress" ${ticket.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                                <option value="Assigned" ${ticket.status === 'Assigned' ? 'selected' : ''}>Assigned</option>
                                <option value="On Hold" ${ticket.status === 'On Hold' ? 'selected' : ''}>On Hold</option>
                                <option value="Resolved" ${ticket.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                                <option value="Closed" ${ticket.status === 'Closed' ? 'selected' : ''}>Closed</option>
                            </select>
                        </div>
                        
                        <div class="info-group">
                            <label>Priority:</label>
                            <select class="priority-update" data-field="priority" data-ticket-id="${ticket.id}">
                                <option value="Low" ${ticket.priority === 'Low' ? 'selected' : ''}>Low</option>
                                <option value="Medium" ${ticket.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                                <option value="High" ${ticket.priority === 'High' ? 'selected' : ''}>High</option>
                                <option value="Critical" ${ticket.priority === 'Critical' ? 'selected' : ''}>Critical</option>
                            </select>
                        </div>
                        
                        <div class="info-group">
                            <label>Category:</label>
                            <span class="info-value">${ticket.category}</span>
                        </div>
                        
                        <div class="info-group">
                            <label>Assignee:</label>
                            <input type="text" class="assignee-update" value="${ticket.assignee || ''}" 
                                   data-field="assignee" data-ticket-id="${ticket.id}" placeholder="Assign to...">
                        </div>
                        
                        <div class="info-group">
                            <label>Reporter:</label>
                            <span class="info-value">${ticket.reporter}</span>
                        </div>
                        
                        <div class="info-group">
                            <label>Created:</label>
                            <span class="info-value">${this.formatDateTime(ticket.createdDate)}</span>
                        </div>
                        
                        <div class="info-group">
                            <label>Updated:</label>
                            <span class="info-value">${this.formatDateTime(ticket.updatedDate)}</span>
                        </div>
                        
                        ${ticket.resolvedDate ? `
                        <div class="info-group">
                            <label>Resolved:</label>
                            <span class="info-value">${this.formatDateTime(ticket.resolvedDate)}</span>
                        </div>
                        ` : ''}
                        
                        <div class="info-group">
                            <label>Tags:</label>
                            <div class="tags-container">
                                ${(ticket.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <!-- Right Column -->
                    <div class="ticket-content-section">
                        <div class="description-section">
                            <h3>Description</h3>
                            <div class="description-content">${ticket.description}</div>
                        </div>
                        
                        <div class="comments-section">
                            <h3>Comments (${(ticket.comments || []).length})</h3>
                            <div class="comments-list" id="commentsList-${ticket.id}">
                                ${this.renderComments(ticket.comments || [])}
                            </div>
                            
                            <div class="add-comment-section">
                                <textarea class="comment-input" id="newComment-${ticket.id}" 
                                         placeholder="Add a comment..." rows="3"></textarea>
                                <button class="btn btn-primary" onclick="ticketApp.addTicketComment('${ticket.id}')">
                                    Add Comment
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="modal-footer">
                <div class="modal-actions">
                    <button class="btn btn-primary" onclick="ticketApp.saveTicketChanges('${ticket.id}')">
                        <span>💾</span> Save Changes
                    </button>
                    <button class="btn btn-success" onclick="ticketApp.resolveTicket('${ticket.id}')">
                        <span>✅</span> Mark Resolved
                    </button>
                    <button class="btn btn-warning" onclick="ticketApp.editTicket('${ticket.id}')">
                        <span>✏️</span> Edit Details
                    </button>
                    <button class="btn btn-danger" onclick="ticketApp.confirmDeleteTicket('${ticket.id}')">
                        <span>🗑️</span> Delete
                    </button>
                </div>
            </div>
        </div>
        
        ${this.getTicketModalStyles()}
    `;
    
    document.body.appendChild(modal);
    
    // Setup change listeners for quick updates
    this.setupQuickUpdateListeners(ticket.id);
    
    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
};

TicketDashboard.prototype.getTicketModalStyles = function() {
    return `
        <style>
            .ticket-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                z-index: 10000;
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 20px;
            }
            
            .ticket-modal {
                background: white;
                border-radius: 12px;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
                max-width: 1200px;
                width: 100%;
                max-height: 90vh;
                overflow: hidden;
                display: flex;
                flex-direction: column;
            }
            
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px 30px;
                border-bottom: 2px solid #e9ecef;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }
            
            .modal-header h2 {
                margin: 0;
                font-size: 20px;
                font-weight: 600;
            }
            
            .modal-close {
                background: none;
                border: none;
                color: white;
                font-size: 24px;
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background-color 0.2s ease;
            }
            
            .modal-close:hover {
                background: rgba(255, 255, 255, 0.2);
            }
            
            .modal-body {
                flex: 1;
                overflow-y: auto;
                padding: 30px;
            }
            
            .ticket-details-grid {
                display: grid;
                grid-template-columns: 350px 1fr;
                gap: 30px;
                min-height: 500px;
            }
            
            .ticket-info-section {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
                border: 1px solid #e9ecef;
                height: fit-content;
            }
            
            .info-group {
                margin-bottom: 20px;
            }
            
            .info-group label {
                display: block;
                font-size: 12px;
                font-weight: 600;
                color: #495057;
                text-transform: uppercase;
                margin-bottom: 5px;
                letter-spacing: 0.5px;
            }
            
            .info-value {
                display: block;
                padding: 8px 0;
                color: #2c3e50;
                font-weight: 500;
            }
            
            .status-update,
            .priority-update,
            .assignee-update {
                width: 100%;
                padding: 8px 12px;
                border: 1px solid #ced4da;
                border-radius: 4px;
                font-size: 14px;
                background: white;
                color: #495057;
            }
            
            .status-update:focus,
            .priority-update:focus,
            .assignee-update:focus {
                outline: none;
                border-color: #007bff;
                box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
            }
            
            .tags-container {
                display: flex;
                flex-wrap: wrap;
                gap: 5px;
            }
            
            .tag {
                background: #e7f3ff;
                color: #0066cc;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 500;
            }
            
            .ticket-content-section {
                display: flex;
                flex-direction: column;
                gap: 25px;
            }
            
            .description-section h3,
            .comments-section h3 {
                margin: 0 0 15px 0;
                color: #2c3e50;
                font-size: 18px;
                font-weight: 600;
                border-bottom: 2px solid #e9ecef;
                padding-bottom: 10px;
            }
            
            .description-content {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
                border: 1px solid #e9ecef;
                line-height: 1.6;
                color: #495057;
                white-space: pre-wrap;
            }
            
            .comments-list {
                max-height: 300px;
                overflow-y: auto;
                margin-bottom: 20px;
            }
            
            .comment-item {
                background: white;
                border: 1px solid #e9ecef;
                border-radius: 8px;
                padding: 15px;
                margin-bottom: 15px;
            }
            
            .comment-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 10px;
                padding-bottom: 8px;
                border-bottom: 1px solid #f1f3f4;
            }
            
            .comment-author {
                font-weight: 600;
                color: #2c3e50;
            }
            
            .comment-date {
                font-size: 12px;
                color: #6c757d;
            }
            
            .comment-content {
                color: #495057;
                line-height: 1.5;
                white-space: pre-wrap;
            }
            
            .add-comment-section {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
                border: 1px solid #e9ecef;
            }
            
            .comment-input {
                width: 100%;
                padding: 12px;
                border: 1px solid #ced4da;
                border-radius: 4px;
                font-size: 14px;
                font-family: inherit;
                resize: vertical;
                margin-bottom: 10px;
            }
            
            .comment-input:focus {
                outline: none;
                border-color: #007bff;
                box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
            }
            
            .modal-footer {
                padding: 20px 30px;
                border-top: 2px solid #e9ecef;
                background: #f8f9fa;
            }
            
            .modal-actions {
                display: flex;
                gap: 10px;
                justify-content: flex-end;
            }
            
            .btn {
                padding: 10px 16px;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;
                font-weight: 500;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 5px;
                transition: all 0.2s ease;
            }
            
            .btn-primary { background: #007bff; color: white; }
            .btn-success { background: #28a745; color: white; }
            .btn-warning { background: #ffc107; color: #212529; }
            .btn-danger { background: #dc3545; color: white; }
            .btn-secondary { background: #6c757d; color: white; }
            
            .btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            }
            
            @media (max-width: 768px) {
                .ticket-modal {
                    margin: 10px;
                    max-height: 95vh;
                }
                
                .ticket-details-grid {
                    grid-template-columns: 1fr;
                    gap: 20px;
                }
                
                .modal-actions {
                    flex-wrap: wrap;
                    justify-content: center;
                }
                
                .modal-body {
                    padding: 20px;
                }
            }
        </style>
    `;
};

TicketDashboard.prototype.renderComments = function(comments) {
    if (!comments || comments.length === 0) {
        return '<div class="no-comments">No comments yet.</div>';
    }
    
    return comments.map(comment => `
        <div class="comment-item">
            <div class="comment-header">
                <span class="comment-author">${comment.author}</span>
                <span class="comment-date">${this.formatDateTime(comment.createdDate)}</span>
            </div>
            <div class="comment-content">${comment.content}</div>
        </div>
    `).join('');
};

TicketDashboard.prototype.setupQuickUpdateListeners = function(ticketId) {
    const statusSelect = document.querySelector(`[data-field="status"][data-ticket-id="${ticketId}"]`);
    const prioritySelect = document.querySelector(`[data-field="priority"][data-ticket-id="${ticketId}"]`);
    const assigneeInput = document.querySelector(`[data-field="assignee"][data-ticket-id="${ticketId}"]`);
    
    [statusSelect, prioritySelect].forEach(element => {
        if (element) {
            element.addEventListener('change', async (e) => {
                const field = e.target.dataset.field;
                const value = e.target.value;
                
                try {
                    await this.updateTicket(ticketId, { [field]: value });
                    this.showSuccess(`${field.charAt(0).toUpperCase() + field.slice(1)} updated successfully!`);
                } catch (error) {
                    this.showError(`Failed to update ${field}`);
                    // Revert the change
                    e.target.selectedIndex = 0;
                }
            });
        }
    });
    
    if (assigneeInput) {
        assigneeInput.addEventListener('blur', async (e) => {
            const value = e.target.value.trim();
            try {
                await this.updateTicket(ticketId, { assignee: value });
                this.showSuccess('Assignee updated successfully!');
            } catch (error) {
                this.showError('Failed to update assignee');
            }
        });
    }
};

TicketDashboard.prototype.addTicketComment = async function(ticketId) {
    const commentInput = document.getElementById(`newComment-${ticketId}`);
    const content = commentInput.value.trim();
    
    if (!content) {
        this.showError('Please enter a comment');
        return;
    }
    
    try {
        const comment = {
            content: content,
            author: 'Current User', // Replace with actual current user
            createdDate: new Date().toISOString()
        };
        
        await this.addComment(ticketId, comment);
        
        // Refresh the comments list
        const commentsList = document.getElementById(`commentsList-${ticketId}`);
        if (commentsList) {
            // Add the new comment to the list
            const newCommentHtml = `
                <div class="comment-item">
                    <div class="comment-header">
                        <span class="comment-author">${comment.author}</span>
                        <span class="comment-date">${this.formatDateTime(comment.createdDate)}</span>
                    </div>
                    <div class="comment-content">${comment.content}</div>
                </div>
            `;
            commentsList.insertAdjacentHTML('beforeend', newCommentHtml);
        }
        
        // Clear the input
        commentInput.value = '';
        
    } catch (error) {
        this.showError('Failed to add comment');
    }
};

TicketDashboard.prototype.saveTicketChanges = function(ticketId) {
    this.showSuccess('Changes saved successfully!');
    // The changes are already saved via the quick update listeners
};

TicketDashboard.prototype.resolveTicket = async function(ticketId) {
    try {
        await this.updateTicket(ticketId, { 
            status: 'Resolved',
            resolvedDate: new Date().toISOString()
        });
        
        // Update the modal if it's open
        const statusSelect = document.querySelector(`[data-field="status"][data-ticket-id="${ticketId}"]`);
        if (statusSelect) {
            statusSelect.value = 'Resolved';
        }
        
        this.showSuccess('Ticket marked as resolved!');
    } catch (error) {
        this.showError('Failed to resolve ticket');
    }
};

TicketDashboard.prototype.formatDateTime = function(dateString) {
    if (!dateString) return 'Unknown';
    
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};