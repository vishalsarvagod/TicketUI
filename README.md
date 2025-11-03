# ServiceNow Ticket Management Dashboard

A modern, responsive ticket management application for ServiceNow with external API integration. This application provides a comprehensive solution for managing IT service tickets with real-time statistics, advanced filtering, and a user-friendly interface.

## 🎯 Features

### Core Functionality
- **Modern Dashboard**: Real-time statistics and visual charts
- **Ticket Management**: Complete CRUD operations for tickets
- **Advanced Filtering**: Filter by status, priority, category, and assignee
- **Search Capability**: Global search across ticket titles and descriptions
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Automatic refresh every 30 seconds

### User Interface
- **Dashboard Overview**: Statistical cards and distribution charts
- **Ticket List**: Paginated, sortable, and filterable ticket table
- **Ticket Details**: Modal view with inline editing and comments
- **Forms**: Create and edit tickets with comprehensive validation
- **Navigation**: Sidebar navigation with quick access to all features

### API Integration
- **External API Support**: Connects to localhost:5026 or Azure-hosted APIs
- **Fallback Mechanism**: ServiceNow server-side calls if direct API fails
- **Mock Mode**: Built-in mock data for testing and development
- **Error Handling**: Comprehensive error handling and retry logic
- **Health Checks**: API connectivity testing and monitoring

## 📋 Requirements

### ServiceNow Instance
- **Version**: Istanbul or later
- **Modules**: Platform UI, Client Scripts, Business Rules
- **Permissions**: Admin or equivalent for installation

### External API
- **Base URL**: `http://localhost:5026/api` (development)
- **Production URL**: Update to your Azure or cloud hosting URL
- **CORS**: Must be configured to allow ServiceNow domain requests
- **Endpoints**: See API specification below

### Browser Support
- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Android Chrome)

## 🚀 Installation

### Method 1: Import via Update Set (Recommended)

1. **Download the Update Set**:
   - Download `sys_remote_update_set.xml` from this repository
   - Or access via ServiceNow instance URL

2. **Import into ServiceNow**:
   ```
   1. Navigate to System Update Sets > Retrieved Update Sets
   2. Click "Import Update Set from XML"
   3. Select the downloaded XML file
   4. Click "Upload"
   ```

3. **Preview and Commit**:
   ```
   1. Open the imported update set
   2. Click "Preview Update Set"
   3. Review changes and resolve any conflicts
   4. Click "Commit Update Set"
   ```

4. **Access the Application**:
   ```
   1. Navigate to the Application Navigator
   2. Search for "Ticket Management"
   3. Click "Ticket Dashboard" to open the application
   ```

### Method 2: Manual Installation

1. **Create Application Scope**:
   ```javascript
   Scope: x_tktmg_dashboard
   Name: Ticket Management Dashboard
   Version: 1.0.0
   ```

2. **Import Individual Files**:
   - Import each XML file from the `/xml/` directory
   - Follow the order: Application → UI Pages → Scripts → Styles

3. **Configure Navigation**:
   - Ensure application menu is created and accessible

## ⚙️ Configuration

### API Configuration

#### Development Environment
```javascript
// In TicketAPIService script include
baseUrl: 'http://localhost:5026/api'
```

#### Production Environment
```javascript
// Update to your Azure URL
baseUrl: 'https://your-app.azurewebsites.net/api'
```

#### Client-side Configuration
```javascript
// In TicketAPIClient
TicketAPIClient.setBaseUrl('https://your-production-api.com/api');
TicketAPIClient.setMockMode(false); // Disable for production
```

### ServiceNow Properties
The following system properties are automatically created during installation:

| Property | Default Value | Description |
|----------|---------------|-------------|
| `x_tktmg_dashboard.api.base_url` | `http://localhost:5026/api` | Base API URL |
| `x_tktmg_dashboard.api.timeout` | `30000` | Request timeout (ms) |
| `x_tktmg_dashboard.api.retry_attempts` | `3` | Retry attempts |
| `x_tktmg_dashboard.mock_mode.enabled` | `true` | Enable mock data |
| `x_tktmg_dashboard.auto_refresh.interval` | `30` | Refresh interval (sec) |

### CORS Configuration
For direct API calls, configure CORS on your external API:

```javascript
// Example Express.js CORS configuration
app.use(cors({
    origin: [
        'https://your-instance.service-now.com',
        'http://localhost:8080' // For development
    ],
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
```

## 🔗 API Specification

### Base Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/tickets/stats` | Get ticket statistics |
| `GET` | `/tickets` | Get all tickets (with filtering) |
| `GET` | `/tickets/{id}` | Get specific ticket |
| `POST` | `/tickets` | Create new ticket |
| `PUT` | `/tickets/{id}` | Update ticket |
| `DELETE` | `/tickets/{id}` | Delete ticket |
| `POST` | `/tickets/{id}/comments` | Add comment |

### Query Parameters

#### GET /tickets
```javascript
{
    page: 1,              // Page number
    pageSize: 10,         // Items per page
    status: "New",        // Filter by status
    priority: "High",     // Filter by priority
    assignee: "john.doe", // Filter by assignee
    category: "IT",       // Filter by category
    search: "login"       // Search in title/description
}
```

### Request/Response Examples

#### Create Ticket (POST /tickets)
```json
{
    "title": "Login Issues - Cannot access dashboard",
    "description": "Users are experiencing login problems...",
    "category": "Authentication",
    "priority": "High",
    "assignee": "john.smith",
    "reporter": "jane.doe",
    "tags": ["authentication", "login"]
}
```

#### Ticket Response
```json
{
    "id": "guid-string",
    "number": "INC000001",
    "title": "Login Issues - Cannot access dashboard",
    "description": "Detailed description...",
    "status": "In Progress",
    "priority": "High",
    "category": "Authentication",
    "assignee": "John Smith",
    "reporter": "Jane Doe",
    "createdDate": "2025-10-28T10:00:00Z",
    "updatedDate": "2025-11-01T14:30:00Z",
    "resolvedDate": null,
    "comments": [...],
    "tags": ["authentication", "login"]
}
```

#### Statistics Response (GET /tickets/stats)
```json
{
    "totalTickets": 8,
    "openTickets": 5,
    "highPriorityTickets": 3,
    "ticketsByStatus": {
        "New": 2,
        "In Progress": 2,
        "Assigned": 1,
        "On Hold": 1,
        "Resolved": 1,
        "Closed": 1
    },
    "ticketsByPriority": {
        "Low": 1,
        "Medium": 3,
        "High": 3,
        "Critical": 1
    },
    "ticketsByCategory": {
        "Authentication": 1,
        "Email System": 1,
        "Database": 1,
        "Mobile App": 1
    }
}
```

## 🎨 User Interface Guide

### Dashboard Overview
The main dashboard displays:
- **Statistics Cards**: Total tickets, open tickets, high priority, resolved today
- **Distribution Charts**: Visual representation of tickets by status and priority
- **Recent Activity**: Latest ticket updates and changes
- **Quick Actions**: Create ticket and refresh data buttons

### Navigation Menu
- **Dashboard**: Statistics and overview
- **All Tickets**: Complete ticket list with filtering
- **My Assigned Tickets**: Tickets assigned to current user
- **High Priority Tickets**: Critical and high priority tickets only
- **Recent Activity**: Timeline of recent changes
- **Create New Ticket**: Form to create tickets

### Ticket List Features
- **Sorting**: Click column headers to sort
- **Filtering**: Use filter dropdowns and search box
- **Pagination**: Navigate through large ticket sets
- **Color Coding**: Status and priority color indicators
- **Actions**: View, edit, delete buttons for each ticket

### Ticket Details Modal
- **Information Panel**: Status, priority, assignee, dates
- **Quick Updates**: Inline editing for status, priority, assignee
- **Comments**: Add and view ticket comments
- **Action Buttons**: Save, resolve, edit, delete

### Forms
- **Create Ticket**: Comprehensive form with validation
- **Edit Ticket**: Modify existing ticket details
- **Validation**: Real-time validation with error messages
- **Draft Saving**: Save incomplete forms as drafts

## 🛠️ Development

### Project Structure
```
TicketUI/
├── .github/
│   └── copilot-instructions.md
├── xml/                           # ServiceNow XML files
│   ├── sys_app_ticket_management.xml
│   ├── sys_ui_page_ticket_dashboard.xml
│   ├── sys_ui_script_ticket_app.xml
│   ├── sys_script_include_ticket_api_service.xml
│   ├── sys_ui_script_api_client.xml
│   ├── sys_ui_style_enhanced_styles.xml
│   ├── sys_remote_update_set.xml
│   └── sys_ui_action_install.xml
├── src/                           # Source files
│   ├── ui_pages/
│   ├── client_scripts/
│   ├── business_rules/
│   └── script_includes/
├── assets/
│   └── css/
├── docs/
└── README.md
```

### Key Components

#### TicketDashboard Class (Client-side)
Main application controller handling:
- UI state management
- API communication
- Event handling
- Navigation control

#### TicketAPIService (Server-side)
ServiceNow script include for:
- Server-side API calls
- Error handling and retries
- Configuration management
- Mock data provision

#### TicketAPIClient (Client-side)
Client-side API integration:
- Direct API calls with CORS
- Fallback to server-side calls
- Mock mode for testing
- Connection health checks

### Customization

#### Adding New Fields
1. Update API response models
2. Modify UI forms and displays
3. Update validation rules
4. Test thoroughly

#### Styling Changes
1. Edit `sys_ui_style_enhanced_styles.xml`
2. Follow ServiceNow design guidelines
3. Maintain responsive design
4. Test on multiple devices

#### API Endpoint Changes
1. Update `TicketAPIService` script include
2. Modify `TicketAPIClient` configuration
3. Update documentation
4. Test all affected functionality

## 🧪 Testing

### Mock Data Mode
Enable mock mode for testing without external API:
```javascript
TicketAPIClient.setMockMode(true);
```

### API Testing
Test API connectivity:
```javascript
TicketAPIClient.testConnection().then(result => {
    console.log('API Test Result:', result);
});
```

### Browser Console Testing
```javascript
// Test dashboard functionality
ticketApp.loadStats();
ticketApp.showTicketList();
ticketApp.showCreateTicketForm();
```

## 🚨 Troubleshooting

### Common Issues

#### API Connection Failed
**Symptoms**: "Failed to load data" messages
**Solutions**:
1. Check API URL configuration
2. Verify API is running and accessible
3. Check CORS configuration
4. Enable mock mode for testing
5. Review browser console for errors

#### Styling Issues
**Symptoms**: Layout broken or inconsistent
**Solutions**:
1. Clear browser cache
2. Check ServiceNow CSS imports
3. Verify UI style records are imported
4. Test on different browsers

#### Performance Issues
**Symptoms**: Slow loading or unresponsive UI
**Solutions**:
1. Check API response times
2. Reduce page size for large datasets
3. Optimize database queries
4. Enable caching where appropriate

### Debug Mode
Enable verbose logging:
```javascript
// In browser console
localStorage.setItem('ticketDashboard.debug', 'true');
```

### Error Logging
Check ServiceNow logs:
```
Navigation: System Logs > All Logs
Filter: Source contains "TicketAPI"
```

## 🔄 Updates and Maintenance

### Version Updates
1. Export current configuration
2. Test updates in development environment
3. Import new update set
4. Verify functionality
5. Update production

### Regular Maintenance
- Monitor API performance
- Review error logs weekly
- Update documentation as needed
- Test major browser updates
- Backup configuration regularly

## 📊 Analytics and Monitoring

### Built-in Metrics
- API response times
- Error rates and types
- User activity patterns
- Ticket processing metrics

### ServiceNow Integration
- Leverage ServiceNow's built-in analytics
- Create custom dashboards
- Set up automated reporting
- Monitor system performance

## 🤝 Contributing

### Development Guidelines
1. Follow ServiceNow best practices
2. Maintain backward compatibility
3. Include comprehensive testing
4. Update documentation
5. Use semantic versioning

### Code Style
- Use consistent indentation (2 spaces)
- Follow JavaScript ES6+ standards
- Comment complex logic
- Use meaningful variable names
- Include error handling

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

## 📞 Support

### Getting Help
1. Check this documentation first
2. Review ServiceNow community forums
3. Submit issues via GitHub
4. Contact your ServiceNow administrator

### Known Limitations
- CORS restrictions may require server-side fallback
- Large datasets (>1000 tickets) may impact performance
- Mobile experience optimized for modern browsers only
- Offline functionality not currently supported

### Future Enhancements
- Offline support with local storage
- Advanced analytics and reporting
- Email notifications integration
- Mobile app version
- Multi-language support

---

## 🎉 Conclusion

The ServiceNow Ticket Management Dashboard provides a modern, efficient solution for IT service management. With its responsive design, comprehensive API integration, and user-friendly interface, it streamlines ticket management processes and improves team productivity.

For questions, suggestions, or contributions, please refer to the project repository or contact the development team.

**Happy ticket management!** 🎫✨