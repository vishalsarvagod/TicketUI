# Installation Guide

## ServiceNow Ticket Management Dashboard - Installation & Configuration

This guide provides step-by-step instructions for installing and configuring the Ticket Management Dashboard in your ServiceNow instance.

## Pre-Installation Checklist

### ServiceNow Requirements
- ✅ ServiceNow instance (Istanbul or later)
- ✅ Admin privileges or equivalent
- ✅ System Update Sets access
- ✅ Application Studio access (optional)

### External API Requirements
- ✅ API running on `localhost:5026` (development) or hosted URL
- ✅ CORS configured for your ServiceNow instance domain
- ✅ All required endpoints implemented (see API documentation)

### Browser Requirements
- ✅ Modern browser (Chrome 70+, Firefox 65+, Safari 12+, Edge 79+)
- ✅ JavaScript enabled
- ✅ Local storage enabled

## Installation Methods

### Method 1: Update Set Import (Recommended)

#### Step 1: Download Files
1. Download `sys_remote_update_set.xml` from the repository
2. Save to your local machine

#### Step 2: Import Update Set
1. Log into your ServiceNow instance as an admin
2. Navigate to **System Update Sets > Retrieved Update Sets**
3. Click **Import Update Set from XML**
4. Select the downloaded XML file
5. Click **Upload**

#### Step 3: Preview Update Set
1. Find the imported update set in the list
2. Click on **Ticket Management Dashboard v1.0**
3. Click **Preview Update Set**
4. Wait for preview to complete
5. Review any conflicts or issues

#### Step 4: Commit Update Set
1. If preview is successful, click **Commit Update Set**
2. Wait for commit to complete
3. Verify no errors occurred

#### Step 5: Verify Installation
1. Navigate to **Application Navigator**
2. Search for "Ticket Management"
3. Click **Ticket Dashboard** to open the application
4. Verify the dashboard loads correctly

### Method 2: Manual File Import

#### Step 1: Create Application
1. Navigate to **System Applications > Studio**
2. Click **Create Application**
3. Fill in details:
   - **Name**: Ticket Management Dashboard
   - **Scope**: x_tktmg_dashboard
   - **Version**: 1.0.0
4. Click **Create**

#### Step 2: Import Individual Files
Import files in this order:

1. **Application Definition**:
   - Import `sys_app_ticket_management.xml`

2. **UI Pages**:
   - Import `sys_ui_page_ticket_dashboard.xml`

3. **Client Scripts**:
   - Import `sys_ui_script_ticket_app.xml`
   - Import `sys_ui_script_api_client.xml`

4. **Server Scripts**:
   - Import `sys_script_include_ticket_api_service.xml`

5. **Styles**:
   - Import `sys_ui_style_enhanced_styles.xml`

6. **Navigation**:
   - Import `sys_app_module_ticket_dashboard.xml`

7. **Installation Script**:
   - Import `sys_ui_action_install.xml`

#### Step 3: Configure Navigation
1. Navigate to **System Definition > Application Menus**
2. Find **Ticket Management Dashboard**
3. Verify menu items are created correctly

## Post-Installation Configuration

### API Configuration

#### Development Setup
```javascript
// No changes needed for localhost:5026
// Mock mode is enabled by default
```

#### Production Setup
1. Navigate to **System Properties > sys_properties**
2. Update the following properties:

| Property | Value | Description |
|----------|-------|-------------|
| `x_tktmg_dashboard.api.base_url` | `https://your-api.azurewebsites.net/api` | Production API URL |
| `x_tktmg_dashboard.mock_mode.enabled` | `false` | Disable mock mode |
| `x_tktmg_dashboard.api.timeout` | `30000` | API timeout (ms) |

#### Client-Side Configuration
1. Navigate to **System Definition > UI Scripts**
2. Open **x_tktmg_dashboard_api_client**
3. Update the configuration:
```javascript
baseUrl: window.location.hostname === 'localhost' || window.location.hostname.includes('dev') 
    ? 'http://localhost:5026/api'
    : 'https://your-production-api.azurewebsites.net/api'
```

### CORS Configuration
Configure your external API to allow requests from your ServiceNow instance:

```javascript
// Express.js example
app.use(cors({
    origin: [
        'https://dev12345.service-now.com',  // Your instance URL
        'https://company.service-now.com'    // Production URL
    ],
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Accept']
}));
```

## Testing Installation

### Basic Functionality Test
1. Open the Ticket Management Dashboard
2. Verify statistics load (or show mock data)
3. Navigate to "All Tickets"
4. Try creating a new ticket
5. Test filtering and search

### API Connectivity Test
1. Open browser console (F12)
2. Run the following command:
```javascript
TicketAPIClient.testConnection().then(result => {
    console.log('API Test:', result);
});
```

### Mock Mode Test
1. Enable mock mode:
```javascript
TicketAPIClient.setMockMode(true);
```
2. Refresh the dashboard
3. Verify mock data displays correctly

## Troubleshooting

### Common Issues

#### Dashboard Won't Load
**Symptoms**: Blank page or JavaScript errors
**Solutions**:
1. Check browser console for errors
2. Verify all files imported correctly
3. Clear browser cache
4. Check ServiceNow client-side script debugging

#### API Connection Failed
**Symptoms**: "Failed to load data" messages
**Solutions**:
1. Verify API is running: `curl http://localhost:5026/api/health`
2. Check CORS configuration
3. Enable mock mode for testing
4. Review ServiceNow logs for errors

#### Styling Issues
**Symptoms**: Poor layout or missing styles
**Solutions**:
1. Verify `sys_ui_style_enhanced_styles.xml` imported
2. Check for CSS conflicts
3. Test on different browsers
4. Clear browser cache

#### Navigation Missing
**Symptoms**: Can't find the application in navigation
**Solutions**:
1. Check application menu creation
2. Verify user has necessary roles
3. Search for "Ticket Management" in navigator
4. Check application scope permissions

### Debug Mode
Enable detailed logging:
```javascript
// In browser console
localStorage.setItem('ticketDashboard.debug', 'true');
window.location.reload();
```

### Log Analysis
Check ServiceNow logs:
1. Navigate to **System Logs > All**
2. Filter by source: `TicketAPI`
3. Review error messages

## Security Considerations

### User Access
1. Create appropriate roles for ticket management
2. Configure access controls for sensitive data
3. Set up proper user authentication

### API Security
1. Use HTTPS for production APIs
2. Implement proper authentication
3. Configure rate limiting
4. Monitor API access logs

### Data Protection
1. Ensure sensitive data encryption
2. Configure proper data retention policies
3. Set up audit logging
4. Review access permissions regularly

## Performance Optimization

### Client-Side
1. Enable browser caching
2. Optimize image assets
3. Minimize JavaScript bundle size
4. Use pagination for large datasets

### Server-Side
1. Implement API response caching
2. Optimize database queries
3. Set up proper indexing
4. Monitor response times

### ServiceNow Instance
1. Regular system maintenance
2. Monitor memory usage
3. Optimize client scripts
4. Use appropriate update sets

## Backup and Maintenance

### Regular Backups
1. Export update sets regularly
2. Backup custom configurations
3. Document any customizations
4. Store in version control

### Updates and Patches
1. Test updates in development first
2. Create backup before applying updates
3. Review change logs
4. Monitor system after updates

### Monitoring
1. Set up health checks
2. Monitor API performance
3. Track user activity
4. Review error logs regularly

## Support and Resources

### Documentation
- [README.md](../README.md) - Complete documentation
- [API_Documentation.md](API_Documentation.md) - API specification
- ServiceNow community forums

### Getting Help
1. Check this installation guide first
2. Review troubleshooting section
3. Check ServiceNow community
4. Contact your system administrator

### Reporting Issues
When reporting issues, include:
- ServiceNow version
- Browser and version
- Error messages
- Steps to reproduce
- Console logs (if applicable)

## Next Steps

After successful installation:
1. Configure user access and permissions
2. Set up proper API authentication
3. Train end users on the system
4. Monitor system performance
5. Plan regular maintenance windows

## Conclusion

The Ticket Management Dashboard should now be successfully installed and configured in your ServiceNow instance. Users can begin managing tickets through the modern, responsive interface.

For ongoing support and updates, refer to the project documentation and ServiceNow community resources.