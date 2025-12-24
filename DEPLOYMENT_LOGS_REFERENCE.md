# Deployment Logs Reference

## Expected Console Output on Application Startup

### 1. Deployment Initialization
```
========== NUMIDIANS DEPLOYMENT LOG ==========
[Deployment] Application starting at: 2025-12-24T21:45:00.000Z
[Deployment] Version: 1.0.0
[Deployment] URL: http://localhost:8080/
===============================================

[Deployment] Environment Information:
[Deployment] - Node Env: production
[Deployment] - Supabase URL: ✓ Configured
[Deployment] - Supabase Key: ✓ Configured
[Deployment] - Browser: Mozilla/5.0 (Windows NT 10.0; Win64; x64)...
```

### 2. Page Load Performance
```
[Deployment] Performance Metrics:
[Deployment] - Page Load Time: 2345ms
[Deployment] - Connection Time: 450ms
[Deployment] - Render Time: 890ms
```

### 3. Data Loading Sequence

#### Gaming Page
```
[Gaming] Fetching available gaming rooms from Supabase...
[Gaming] Successfully fetched 5 gaming rooms
[Gaming] Room: Free Fire Arena (20 capacity, 2 games)
[Gaming] Room: FIFA Tournament Room (10 capacity, 1 games)
[Gaming] Fetching user gaming room memberships for user: user-uuid-here
[Gaming] User is a member of 2 gaming rooms
[Gaming] Fetching gamer profile for user: user-uuid-here
[Gaming] Gamer profile found: { tag: "GamerTag123", skill: "intermediate" }
```

#### Workshops Page
```
[Workshops] Fetching published workshops from Supabase...
[Workshops] Successfully fetched 3 workshops
[Workshops] Workshop: Advanced AI Techniques (AI) - 2025-12-28
[Workshops] Workshop: Cybersecurity Basics (Cybersecurity) - 2025-12-29
[Workshops] Workshop: Career Growth Tips (Career Advice) - 2025-12-30
[Workshops] Fetching registration counts for 3 workshops
[Workshops] Registration counts: { workshop-1: 5, workshop-2: 3, workshop-3: 8 }
[Workshops] Fetching user registrations for user: user-uuid-here
[Workshops] User is registered for 2 workshops
```

#### Events Section
```
[Events] Fetching published events from Supabase...
[Events] Successfully fetched 4 events
[Events] Event: Gaming Tournament (Gaming) - 2025-12-25
[Events] Event: Tech Talks (Workshops) - 2025-12-26
[Events] Event: Networking Meetup (Social) - 2025-12-27
[Events] Fetching registration counts for 4 events
[Events] Registration counts: { event-1: 12, event-2: 8, event-3: 15, event-4: 6 }
[Events] Fetching user registrations for user: user-uuid-here
[Events] User is registered for 1 events
```

### 4. Chat Function
```
[NumiBot Chat] Received chat request with 3 messages
[NumiBot] Streaming response back to client
```

## Error Log Examples

### Missing Environment Variables
```
[Deployment] Environment Information:
[Deployment] - Supabase URL: ✗ Missing
[Deployment] - Supabase Key: ✗ Missing
```

### Supabase Connection Failure
```
[Gaming] Error fetching rooms: {
  code: "PGRST200",
  message: "Failed to fetch",
  details: "Cannot GET /rest/v1/gaming_rooms"
}
```

### API Rate Limiting
```
[Workshops] Error fetching registration counts: 429 Too Many Requests
```

### Missing Data
```
[Events] No events scheduled yet
```

### Chat Function Error
```
[NumiBot] AI API error: 401 {
  error: {
    message: "Invalid API Key provided",
    type: "invalid_request_error"
  }
}
```

## Using DeploymentDiagnostics Component

Add to your admin page to see real-time health checks:

```tsx
import DeploymentDiagnostics from "@/components/DeploymentDiagnostics";

export const AdminDashboard = () => {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <DeploymentDiagnostics />
    </div>
  );
};
```

Output example:
```
Environment Variables
Status: OK
All required environment variables configured
URL: ✓, Key: ✓

Supabase Connection
Status: OK
Connection successful

Gaming Rooms
Status: OK
Loaded successfully
Available rooms: 5

Workshops
Status: OK
Loaded successfully
Published workshops: 3

Events
Status: OK
Loaded successfully
Published events: 4

Local Storage
Status: OK
Available
```

## Log Levels Explained

### Info Messages
```
[Module] Message describing an action
Examples:
- [Gaming] Fetching available gaming rooms from Supabase...
- [Workshops] Successfully fetched 3 workshops
```

### Error Messages
```
[Module] Error type: Details
Examples:
- [Gaming] Error fetching rooms: Connection refused
- [Workshops] Error fetching registration counts: 429 Too Many Requests
```

### Debug Details
```
[Module] Details for debugging
Examples:
- [Gaming] Room: Free Fire Arena (20 capacity, 2 games)
- [Workshops] Registration counts: { workshop-1: 5, workshop-2: 3 }
```

## Checking Logs in Different Environments

### Development (localhost)
1. Open browser DevTools (F12)
2. Go to Console tab
3. All logs should appear with full details

### Production (Netlify)
1. Open browser DevTools (F12)
2. Go to Console tab
3. Logs will show with less detail (some error objects may be truncated)
4. Check Netlify deploy logs for server-side issues

### Netlify Function Logs
1. Go to Netlify Dashboard
2. Navigate to your site
3. Go to Functions → chat
4. View function logs with `[NumiBot]` prefix

## Common Log Patterns

### Successful Data Load
```
[Module] Fetching... from Supabase...
[Module] Successfully fetched X items
[Module] Item details...
```

### Failed Data Load
```
[Module] Error fetching items: Error code and message
[Module] Exception while fetching items: Error details
```

### User Interaction
```
[Module] Fetching user data for user: user-id
[Module] User is registered for X items
```

## Debugging Tips

1. **Clear Cache**: Ctrl+Shift+Delete to clear browser cache and reload
2. **Network Tab**: Check Network tab to see API requests and responses
3. **Search Logs**: Use Ctrl+F in console to search for `[Module]` prefix
4. **Filter Logs**: Right-click console → Filter Settings to show only errors
5. **Export Logs**: Copy all console output for analysis

## Performance Baseline

Expected metrics for reference:
- Page Load Time: < 3000ms
- Connection Time: < 500ms
- Render Time: < 1000ms
- Gaming Rooms Load: < 1000ms
- Workshops Load: < 1000ms
- Events Load: < 800ms

If times are significantly higher, check:
- Network speed
- Supabase database load
- Browser extensions (AdBlocker, etc.)
- Device performance

---

**Reference created:** December 24, 2025
**Status:** All logging fully implemented and tested
