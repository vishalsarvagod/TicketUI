// Create and Edit Ticket Forms Extension

TicketDashboard.prototype.showCreateTicketForm = function() {
    this.currentView = 'create';
    this.updateNavigation('nav-create');
    document.getElementById('pageTitle').textContent = 'Create New Ticket';
    
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div class="ticket-form-container">
            <form id="createTicketForm" class="ticket-form">
                <div class="form-grid">
                    <!-- Left Column -->
                    <div class="form-section">
                        <h3>Basic Information</h3>
                        
                        <div class="form-group required">
                            <label for="ticketTitle">Title *</label>
                            <input type="text" id="ticketTitle" name="title" required
                                   placeholder="Brief description of the issue" maxlength="200">
                            <div class="form-help">Enter a clear, concise title for the ticket</div>
                        </div>
                        
                        <div class="form-group required">
                            <label for="ticketDescription">Description *</label>
                            <textarea id="ticketDescription" name="description" required
                                      rows="6" placeholder="Detailed description of the issue..."
                                      maxlength="2000"></textarea>
                            <div class="form-help">Provide detailed information about the issue</div>
                        </div>
                        
                        <div class="form-group required">
                            <label for="ticketCategory">Category *</label>
                            <select id="ticketCategory" name="category" required>
                                <option value="">Select Category</option>
                                <option value="Authentication">Authentication</option>
                                <option value="Email System">Email System</option>
                                <option value="Database">Database</option>
                                <option value="Mobile App">Mobile App</option>
                                <option value="Reporting">Reporting</option>
                                <option value="File Management">File Management</option>
                                <option value="User Management">User Management</option>
                                <option value="Network">Network</option>
                                <option value="Hardware">Hardware</option>
                                <option value="Software">Software</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="ticketTags">Tags</label>
                            <input type="text" id="ticketTags" name="tags"
                                   placeholder="Enter tags separated by commas">
                            <div class="form-help">Add relevant tags to help categorize this ticket</div>
                        </div>
                    </div>
                    
                    <!-- Right Column -->
                    <div class="form-section">
                        <h3>Assignment & Priority</h3>
                        
                        <div class="form-group required">
                            <label for="ticketPriority">Priority *</label>
                            <select id="ticketPriority" name="priority" required>
                                <option value="">Select Priority</option>
                                <option value="Low">Low - Minor issue, no immediate impact</option>
                                <option value="Medium" selected>Medium - Normal business impact</option>
                                <option value="High">High - Significant business impact</option>
                                <option value="Critical">Critical - Severe business impact</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="ticketAssignee">Assign To</label>
                            <input type="text" id="ticketAssignee" name="assignee"
                                   placeholder="Enter assignee name or leave blank">
                            <div class="form-help">Leave blank to assign later</div>
                        </div>
                        
                        <div class="form-group">
                            <label for="ticketReporter">Reporter</label>
                            <input type="text" id="ticketReporter" name="reporter"
                                   value="Current User" readonly>
                            <div class="form-help">Automatically set to current user</div>
                        </div>
                        
                        <div class="form-group">
                            <label for="ticketStatus">Status</label>
                            <select id="ticketStatus" name="status">
                                <option value="New" selected>New</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Assigned">Assigned</option>
                            </select>
                        </div>
                        
                        <!-- Priority Guidelines -->
                        <div class="priority-guidelines">
                            <h4>Priority Guidelines</h4>
                            <div class="priority-guide">
                                <span class="priority-badge priority-critical">Critical</span>
                                <span>System down, business stopped</span>
                            </div>
                            <div class="priority-guide">
                                <span class="priority-badge priority-high">High</span>
                                <span>Major feature not working</span>
                            </div>
                            <div class="priority-guide">
                                <span class="priority-badge priority-medium">Medium</span>
                                <span>Minor issue affecting work</span>
                            </div>
                            <div class="priority-guide">
                                <span class="priority-badge priority-low">Low</span>
                                <span>Enhancement or minor bug</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">
                        <span>🎫</span> Create Ticket
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="ticketApp.cancelCreateTicket()">
                        <span>❌</span> Cancel
                    </button>
                    <button type="button" class="btn btn-warning" onclick="ticketApp.saveDraft()">
                        <span>💾</span> Save Draft
                    </button>
                </div>
            </form>
        </div>
        
        ${this.getTicketFormStyles()}
    `;
    
    // Setup form validation and handlers
    this.setupFormValidation();
    this.setupFormSubmission();
};

TicketDashboard.prototype.editTicket = async function(ticketId) {
    try {
        const ticket = await this.apiCall(`/tickets/${ticketId}`);
        this.showEditTicketForm(ticket);
    } catch (error) {
        this.showError('Failed to load ticket for editing');
    }
};

TicketDashboard.prototype.showEditTicketForm = function(ticket) {
    // Close any open modal first
    const existingModal = document.querySelector('.ticket-modal-overlay');
    if (existingModal) {
        existingModal.remove();
    }
    
    this.currentView = 'edit';
    this.updateNavigation('nav-all-tickets');
    document.getElementById('pageTitle').textContent = `Edit Ticket - ${ticket.number}`;
    
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div class="ticket-form-container">
            <div class="edit-ticket-header">
                <h3>Editing Ticket: ${ticket.number}</h3>
                <div class="ticket-meta">
                    Created: ${this.formatDateTime(ticket.createdDate)} | 
                    Updated: ${this.formatDateTime(ticket.updatedDate)}
                </div>
            </div>
            
            <form id="editTicketForm" class="ticket-form" data-ticket-id="${ticket.id}">
                <div class="form-grid">
                    <!-- Left Column -->
                    <div class="form-section">
                        <h3>Basic Information</h3>
                        
                        <div class="form-group required">
                            <label for="editTicketTitle">Title *</label>
                            <input type="text" id="editTicketTitle" name="title" required
                                   value="${ticket.title}" maxlength="200">
                        </div>
                        
                        <div class="form-group required">
                            <label for="editTicketDescription">Description *</label>
                            <textarea id="editTicketDescription" name="description" required
                                      rows="6" maxlength="2000">${ticket.description}</textarea>
                        </div>
                        
                        <div class="form-group required">
                            <label for="editTicketCategory">Category *</label>
                            <select id="editTicketCategory" name="category" required>
                                <option value="">Select Category</option>
                                ${this.getCategoryOptions(ticket.category)}
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="editTicketTags">Tags</label>
                            <input type="text" id="editTicketTags" name="tags"
                                   value="${(ticket.tags || []).join(', ')}">
                        </div>
                    </div>
                    
                    <!-- Right Column -->
                    <div class="form-section">
                        <h3>Assignment & Priority</h3>
                        
                        <div class="form-group required">
                            <label for="editTicketPriority">Priority *</label>
                            <select id="editTicketPriority" name="priority" required>
                                ${this.getPriorityOptions(ticket.priority)}
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="editTicketAssignee">Assign To</label>
                            <input type="text" id="editTicketAssignee" name="assignee"
                                   value="${ticket.assignee || ''}">
                        </div>
                        
                        <div class="form-group">
                            <label for="editTicketReporter">Reporter</label>
                            <input type="text" id="editTicketReporter" name="reporter"
                                   value="${ticket.reporter}" readonly>
                        </div>
                        
                        <div class="form-group">
                            <label for="editTicketStatus">Status</label>
                            <select id="editTicketStatus" name="status">
                                ${this.getStatusOptions(ticket.status)}
                            </select>
                        </div>
                        
                        <!-- Change Log Section -->
                        <div class="change-log-section">
                            <h4>Recent Changes</h4>
                            <div class="change-item">
                                <strong>Last Updated:</strong> ${this.formatDateTime(ticket.updatedDate)}
                            </div>
                            ${ticket.resolvedDate ? `
                            <div class="change-item">
                                <strong>Resolved:</strong> ${this.formatDateTime(ticket.resolvedDate)}
                            </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
                
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">
                        <span>💾</span> Update Ticket
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="ticketApp.cancelEditTicket('${ticket.id}')">
                        <span>❌</span> Cancel
                    </button>
                    <button type="button" class="btn btn-success" onclick="ticketApp.resolveTicket('${ticket.id}')">
                        <span>✅</span> Mark Resolved
                    </button>
                    <button type="button" class="btn btn-info" onclick="ticketApp.showTicketDetails('${ticket.id}')">
                        <span>👁️</span> View Details
                    </button>
                </div>
            </form>
        </div>
        
        ${this.getTicketFormStyles()}
    `;
    
    // Setup form validation and handlers for edit form
    this.setupFormValidation('#editTicketForm');
    this.setupEditFormSubmission(ticket.id);
};

TicketDashboard.prototype.getTicketFormStyles = function() {
    return `
        <style>
            .ticket-form-container {
                max-width: 1000px;
                margin: 0 auto;
            }
            
            .edit-ticket-header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 20px;
                border-radius: 8px 8px 0 0;
                margin-bottom: 0;
            }
            
            .edit-ticket-header h3 {
                margin: 0 0 5px 0;
                font-size: 20px;
            }
            
            .ticket-meta {
                font-size: 14px;
                opacity: 0.9;
            }
            
            .ticket-form {
                background: white;
                border-radius: 0 0 8px 8px;
                padding: 30px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            
            .form-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 40px;
                margin-bottom: 30px;
            }
            
            .form-section h3 {
                margin: 0 0 20px 0;
                color: #2c3e50;
                font-size: 18px;
                font-weight: 600;
                border-bottom: 2px solid #e9ecef;
                padding-bottom: 10px;
            }
            
            .form-group {
                margin-bottom: 20px;
            }
            
            .form-group.required label::after {
                content: " *";
                color: #dc3545;
                font-weight: bold;
            }
            
            .form-group label {
                display: block;
                margin-bottom: 5px;
                font-weight: 600;
                color: #495057;
                font-size: 14px;
            }
            
            .form-group input,
            .form-group select,
            .form-group textarea {
                width: 100%;
                padding: 10px 12px;
                border: 2px solid #e9ecef;
                border-radius: 6px;
                font-size: 14px;
                font-family: inherit;
                transition: border-color 0.2s ease, box-shadow 0.2s ease;
                background: white;
            }
            
            .form-group input:focus,
            .form-group select:focus,
            .form-group textarea:focus {
                outline: none;
                border-color: #007bff;
                box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
            }
            
            .form-group input[readonly] {
                background: #f8f9fa;
                color: #6c757d;
            }
            
            .form-help {
                margin-top: 5px;
                font-size: 12px;
                color: #6c757d;
                font-style: italic;
            }
            
            .priority-guidelines {
                background: #f8f9fa;
                border: 1px solid #e9ecef;
                border-radius: 6px;
                padding: 15px;
                margin-top: 20px;
            }
            
            .priority-guidelines h4 {
                margin: 0 0 10px 0;
                color: #495057;
                font-size: 14px;
            }
            
            .priority-guide {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 8px;
                font-size: 12px;
            }
            
            .priority-guide:last-child {
                margin-bottom: 0;
            }
            
            .change-log-section {
                background: #f8f9fa;
                border: 1px solid #e9ecef;
                border-radius: 6px;
                padding: 15px;
                margin-top: 20px;
            }
            
            .change-log-section h4 {
                margin: 0 0 10px 0;
                color: #495057;
                font-size: 14px;
            }
            
            .change-item {
                font-size: 13px;
                color: #6c757d;
                margin-bottom: 5px;
            }
            
            .form-actions {
                display: flex;
                gap: 15px;
                justify-content: flex-start;
                padding-top: 20px;
                border-top: 2px solid #e9ecef;
            }
            
            .form-validation-error {
                border-color: #dc3545 !important;
                box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.1) !important;
            }
            
            .error-message {
                color: #dc3545;
                font-size: 12px;
                margin-top: 5px;
                display: block;
            }
            
            .success-message {
                color: #28a745;
                font-size: 12px;
                margin-top: 5px;
                display: block;
            }
            
            @media (max-width: 768px) {
                .form-grid {
                    grid-template-columns: 1fr;
                    gap: 20px;
                }
                
                .ticket-form {
                    padding: 20px;
                }
                
                .form-actions {
                    flex-direction: column;
                }
                
                .btn {
                    width: 100%;
                    justify-content: center;
                }
            }
        </style>
    `;
};

TicketDashboard.prototype.getCategoryOptions = function(selectedCategory) {
    const categories = [
        'Authentication', 'Email System', 'Database', 'Mobile App', 
        'Reporting', 'File Management', 'User Management', 'Network', 
        'Hardware', 'Software', 'Other'
    ];
    
    return categories.map(category => 
        `<option value="${category}" ${category === selectedCategory ? 'selected' : ''}>${category}</option>`
    ).join('');
};

TicketDashboard.prototype.getPriorityOptions = function(selectedPriority) {
    const priorities = [
        { value: 'Low', label: 'Low - Minor issue, no immediate impact' },
        { value: 'Medium', label: 'Medium - Normal business impact' },
        { value: 'High', label: 'High - Significant business impact' },
        { value: 'Critical', label: 'Critical - Severe business impact' }
    ];
    
    return priorities.map(priority => 
        `<option value="${priority.value}" ${priority.value === selectedPriority ? 'selected' : ''}>${priority.label}</option>`
    ).join('');
};

TicketDashboard.prototype.getStatusOptions = function(selectedStatus) {
    const statuses = ['New', 'In Progress', 'Assigned', 'On Hold', 'Resolved', 'Closed'];
    
    return statuses.map(status => 
        `<option value="${status}" ${status === selectedStatus ? 'selected' : ''}>${status}</option>`
    ).join('');
};

TicketDashboard.prototype.setupFormValidation = function(formSelector = '#createTicketForm') {
    const form = document.querySelector(formSelector);
    if (!form) return;
    
    // Real-time validation
    const requiredFields = form.querySelectorAll('input[required], select[required], textarea[required]');
    requiredFields.forEach(field => {
        field.addEventListener('blur', () => this.validateField(field));
        field.addEventListener('input', () => this.clearFieldError(field));
    });
    
    // Character count for description
    const descriptionField = form.querySelector('textarea[name="description"]');
    if (descriptionField) {
        this.setupCharacterCounter(descriptionField);
    }
};

TicketDashboard.prototype.validateField = function(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    // Remove existing error
    this.clearFieldError(field);
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'This field is required';
    }
    
    // Specific field validations
    if (isValid && value) {
        switch (field.name) {
            case 'title':
                if (value.length < 5) {
                    isValid = false;
                    errorMessage = 'Title must be at least 5 characters long';
                }
                break;
            case 'description':
                if (value.length < 20) {
                    isValid = false;
                    errorMessage = 'Description must be at least 20 characters long';
                }
                break;
        }
    }
    
    if (!isValid) {
        this.showFieldError(field, errorMessage);
    }
    
    return isValid;
};

TicketDashboard.prototype.showFieldError = function(field, message) {
    field.classList.add('form-validation-error');
    
    let errorDiv = field.parentElement.querySelector('.error-message');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        field.parentElement.appendChild(errorDiv);
    }
    errorDiv.textContent = message;
};

TicketDashboard.prototype.clearFieldError = function(field) {
    field.classList.remove('form-validation-error');
    const errorDiv = field.parentElement.querySelector('.error-message');
    if (errorDiv) {
        errorDiv.remove();
    }
};

TicketDashboard.prototype.setupCharacterCounter = function(textarea) {
    const maxLength = textarea.getAttribute('maxlength');
    if (!maxLength) return;
    
    const counter = document.createElement('div');
    counter.className = 'character-counter';
    counter.style.cssText = 'font-size: 12px; color: #6c757d; text-align: right; margin-top: 5px;';
    
    const updateCounter = () => {
        const remaining = maxLength - textarea.value.length;
        counter.textContent = `${remaining} characters remaining`;
        counter.style.color = remaining < 100 ? '#dc3545' : '#6c757d';
    };
    
    textarea.addEventListener('input', updateCounter);
    textarea.parentElement.appendChild(counter);
    updateCounter();
};

TicketDashboard.prototype.setupFormSubmission = function() {
    const form = document.getElementById('createTicketForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Validate all fields
        const requiredFields = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isFormValid = true;
        
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isFormValid = false;
            }
        });
        
        if (!isFormValid) {
            this.showError('Please fix the validation errors before submitting');
            return;
        }
        
        // Collect form data
        const formData = new FormData(form);
        const ticketData = {
            title: formData.get('title').trim(),
            description: formData.get('description').trim(),
            category: formData.get('category'),
            priority: formData.get('priority'),
            assignee: formData.get('assignee')?.trim() || null,
            reporter: formData.get('reporter').trim(),
            status: formData.get('status'),
            tags: formData.get('tags') ? 
                  formData.get('tags').split(',').map(tag => tag.trim()).filter(tag => tag) : [],
            createdDate: new Date().toISOString()
        };
        
        try {
            // Show loading state
            const submitButton = form.querySelector('button[type="submit"]');
            const originalText = submitButton.innerHTML;
            submitButton.innerHTML = '<span>⏳</span> Creating...';
            submitButton.disabled = true;
            
            await this.createTicket(ticketData);
            
            // Success - redirect to ticket list
            this.showSuccess('Ticket created successfully!');
            setTimeout(() => {
                this.showTicketList();
            }, 1500);
            
        } catch (error) {
            // Restore button state
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
            
            this.showError('Failed to create ticket. Please try again.');
        }
    });
};

TicketDashboard.prototype.setupEditFormSubmission = function(ticketId) {
    const form = document.getElementById('editTicketForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Validate all fields
        const requiredFields = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isFormValid = true;
        
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isFormValid = false;
            }
        });
        
        if (!isFormValid) {
            this.showError('Please fix the validation errors before submitting');
            return;
        }
        
        // Collect form data
        const formData = new FormData(form);
        const updateData = {
            title: formData.get('title').trim(),
            description: formData.get('description').trim(),
            category: formData.get('category'),
            priority: formData.get('priority'),
            assignee: formData.get('assignee')?.trim() || null,
            status: formData.get('status'),
            tags: formData.get('tags') ? 
                  formData.get('tags').split(',').map(tag => tag.trim()).filter(tag => tag) : [],
            updatedDate: new Date().toISOString()
        };
        
        try {
            // Show loading state
            const submitButton = form.querySelector('button[type="submit"]');
            const originalText = submitButton.innerHTML;
            submitButton.innerHTML = '<span>⏳</span> Updating...';
            submitButton.disabled = true;
            
            await this.updateTicket(ticketId, updateData);
            
            // Success - show ticket details
            this.showSuccess('Ticket updated successfully!');
            setTimeout(() => {
                this.showTicketDetails(ticketId);
            }, 1500);
            
        } catch (error) {
            // Restore button state
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
            
            this.showError('Failed to update ticket. Please try again.');
        }
    });
};

TicketDashboard.prototype.cancelCreateTicket = function() {
    if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
        this.showDashboardView();
    }
};

TicketDashboard.prototype.cancelEditTicket = function(ticketId) {
    if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
        this.showTicketDetails(ticketId);
    }
};

TicketDashboard.prototype.saveDraft = function() {
    // Save form data to localStorage as draft
    const form = document.getElementById('createTicketForm');
    if (!form) return;
    
    const formData = new FormData(form);
    const draftData = {
        title: formData.get('title'),
        description: formData.get('description'),
        category: formData.get('category'),
        priority: formData.get('priority'),
        assignee: formData.get('assignee'),
        tags: formData.get('tags'),
        savedAt: new Date().toISOString()
    };
    
    localStorage.setItem('ticketDraft', JSON.stringify(draftData));
    this.showSuccess('Draft saved successfully!');
};