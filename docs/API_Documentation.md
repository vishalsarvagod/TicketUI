# API Documentation

## External API Specification for ServiceNow Ticket Management Dashboard

This document describes the required API endpoints and data structures for the external API that integrates with the ServiceNow Ticket Management Dashboard.

## Base Configuration

### Development
- **Base URL**: `http://localhost:5026/api`
- **Content Type**: `application/json`
- **CORS**: Must allow ServiceNow instance domain

### Production
- **Base URL**: `https://your-app.azurewebsites.net/api`
- **Authentication**: Configure as needed
- **HTTPS**: Required for production

## API Endpoints

### Health Check
```http
GET /health
```

**Response:**
```json
{
    "status": "healthy",
    "timestamp": "2025-11-03T00:00:00Z",
    "version": "1.0.0"
}
```

### Get Statistics
```http
GET /tickets/stats
```

**Response:**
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
        "Mobile App": 1,
        "Reporting": 1,
        "File Management": 1,
        "User Management": 1,
        "Search": 1
    }
}
```

### Get All Tickets
```http
GET /tickets
```

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `pageSize` (integer): Items per page (default: 10)
- `status` (string): Filter by status
- `priority` (string): Filter by priority
- `assignee` (string): Filter by assignee
- `category` (string): Filter by category
- `search` (string): Search in title and description

**Example:**
```http
GET /tickets?page=1&pageSize=10&status=Open&priority=High
```

**Response Headers:**
```
X-Total-Count: 25
X-Page: 1
X-Page-Size: 10
```

**Response Body:**
```json
[
    {
        "id": "guid-001",
        "number": "INC000001",
        "title": "Login Issues - Cannot access dashboard",
        "description": "Users experiencing login problems...",
        "status": "In Progress",
        "priority": "High",
        "category": "Authentication",
        "assignee": "John Smith",
        "reporter": "Jane Doe",
        "createdDate": "2025-10-28T10:00:00Z",
        "updatedDate": "2025-11-01T14:30:00Z",
        "resolvedDate": null,
        "comments": [
            {
                "id": "comment_1",
                "author": "John Smith",
                "content": "Investigating the issue...",
                "createdDate": "2025-10-29T09:15:00Z"
            }
        ],
        "tags": ["authentication", "login", "dashboard"]
    }
]
```

### Get Single Ticket
```http
GET /tickets/{id}
```

**Response:** Same structure as ticket object above

### Create Ticket
```http
POST /tickets
```

**Request Body:**
```json
{
    "title": "New ticket title",
    "description": "Detailed description of the issue",
    "category": "IT Support",
    "priority": "Medium",
    "assignee": "john.smith",
    "reporter": "jane.doe",
    "tags": ["tag1", "tag2"]
}
```

**Response:**
```json
{
    "id": "guid-new",
    "number": "INC000123",
    "title": "New ticket title",
    "description": "Detailed description of the issue",
    "status": "New",
    "priority": "Medium",
    "category": "IT Support",
    "assignee": "john.smith",
    "reporter": "jane.doe",
    "createdDate": "2025-11-03T00:00:00Z",
    "updatedDate": "2025-11-03T00:00:00Z",
    "resolvedDate": null,
    "comments": [],
    "tags": ["tag1", "tag2"]
}
```

### Update Ticket
```http
PUT /tickets/{id}
```

**Request Body:** Same as create, with optional fields

**Response:** Updated ticket object

### Delete Ticket
```http
DELETE /tickets/{id}
```

**Response:**
```json
{
    "success": true,
    "message": "Ticket deleted successfully"
}
```

### Add Comment
```http
POST /tickets/{id}/comments
```

**Request Body:**
```json
{
    "content": "This is a comment",
    "author": "John Smith"
}
```

**Response:**
```json
{
    "id": "comment_new",
    "author": "John Smith",
    "content": "This is a comment",
    "createdDate": "2025-11-03T00:00:00Z"
}
```

## Data Models

### Ticket Status Values
- `New`
- `In Progress`
- `Assigned`
- `On Hold`
- `Resolved`
- `Closed`

### Priority Values
- `Low`
- `Medium`
- `High`
- `Critical`

### Category Values
- `Authentication`
- `Email System`
- `Database`
- `Mobile App`
- `Reporting`
- `File Management`
- `User Management`
- `Network`
- `Hardware`
- `Software`
- `Other`

## Error Responses

### Format
```json
{
    "error": "Error message",
    "code": "ERROR_CODE",
    "timestamp": "2025-11-03T00:00:00Z"
}
```

### Common HTTP Status Codes
- `200 OK`: Success
- `201 Created`: Resource created
- `400 Bad Request`: Invalid request
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

## Implementation Examples

### Node.js/Express Example
```javascript
const express = require('express');
const cors = require('cors');
const app = express();

// CORS configuration
app.use(cors({
    origin: ['https://your-instance.service-now.com'],
    credentials: false
}));

app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Get tickets
app.get('/api/tickets', (req, res) => {
    const { page = 1, pageSize = 10, status, priority } = req.query;
    
    // Your implementation here
    const tickets = getTickets(page, pageSize, { status, priority });
    
    res.set({
        'X-Total-Count': tickets.total,
        'X-Page': page,
        'X-Page-Size': pageSize
    });
    
    res.json(tickets.data);
});

// More endpoints...
```

### .NET Core Example
```csharp
[ApiController]
[Route("api/[controller]")]
public class TicketsController : ControllerBase
{
    [HttpGet("health")]
    public IActionResult Health()
    {
        return Ok(new
        {
            status = "healthy",
            timestamp = DateTime.UtcNow,
            version = "1.0.0"
        });
    }

    [HttpGet]
    public IActionResult GetTickets([FromQuery] int page = 1, 
                                   [FromQuery] int pageSize = 10,
                                   [FromQuery] string status = null,
                                   [FromQuery] string priority = null)
    {
        var tickets = _ticketService.GetTickets(page, pageSize, status, priority);
        
        Response.Headers.Add("X-Total-Count", tickets.Total.ToString());
        Response.Headers.Add("X-Page", page.ToString());
        Response.Headers.Add("X-Page-Size", pageSize.ToString());
        
        return Ok(tickets.Data);
    }
}
```

## Testing

### Sample Data
Use the sample data provided in the ServiceNow application's mock mode to understand the expected data structure and test your API implementation.

### API Testing Tools
- Postman
- Insomnia
- curl
- ServiceNow's built-in REST explorer

### Test Scenarios
1. Health check endpoint accessibility
2. CORS configuration validation
3. All CRUD operations for tickets
4. Pagination and filtering
5. Error handling and status codes
6. Performance with large datasets