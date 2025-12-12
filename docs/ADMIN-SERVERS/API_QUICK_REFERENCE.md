# Server Management API - Quick Reference Card

**Version:** 1.0 | **Date:** 2025-11-04

---

## 📋 Endpoints Summary

| Endpoint | Method | Purpose | Typical Response Time |
|----------|--------|---------|----------------------|
| `/api/v1/superAdmin/frp/servers` | GET | Get paginated server list | ~500ms |
| `/api/v1/superAdmin/frp/servers/:id/details` | GET | Get server configuration details | ~200ms |
| `/api/v1/superAdmin/frp/servers/:id/update` | PUT | Trigger server update | ~300ms |

---

## 🚀 Quick Examples

### Get First Page of Servers
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/v1/superAdmin/frp/servers?page=1&limit=20"
```

### Search for Specific Server
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/v1/superAdmin/frp/servers?search=ABC123"
```

### Filter by Status
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/v1/superAdmin/frp/servers?status=online"
```

### Get Server Details
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/v1/superAdmin/frp/servers/ABC123DEF456/details"
```

---

## 📊 Request Parameters

### GET `/api/v1/superAdmin/frp/servers`

| Parameter | Default | Validation | Example |
|-----------|---------|------------|---------|
| `page` | 1 | >= 1 | `?page=2` |
| `limit` | 20 | 1-100 | `?limit=50` |
| `search` | - | 0-50 chars | `?search=ABC` |
| `status` | - | online/offline | `?status=online` |

---

## 📦 Response Structure

### Server List Response
```json
{
  "success": true,
  "data": [
    {
      "id": "ABC123DEF456",
      "name": "ABC123DEF456",
      "owner": "John Doe",
      "ownerId": "user_123",
      "projectName": "Building A",
      "projectId": "proj_456",
      "status": "online",
      "services": ["tcp", "ssh", "ftp"],
      "sshRemotePort": "2222",
      "clientVersion": "0.52.0",
      "lastStartTime": "2025-11-03 14:23:45",
      "todayTrafficIn": 1048576,
      "todayTrafficOut": 2097152,
      "curConns": 3,
      "hasConfiguration": true
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 47,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  },
  "timestamp": "2025-11-04T10:30:00.000Z"
}
```

### Server Details Response
```json
{
  "success": true,
  "serverId": "ABC123DEF456",
  "details": {
    "serverVersion": "2.1.5",
    "apiVersion": "1.3.0",
    "minAppVersion": "1.0.0",
    "location": "Europe/Paris",
    "cloudServer": true,
    "cloudBackup": false,
    "networkSettings": {
      "ip": "192.168.1.100",
      "gateway": "192.168.1.1",
      "netmask": "255.255.255.0"
    },
    "ipAddress": "192.168.1.100",
    "gateway": "192.168.1.1",
    "lastConfigUpdate": "2025-11-03T14:23:45.000Z"
  },
  "timestamp": "2025-11-04T10:30:00.000Z"
}
```

---

## 🎯 Common Use Cases

### Use Case 1: Display Server List with Pagination
```javascript
// 1. Fetch first page
fetch('/api/v1/superAdmin/frp/servers?page=1&limit=20')

// 2. Display servers in table

// 3. User clicks "Next" button
fetch('/api/v1/superAdmin/frp/servers?page=2&limit=20')
```

### Use Case 2: Search for Servers
```javascript
// User types "ABC" in search box
// Wait 300ms (debounce)
fetch('/api/v1/superAdmin/frp/servers?search=ABC&page=1&limit=20')
```

### Use Case 3: Lazy Load Server Details
```javascript
// User clicks to expand server row
// Check if already loaded in cache
if (!detailsCache.has(serverId)) {
  fetch(`/api/v1/superAdmin/frp/servers/${serverId}/details`)
    .then(data => {
      detailsCache.set(serverId, data.details);
      displayDetails(data.details);
    });
} else {
  displayDetails(detailsCache.get(serverId));
}
```

### Use Case 4: Filter Online Servers Only
```javascript
fetch('/api/v1/superAdmin/frp/servers?status=online&page=1&limit=20')
```

---

## ⚠️ Error Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Process data |
| 400 | Bad request | Check parameters |
| 401 | Unauthorized | Redirect to login |
| 403 | Forbidden | Show permission error |
| 404 | Not found | Server doesn't exist |
| 500 | Server error | Show error message, retry |

---

## 🔧 TypeScript Quick Types

```typescript
interface ServerListItem {
  id: string;
  name: string;
  owner: string | null;
  status: 'online' | 'offline';
  services: string[];
  hasConfiguration: boolean;
  // ... more fields
}

interface ServerDetails {
  serverVersion: string | null;
  apiVersion: string | null;
  ipAddress: string | null;
  cloudServer: boolean;
  // ... more fields
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
```

---

## 💡 Best Practices

✅ **DO:**
- Use debouncing for search (300ms recommended)
- Cache server details to avoid redundant requests
- Validate user input before making requests
- Handle offline servers gracefully (check `hasConfiguration`)
- Show loading states during API calls

❌ **DON'T:**
- Call details endpoint for all servers at once
- Make requests without debouncing search
- Forget to handle error cases
- Load all servers without pagination
- Store sensitive data in localStorage without encryption

---

## 🎨 UI/UX Recommendations

### Loading States
```
Initial Load:     Show skeleton loaders
Pagination:       Show mini loader on table
Search:           Show search icon spinner
Details expand:   Show spinner in expanded row
```

### Error Messages
```
Network error:    "Unable to connect. Please check your internet."
Unauthorized:     "Session expired. Please login again."
Server offline:   "Server is currently offline."
Not found:        "Server not found in database."
```

### Empty States
```
No servers:       "No servers found."
No search results: "No servers match your search."
No online servers: "No online servers at the moment."
```

---

## 📈 Performance Targets

| Metric | Target | Acceptable | Poor |
|--------|--------|------------|------|
| Server list load | < 500ms | < 1s | > 2s |
| Search response | < 300ms | < 500ms | > 1s |
| Details load | < 200ms | < 500ms | > 1s |
| Pagination click | < 500ms | < 1s | > 2s |

---

## 🐛 Common Issues & Fixes

### Issue: Empty response
**Fix:** Check if `data.proxies` exists in FRP API response

### Issue: Wrong page count
**Fix:** Ensure `total` reflects filtered results, not all servers

### Issue: Details not loading
**Fix:** Check if `hasConfiguration` is true before calling details endpoint

### Issue: Slow performance
**Fix:** Ensure you're using pagination, not loading all servers

---

## 📞 Need Help?

- 📖 **Full Docs:** `docs/FRONTEND_API_INTEGRATION.md`
- 📖 **Backend Spec:** `docs/BACKEND_API_SPEC.md`
- 💻 **Implementation:** `src/modules/Admin/controllers/super-admin-controller.ts`
- 🐛 **Report Issues:** Project issue tracker

---

**Quick Reference Version:** 1.0 | **Ready to Use** ✅
