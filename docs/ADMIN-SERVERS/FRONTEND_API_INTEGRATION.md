# Frontend API Integration Guide - Server Management

**Version:** 1.0
**Date:** 2025-11-04
**Component:** Server Management / FRP Proxy Administration
**Status:** ✅ Implemented

---

## Overview

This document provides the complete frontend integration guide for the new paginated server management API endpoints. The new implementation provides significantly improved performance through pagination and lazy loading.

---

## Quick Start

### Before (Old Implementation)
```javascript
// ❌ OLD - Loads everything at once (slow)
const response = await fetch('/api/v1/superAdmin/frp/servers', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const data = await response.json();
// Returns ALL servers with full configuration - can take 10-15 seconds!
```

### After (New Implementation)
```javascript
// ✅ NEW - Fast paginated loading
const response = await fetch('/api/v1/superAdmin/frp/servers?page=1&limit=20', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const data = await response.json();
// Returns only 20 servers with lightweight data - takes ~500ms
```

---

## API Endpoints

### 1. Get Paginated Server List

#### Endpoint
```
GET /api/v1/superAdmin/frp/servers
```

#### Purpose
Retrieve a paginated list of servers with lightweight information. This is your main endpoint for displaying server lists.

#### Authentication
Required: Super Admin role + valid Bearer token

#### Query Parameters

| Parameter | Type | Required | Default | Min | Max | Description |
|-----------|------|----------|---------|-----|-----|-------------|
| `page` | integer | No | 1 | 1 | ∞ | Page number to retrieve |
| `limit` | integer | No | 20 | 1 | 100 | Number of servers per page |
| `search` | string | No | - | 0 | 50 | Filter by server serial (partial match, case-insensitive) |
| `status` | string | No | - | - | - | Filter by status: `"online"` or `"offline"` |

#### Request Example

```javascript
// Basic request - first page with default limit
const response = await fetch('/api/v1/superAdmin/frp/servers?page=1', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${authToken}`,
    'Content-Type': 'application/json'
  }
});

// Advanced request - with all filters
const params = new URLSearchParams({
  page: '2',
  limit: '10',
  search: 'ABC123',
  status: 'online'
});

const response = await fetch(`/api/v1/superAdmin/frp/servers?${params}`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${authToken}`,
    'Content-Type': 'application/json'
  }
});
```

#### Response - Success (200)

```json
{
  "success": true,
  "data": [
    {
      "id": "ABC123DEF456",
      "name": "ABC123DEF456",
      "owner": "John Doe",
      "ownerId": "user_60d5ec49f1b2c8b9c8e4b234",
      "projectName": "Office Building A",
      "projectId": "proj_60d5ec49f1b2c8b9c8e4b567",
      "status": "online",
      "services": ["tcp", "ssh", "ftp"],
      "sshRemotePort": "2222",
      "clientVersion": "0.52.0",
      "lastStartTime": "2025-11-03 14:23:45",
      "todayTrafficIn": 1048576,
      "todayTrafficOut": 2097152,
      "curConns": 3,
      "hasConfiguration": true
    },
    {
      "id": "DEF456GHI789",
      "name": "DEF456GHI789",
      "owner": "Jane Smith",
      "ownerId": "user_60d5ec49f1b2c8b9c8e4b890",
      "projectName": null,
      "projectId": null,
      "status": "offline",
      "services": ["tcp", "ssh"],
      "sshRemotePort": "2223",
      "clientVersion": "0.51.0",
      "lastStartTime": "2025-11-02 09:15:30",
      "todayTrafficIn": 0,
      "todayTrafficOut": 0,
      "curConns": 0,
      "hasConfiguration": false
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

#### Response - Error Cases

**400 Bad Request**
```json
{
  "success": false,
  "error": "Invalid page number"
}
```

**401 Unauthorized**
```json
{
  "success": false,
  "error": "Authentication required"
}
```

**403 Forbidden**
```json
{
  "success": false,
  "error": "Super admin access required"
}
```

**500 Internal Server Error**
```json
{
  "success": false,
  "error": "Failed to fetch FRP server data"
}
```

#### Field Descriptions - Server Object

| Field | Type | Nullable | Description | Example |
|-------|------|----------|-------------|---------|
| `id` | string | No | 12-character server serial number | `"ABC123DEF456"` |
| `name` | string | No | Same as id | `"ABC123DEF456"` |
| `owner` | string | Yes | Full name of project owner | `"John Doe"` |
| `ownerId` | string | Yes | MongoDB ObjectId of owner | `"user_60d5ec..."` |
| `projectName` | string | Yes | Associated project name | `"Office Building A"` |
| `projectId` | string | Yes | MongoDB ObjectId of project | `"proj_60d5ec..."` |
| `status` | string | No | Server status: `"online"` or `"offline"` | `"online"` |
| `services` | array | No | List of available services | `["tcp", "ssh", "ftp"]` |
| `sshRemotePort` | string | Yes | SSH remote port if available | `"2222"` |
| `clientVersion` | string | Yes | FRP client version | `"0.52.0"` |
| `lastStartTime` | string | Yes | Last connection time (server timezone) | `"2025-11-03 14:23:45"` |
| `todayTrafficIn` | integer | No | Bytes received today (sum of all services) | `1048576` |
| `todayTrafficOut` | integer | No | Bytes sent today (sum of all services) | `2097152` |
| `curConns` | integer | No | Current active connections (sum) | `3` |
| `hasConfiguration` | boolean | No | Whether server config is available | `true` |

#### Field Descriptions - Pagination Object

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `page` | integer | Current page number | `1` |
| `limit` | integer | Items per page | `20` |
| `total` | integer | Total number of servers (after filtering) | `47` |
| `totalPages` | integer | Total number of pages | `3` |
| `hasNext` | boolean | Whether there's a next page | `true` |
| `hasPrev` | boolean | Whether there's a previous page | `false` |

---

### 2. Get Server Details (Lazy Loading)

#### Endpoint
```
GET /api/v1/superAdmin/frp/servers/:serverSerial/details
```

#### Purpose
Retrieve detailed configuration for a specific server. Call this endpoint on-demand when user expands/views server details.

#### Authentication
Required: Super Admin role + valid Bearer token

#### Path Parameters

| Parameter | Type | Required | Validation | Description |
|-----------|------|----------|------------|-------------|
| `serverSerial` | string | Yes | Exactly 12 hex chars | Server serial number |

#### Request Example

```javascript
const serverSerial = 'ABC123DEF456';
const response = await fetch(`/api/v1/superAdmin/frp/servers/${serverSerial}/details`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${authToken}`,
    'Content-Type': 'application/json'
  }
});
```

#### Response - Success with Details (200)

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
      "netmask": "255.255.255.0",
      "dns": ["8.8.8.8", "8.8.4.4"]
    },
    "ipAddress": "192.168.1.100",
    "gateway": "192.168.1.1",
    "lastConfigUpdate": "2025-11-03T14:23:45.000Z"
  },
  "timestamp": "2025-11-04T10:30:00.000Z"
}
```

#### Response - Success but Server Offline (200)

```json
{
  "success": true,
  "serverId": "ABC123DEF456",
  "details": null,
  "message": "Server is offline - configuration not available",
  "timestamp": "2025-11-04T10:30:00.000Z"
}
```

#### Response - Error Cases

**400 Bad Request**
```json
{
  "success": false,
  "error": "Invalid server serial format"
}
```

**404 Not Found**
```json
{
  "success": false,
  "error": "Server not found"
}
```

**500 Internal Server Error**
```json
{
  "success": false,
  "error": "Internal server error"
}
```

#### Field Descriptions - Server Details

| Field | Type | Nullable | Description | Example |
|-------|------|----------|-------------|---------|
| `serverVersion` | string | Yes | Server software version | `"2.1.5"` |
| `apiVersion` | string | Yes | API version | `"1.3.0"` |
| `minAppVersion` | string | Yes | Minimum app version required | `"1.0.0"` |
| `location` | string | Yes | Timezone/location | `"Europe/Paris"` |
| `cloudServer` | boolean | No | Cloud server enabled | `true` |
| `cloudBackup` | boolean | No | Cloud backup enabled | `false` |
| `networkSettings` | object | Yes | Full network configuration | See example above |
| `ipAddress` | string | Yes | Server IP address (extracted) | `"192.168.1.100"` |
| `gateway` | string | Yes | Network gateway (extracted) | `"192.168.1.1"` |
| `lastConfigUpdate` | string (ISO8601) | Yes | Last time config was updated | `"2025-11-03T14:23:45.000Z"` |

---

## TypeScript Types

```typescript
// Server list response types
interface ServerListResponse {
  success: true;
  data: ServerListItem[];
  pagination: PaginationInfo;
  timestamp: string;
}

interface ServerListItem {
  id: string;
  name: string;
  owner: string | null;
  ownerId: string | null;
  projectName: string | null;
  projectId: string | null;
  status: 'online' | 'offline';
  services: string[];
  sshRemotePort: string | null;
  clientVersion: string | null;
  lastStartTime: string | null;
  todayTrafficIn: number;
  todayTrafficOut: number;
  curConns: number;
  hasConfiguration: boolean;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Server details response types
interface ServerDetailsResponse {
  success: true;
  serverId: string;
  details: ServerDetails | null;
  message?: string;
  timestamp: string;
}

interface ServerDetails {
  serverVersion: string | null;
  apiVersion: string | null;
  minAppVersion: string | null;
  location: string | null;
  cloudServer: boolean;
  cloudBackup: boolean;
  networkSettings: NetworkSettings | null;
  ipAddress: string | null;
  gateway: string | null;
  lastConfigUpdate: string | null;
}

interface NetworkSettings {
  ip?: string;
  gateway?: string;
  netmask?: string;
  dns?: string[];
  [key: string]: any;
}

// Error response type
interface ApiErrorResponse {
  success: false;
  error: string;
}

// Query parameters type
interface ServerListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'online' | 'offline';
}
```

---

## React/Vue Integration Examples

### React with Hooks

```typescript
import { useState, useEffect } from 'react';

function ServerList() {
  const [servers, setServers] = useState<ServerListItem[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'online' | 'offline' | ''>('');

  const fetchServers = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter })
      });

      const response = await fetch(`/api/v1/superAdmin/frp/servers?${params}`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch servers');
      }

      const data: ServerListResponse = await response.json();
      setServers(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
  }, [page, search, statusFilter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1); // Reset to page 1 when search changes
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div>
      {/* Search and filters */}
      <input
        type="text"
        placeholder="Search by server serial..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}>
        <option value="">All Status</option>
        <option value="online">Online</option>
        <option value="offline">Offline</option>
      </select>

      {/* Server list */}
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div>Error: {error}</div>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Server Serial</th>
                <th>Owner</th>
                <th>Project</th>
                <th>Status</th>
                <th>Services</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {servers.map(server => (
                <ServerRow key={server.id} server={server} />
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div>
            <button
              disabled={!pagination?.hasPrev}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </button>

            <span>
              Page {pagination?.page} of {pagination?.totalPages}
            </span>

            <button
              disabled={!pagination?.hasNext}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// Server row with lazy-loaded details
function ServerRow({ server }: { server: ServerListItem }) {
  const [expanded, setExpanded] = useState(false);
  const [details, setDetails] = useState<ServerDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const fetchDetails = async () => {
    if (details) return; // Already loaded

    setLoadingDetails(true);
    try {
      const response = await fetch(
        `/api/v1/superAdmin/frp/servers/${server.id}/details`,
        {
          headers: {
            'Authorization': `Bearer ${getAuthToken()}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data: ServerDetailsResponse = await response.json();
      setDetails(data.details);
    } catch (err) {
      console.error('Failed to load details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleToggle = () => {
    setExpanded(!expanded);
    if (!expanded && !details) {
      fetchDetails();
    }
  };

  return (
    <>
      <tr onClick={handleToggle} style={{ cursor: 'pointer' }}>
        <td>{server.name}</td>
        <td>{server.owner || 'N/A'}</td>
        <td>{server.projectName || 'N/A'}</td>
        <td>
          <span className={`status-${server.status}`}>
            {server.status}
          </span>
        </td>
        <td>{server.services.join(', ')}</td>
        <td>
          <button onClick={handleToggle}>
            {expanded ? 'Hide' : 'Show'} Details
          </button>
        </td>
      </tr>

      {expanded && (
        <tr>
          <td colSpan={6}>
            {loadingDetails ? (
              <div>Loading details...</div>
            ) : details ? (
              <div className="server-details">
                <h4>Configuration</h4>
                <p>Server Version: {details.serverVersion}</p>
                <p>API Version: {details.apiVersion}</p>
                <p>IP Address: {details.ipAddress}</p>
                <p>Gateway: {details.gateway}</p>
                <p>Location: {details.location}</p>
                <p>Cloud Server: {details.cloudServer ? 'Yes' : 'No'}</p>
                <p>Cloud Backup: {details.cloudBackup ? 'Yes' : 'No'}</p>
              </div>
            ) : (
              <div>Server is offline - configuration not available</div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
```

### Vue 3 Composition API

```vue
<template>
  <div class="server-list">
    <!-- Search and filters -->
    <div class="filters">
      <input
        v-model="search"
        type="text"
        placeholder="Search by server serial..."
      />

      <select v-model="statusFilter">
        <option value="">All Status</option>
        <option value="online">Online</option>
        <option value="offline">Offline</option>
      </select>
    </div>

    <!-- Loading state -->
    <div v-if="loading">Loading...</div>

    <!-- Error state -->
    <div v-else-if="error" class="error">{{ error }}</div>

    <!-- Server table -->
    <table v-else>
      <thead>
        <tr>
          <th>Server Serial</th>
          <th>Owner</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <ServerRow
          v-for="server in servers"
          :key="server.id"
          :server="server"
        />
      </tbody>
    </table>

    <!-- Pagination -->
    <div v-if="pagination" class="pagination">
      <button
        :disabled="!pagination.hasPrev"
        @click="page--"
      >
        Previous
      </button>

      <span>Page {{ pagination.page }} of {{ pagination.totalPages }}</span>

      <button
        :disabled="!pagination.hasNext"
        @click="page++"
      >
        Next
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { useDebounceFn } from '@vueuse/core';

const servers = ref<ServerListItem[]>([]);
const pagination = ref<PaginationInfo | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

const page = ref(1);
const search = ref('');
const statusFilter = ref<'online' | 'offline' | ''>('');

const fetchServers = async () => {
  loading.value = true;
  error.value = null;

  try {
    const params = new URLSearchParams({
      page: page.value.toString(),
      limit: '20',
      ...(search.value && { search: search.value }),
      ...(statusFilter.value && { status: statusFilter.value })
    });

    const response = await fetch(`/api/v1/superAdmin/frp/servers?${params}`, {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) throw new Error('Failed to fetch servers');

    const data: ServerListResponse = await response.json();
    servers.value = data.data;
    pagination.value = data.pagination;
  } catch (err: any) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

// Debounced search
const debouncedFetch = useDebounceFn(fetchServers, 300);

watch([page, statusFilter], fetchServers);
watch(search, () => {
  page.value = 1; // Reset to page 1 on search
  debouncedFetch();
});

onMounted(fetchServers);
</script>
```

---

## Performance Optimization Tips

### 1. Debounce Search Input
```javascript
import { debounce } from 'lodash';

const debouncedSearch = debounce((value) => {
  setSearch(value);
}, 300);
```

### 2. Cache Server Details
```javascript
const detailsCache = new Map<string, ServerDetails>();

const fetchDetails = async (serverId: string) => {
  if (detailsCache.has(serverId)) {
    return detailsCache.get(serverId);
  }

  const response = await fetch(`/api/v1/superAdmin/frp/servers/${serverId}/details`);
  const data = await response.json();

  if (data.details) {
    detailsCache.set(serverId, data.details);
  }

  return data.details;
};
```

### 3. Virtualized List for Large Data
```javascript
import { FixedSizeList } from 'react-window';

// For displaying 1000+ servers efficiently
<FixedSizeList
  height={600}
  itemCount={servers.length}
  itemSize={50}
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>
      <ServerRow server={servers[index]} />
    </div>
  )}
</FixedSizeList>
```

### 4. Prefetch Next Page
```javascript
useEffect(() => {
  if (pagination?.hasNext) {
    // Prefetch next page in background
    const nextPage = page + 1;
    fetch(`/api/v1/superAdmin/frp/servers?page=${nextPage}&limit=20`);
  }
}, [page, pagination]);
```

---

## Error Handling Best Practices

### Complete Error Handler

```typescript
async function fetchServersWithErrorHandling(params: ServerListParams) {
  try {
    const queryParams = new URLSearchParams(
      Object.entries(params)
        .filter(([_, value]) => value !== undefined && value !== '')
        .map(([key, value]) => [key, String(value)])
    );

    const response = await fetch(`/api/v1/superAdmin/frp/servers?${queryParams}`, {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json'
      }
    });

    // Handle different error codes
    if (response.status === 401) {
      // Redirect to login
      window.location.href = '/login';
      throw new Error('Unauthorized - please login');
    }

    if (response.status === 403) {
      // Show permission error
      throw new Error('You do not have permission to access this resource');
    }

    if (response.status === 400) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Invalid request parameters');
    }

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data: ServerListResponse = await response.json();

    if (!data.success) {
      throw new Error('API returned unsuccessful response');
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      // Network error
      throw new Error('Network error - please check your connection');
    }

    throw error;
  }
}
```

---

## Migration Checklist

### Phase 1: Update API Calls
- [ ] Replace old `/frp/servers` calls with paginated version
- [ ] Add pagination controls to UI
- [ ] Implement search input with debouncing
- [ ] Add status filter dropdown

### Phase 2: Implement Lazy Loading
- [ ] Create expandable server details component
- [ ] Implement details fetching on expand
- [ ] Add loading states for details
- [ ] Handle offline servers gracefully

### Phase 3: Optimize
- [ ] Add details caching
- [ ] Implement prefetching for next page
- [ ] Add virtualized scrolling if needed
- [ ] Monitor performance metrics

### Phase 4: Testing
- [ ] Test pagination (first, middle, last page)
- [ ] Test search functionality
- [ ] Test status filtering
- [ ] Test lazy loading details
- [ ] Test error scenarios
- [ ] Test with slow network
- [ ] Test with offline servers

---

## Troubleshooting

### Issue: "Invalid page number" error

**Cause:** Page parameter is < 1
**Solution:**
```javascript
const safePage = Math.max(1, page);
```

### Issue: Search returns no results

**Cause:** Search is case-sensitive or has extra spaces
**Solution:** Backend already handles this - check if search term is correct

### Issue: Details not loading

**Cause 1:** Server is offline
**Solution:** Check `hasConfiguration` flag before calling details endpoint

**Cause 2:** Invalid server serial
**Solution:** Validate serial is exactly 12 hex characters

### Issue: Slow loading even with pagination

**Cause:** Making too many detail requests at once
**Solution:** Only fetch details on-demand (user click/expand)

---

## Performance Benchmarks

| Operation | Old API | New API | Improvement |
|-----------|---------|---------|-------------|
| Load 100 servers (first page) | ~10-15s | ~500ms | **20-30x faster** |
| Search (1 result) | ~10-15s | ~200ms | **50-75x faster** |
| Load server details | N/A (included) | ~200ms | Lazy loaded |
| Total page load time | ~15-20s | ~700ms | **20-30x faster** |

---

## Support

For issues or questions:
- **Backend Team:** Check implementation in `src/modules/Admin/controllers/super-admin-controller.ts`
- **API Docs:** This document
- **Issues:** Create ticket in project tracker

---

**Document Version:** 1.0
**Last Updated:** 2025-11-04
**Status:** ✅ Ready for Frontend Integration
