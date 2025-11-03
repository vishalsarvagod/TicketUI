// Extended methods for TicketDashboard class - Ticket List and Management

// Add these methods to the TicketDashboard class
TicketDashboard.prototype.showTicketList = async function(filters = {}) {
    this.currentView = 'tickets';
    this.updateNavigation('nav-all-tickets');
    document.getElementById('pageTitle').textContent = 'All Tickets';
    
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div class="ticket-list-container">
            <!-- Filters Section -->
            <div class="filters-section">
                <div class="filters-row">
                    <div class="filter-group">
                        <label for="statusFilter">Status:</label>
                        <select id="statusFilter" class="filter-select">
                            <option value="">All Status</option>
                            <option value="New">New</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Assigned">Assigned</option>
                            <option value="On Hold">On Hold</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label for="priorityFilter">Priority:</label>
                        <select id="priorityFilter" class="filter-select">
                            <option value="">All Priorities</option>
                            <option value="Critical">Critical</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label for="categoryFilter">Category:</label>
                        <select id="categoryFilter" class="filter-select">
                            <option value="">All Categories</option>
                            <option value="Authentication">Authentication</option>
                            <option value="Email System">Email System</option>
                            <option value="Database">Database</option>
                            <option value="Mobile App">Mobile App</option>
                            <option value="Reporting">Reporting</option>
                            <option value="File Management">File Management</option>
                            <option value="User Management">User Management</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <input type="text" id="searchInput" placeholder="Search tickets..." class="search-input">
                    </div>
                    <button class="btn btn-primary" onclick="ticketApp.applyFilters()">
                        <span>🔍</span> Filter
                    </button>
                    <button class="btn btn-secondary" onclick="ticketApp.clearFilters()">
                        <span>🗑️</span> Clear
                    </button>
                </div>
            </div>
            
            <!-- Ticket Table -->
            <div class="ticket-table-container">
                <div class="loading"><div class="spinner"></div></div>
            </div>
            
            <!-- Pagination -->
            <div class="pagination-container" id="paginationContainer" style="display: none;">
                <div class="pagination-info" id="paginationInfo"></div>
                <div class="pagination-controls" id="paginationControls"></div>
            </div>
        </div>
        
        ${this.getTicketListStyles()}
    `;
    
    // Load tickets
    await this.loadAndDisplayTickets(filters);
    
    // Setup filter event listeners
    this.setupFilterListeners();
};

TicketDashboard.prototype.getTicketListStyles = function() {
    return `
        <style>
            .ticket-list-container {
                display: flex;
                flex-direction: column;
                gap: 20px;
            }
            
            .filters-section {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
                border: 1px solid #e9ecef;
            }
            
            .filters-row {
                display: flex;
                flex-wrap: wrap;
                gap: 15px;
                align-items: end;
            }
            
            .filter-group {
                display: flex;
                flex-direction: column;
                gap: 5px;
            }
            
            .filter-group label {
                font-size: 12px;
                font-weight: 600;
                color: #495057;
                text-transform: uppercase;
            }
            
            .filter-select,
            .search-input {
                padding: 8px 12px;
                border: 1px solid #ced4da;
                border-radius: 4px;
                font-size: 14px;
                min-width: 120px;
            }
            
            .search-input {
                min-width: 200px;
            }
            
            .ticket-table-container {
                background: white;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            
            .ticket-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 14px;
            }
            
            .ticket-table th {
                background: #f8f9fa;
                padding: 12px;
                text-align: left;
                border-bottom: 2px solid #dee2e6;
                font-weight: 600;
                color: #495057;
                cursor: pointer;
                user-select: none;
            }
            
            .ticket-table th:hover {
                background: #e9ecef;
            }
            
            .ticket-table td {
                padding: 12px;
                border-bottom: 1px solid #dee2e6;
                vertical-align: middle;
            }
            
            .ticket-table tr:hover {
                background: #f8f9fa;
            }
            
            .ticket-number {
                font-weight: 600;
                color: #007bff;
                cursor: pointer;
                text-decoration: none;
            }
            
            .ticket-number:hover {
                text-decoration: underline;
            }
            
            .ticket-title {
                font-weight: 500;
                color: #2c3e50;
                max-width: 200px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            
            .status-badge {
                display: inline-block;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .status-new { background: #6c757d; color: white; }
            .status-in-progress { background: #007bff; color: white; }
            .status-assigned { background: #17a2b8; color: white; }
            .status-on-hold { background: #ffc107; color: #212529; }
            .status-resolved { background: #28a745; color: white; }
            .status-closed { background: #343a40; color: white; }
            
            .priority-badge {
                display: inline-block;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .priority-critical { background: #dc3545; color: white; }
            .priority-high { background: #fd7e14; color: white; }
            .priority-medium { background: #ffc107; color: #212529; }
            .priority-low { background: #28a745; color: white; }
            
            .assignee-cell {
                color: #495057;
            }
            
            .date-cell {
                color: #6c757d;
                font-size: 12px;
            }
            
            .actions-cell {
                display: flex;
                gap: 5px;
            }
            
            .action-btn {
                padding: 4px 8px;
                border: none;
                border-radius: 4px;
                font-size: 11px;
                cursor: pointer;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 2px;
                transition: background-color 0.2s ease;
            }
            
            .action-btn.view { background: #e7f3ff; color: #0066cc; }
            .action-btn.edit { background: #fff3cd; color: #856404; }
            .action-btn.delete { background: #f8d7da; color: #721c24; }
            
            .action-btn:hover.view { background: #cce7ff; }
            .action-btn:hover.edit { background: #ffeaa7; }
            .action-btn:hover.delete { background: #f1b0b7; }
            
            .pagination-container {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px;
                background: white;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            
            .pagination-info {
                color: #6c757d;
                font-size: 14px;
            }
            
            .pagination-controls {
                display: flex;
                gap: 5px;
            }
            
            .page-btn {
                padding: 6px 12px;
                border: 1px solid #dee2e6;
                background: white;
                color: #495057;
                text-decoration: none;
                border-radius: 4px;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .page-btn:hover:not(.disabled) {
                background: #e9ecef;
            }
            
            .page-btn.active {
                background: #007bff;
                color: white;
                border-color: #007bff;
            }
            
            .page-btn.disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }
            
            .no-tickets {
                text-align: center;
                padding: 40px;
                color: #6c757d;
                font-style: italic;
            }
            
            @media (max-width: 768px) {
                .filters-row {
                    flex-direction: column;
                    align-items: stretch;
                }
                
                .filter-group {
                    min-width: 100%;
                }
                
                .ticket-table-container {
                    overflow-x: auto;
                }
                
                .ticket-table {
                    min-width: 800px;
                }
                
                .pagination-container {
                    flex-direction: column;
                    gap: 10px;
                    text-align: center;
                }
            }
        </style>
    `;
};

TicketDashboard.prototype.loadAndDisplayTickets = async function(filters = {}) {
    try {
        const tickets = await this.loadTickets(this.currentPage, filters);
        const container = document.querySelector('.ticket-table-container');
        
        if (tickets && tickets.length > 0) {
            container.innerHTML = `
                <table class="ticket-table">
                    <thead>
                        <tr>
                            <th onclick="ticketApp.sortTickets('number')">Number</th>
                            <th onclick="ticketApp.sortTickets('title')">Title</th>
                            <th onclick="ticketApp.sortTickets('status')">Status</th>
                            <th onclick="ticketApp.sortTickets('priority')">Priority</th>
                            <th onclick="ticketApp.sortTickets('assignee')">Assignee</th>
                            <th onclick="ticketApp.sortTickets('createdDate')">Created</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tickets.map(ticket => this.generateTicketRow(ticket)).join('')}
                    </tbody>
                </table>
            `;
            
            // Show pagination
            this.updatePagination(tickets.length);
        } else {
            container.innerHTML = '<div class="no-tickets">No tickets found matching your criteria.</div>';
            document.getElementById('paginationContainer').style.display = 'none';
        }
    } catch (error) {
        document.querySelector('.ticket-table-container').innerHTML = 
            '<div class="error-message">Failed to load tickets. Please try again.</div>';
    }
};

TicketDashboard.prototype.generateTicketRow = function(ticket) {
    const statusClass = ticket.status.toLowerCase().replace(/\s+/g, '-');
    const priorityClass = ticket.priority.toLowerCase();
    
    return `
        <tr>
            <td>
                <a href="#" class="ticket-number" onclick="ticketApp.showTicketDetails('${ticket.id}')">${ticket.number}</a>
            </td>
            <td>
                <div class="ticket-title" title="${ticket.title}">${ticket.title}</div>
            </td>
            <td>
                <span class="status-badge status-${statusClass}">${ticket.status}</span>
            </td>
            <td>
                <span class="priority-badge priority-${priorityClass}">${ticket.priority}</span>
            </td>
            <td class="assignee-cell">${ticket.assignee || 'Unassigned'}</td>
            <td class="date-cell">${this.formatDate(ticket.createdDate)}</td>
            <td class="actions-cell">
                <button class="action-btn view" onclick="ticketApp.showTicketDetails('${ticket.id}')" title="View Details">
                    👁️ View
                </button>
                <button class="action-btn edit" onclick="ticketApp.editTicket('${ticket.id}')" title="Edit Ticket">
                    ✏️ Edit
                </button>
                <button class="action-btn delete" onclick="ticketApp.confirmDeleteTicket('${ticket.id}')" title="Delete Ticket">
                    🗑️ Delete
                </button>
            </td>
        </tr>
    `;
};

TicketDashboard.prototype.setupFilterListeners = function() {
    const filterElements = ['statusFilter', 'priorityFilter', 'categoryFilter'];
    filterElements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', () => this.applyFilters());
        }
    });
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                this.applyFilters();
            }
        });
    }
};

TicketDashboard.prototype.applyFilters = function() {
    const filters = {
        status: document.getElementById('statusFilter')?.value || '',
        priority: document.getElementById('priorityFilter')?.value || '',
        category: document.getElementById('categoryFilter')?.value || '',
        search: document.getElementById('searchInput')?.value || ''
    };
    
    this.filters = filters;
    this.currentPage = 1;
    this.loadAndDisplayTickets(filters);
};

TicketDashboard.prototype.clearFilters = function() {
    document.getElementById('statusFilter').value = '';
    document.getElementById('priorityFilter').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('searchInput').value = '';
    
    this.filters = {};
    this.currentPage = 1;
    this.loadAndDisplayTickets();
};

TicketDashboard.prototype.updatePagination = function(totalItems) {
    const container = document.getElementById('paginationContainer');
    const info = document.getElementById('paginationInfo');
    const controls = document.getElementById('paginationControls');
    
    const totalPages = Math.ceil(totalItems / this.pageSize);
    const startItem = ((this.currentPage - 1) * this.pageSize) + 1;
    const endItem = Math.min(this.currentPage * this.pageSize, totalItems);
    
    info.textContent = `Showing ${startItem}-${endItem} of ${totalItems} tickets`;
    
    if (totalPages > 1) {
        let paginationHtml = '';
        
        // Previous button
        if (this.currentPage > 1) {
            paginationHtml += `<button class="page-btn" onclick="ticketApp.goToPage(${this.currentPage - 1})">‹ Previous</button>`;
        } else {
            paginationHtml += `<button class="page-btn disabled">‹ Previous</button>`;
        }
        
        // Page numbers
        const maxVisiblePages = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        if (startPage > 1) {
            paginationHtml += `<button class="page-btn" onclick="ticketApp.goToPage(1)">1</button>`;
            if (startPage > 2) {
                paginationHtml += `<span class="page-ellipsis">...</span>`;
            }
        }
        
        for (let i = startPage; i <= endPage; i++) {
            const activeClass = i === this.currentPage ? 'active' : '';
            paginationHtml += `<button class="page-btn ${activeClass}" onclick="ticketApp.goToPage(${i})">${i}</button>`;
        }
        
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHtml += `<span class="page-ellipsis">...</span>`;
            }
            paginationHtml += `<button class="page-btn" onclick="ticketApp.goToPage(${totalPages})">${totalPages}</button>`;
        }
        
        // Next button
        if (this.currentPage < totalPages) {
            paginationHtml += `<button class="page-btn" onclick="ticketApp.goToPage(${this.currentPage + 1})">Next ›</button>`;
        } else {
            paginationHtml += `<button class="page-btn disabled">Next ›</button>`;
        }
        
        controls.innerHTML = paginationHtml;
        container.style.display = 'flex';
    } else {
        container.style.display = 'none';
    }
};

TicketDashboard.prototype.goToPage = function(page) {
    this.currentPage = page;
    this.loadAndDisplayTickets(this.filters);
};

// Additional navigation methods
TicketDashboard.prototype.showMyTickets = function() {
    this.showTicketList({ assignee: 'current_user' }); // Replace with actual current user
    this.updateNavigation('nav-my-tickets');
    document.getElementById('pageTitle').textContent = 'My Assigned Tickets';
};

TicketDashboard.prototype.showHighPriorityTickets = function() {
    this.showTicketList({ priority: 'High,Critical' });
    this.updateNavigation('nav-high-priority');
    document.getElementById('pageTitle').textContent = 'High Priority Tickets';
};

TicketDashboard.prototype.showRecentActivity = function() {
    // Implementation for recent activity view
    this.updateNavigation('nav-recent');
    document.getElementById('pageTitle').textContent = 'Recent Activity';
    // Add implementation here
};

TicketDashboard.prototype.sortTickets = function(column) {
    // Implementation for sorting tickets
    console.log('Sorting by:', column);
    // Add sorting logic here
};

TicketDashboard.prototype.confirmDeleteTicket = function(ticketId) {
    if (confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
        this.deleteTicket(ticketId).then(() => {
            this.loadAndDisplayTickets(this.filters);
        });
    }
};