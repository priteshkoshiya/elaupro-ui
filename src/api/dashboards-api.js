import "isomorphic-fetch";
import { endpoint, fetch_options } from "./header";

/**
 * Get all dashboards for a building
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @returns {Promise} - Promise with dashboards data
 */
export async function getAllDashboardsAPI(projectId, buildingId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards`,
    fetch_options
  );
  return await r.json();
}

/**
 * Get a specific dashboard
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @returns {Promise} - Promise with dashboard data
 */
export async function getDashboardAPI(projectId, buildingId, dashboardId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}`,
    fetch_options
  );
  return await r.json();
}

/**
 * Create a new dashboard
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {Object} dashboardData - Dashboard data to create
 * @returns {Promise} - Promise with created dashboard
 */
export async function createDashboardAPI(projectId, buildingId, dashboardData) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards`,
    {
      ...fetch_options,
      method: "POST",
      body: JSON.stringify(dashboardData)
    }
  );
  return await r.json();
}

/**
 * Update a dashboard
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @param {Object} dashboardData - Updated dashboard data
 * @returns {Promise} - Promise with updated dashboard
 */
export async function updateDashboardAPI(projectId, buildingId, dashboardId, dashboardData) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}`,
    {
      ...fetch_options,
      method: "PUT",
      body: JSON.stringify(dashboardData)
    }
  );
  return await r.json();
}

/**
 * Delete a dashboard
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @returns {Promise} - Promise with deletion result
 */
export async function deleteDashboardAPI(projectId, buildingId, dashboardId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}`,
    {
      ...fetch_options,
      method: "DELETE"
    }
  );
  return await r.json();
}

/**
 * Get all Grafana panels for a dashboard
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @returns {Promise} - Promise with panels data
 */
export async function getGrafanaPanelsAPI(projectId, buildingId, dashboardId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}/panels`,
    fetch_options
  );
  return await r.json();
}

/**
 * Get a specific Grafana panel
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @param {string} panelId - Panel ID
 * @returns {Promise} - Promise with panel data
 */
export async function getGrafanaPanelAPI(projectId, buildingId, dashboardId, panelId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}/panels/${panelId}`,
    fetch_options
  );
  return await r.json();
}

/**
 * Add a new Grafana panel to a dashboard
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @param {Object} panelData - Panel data to create
 * @returns {Promise} - Promise with created panel
 */
export async function addGrafanaPanelAPI(projectId, buildingId, dashboardId, panelData) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}/panels`,
    {
      ...fetch_options,
      method: "POST",
      body: JSON.stringify(panelData)
    }
  );
  return await r.json();
}

/**
 * Update a Grafana panel
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @param {string} panelId - Panel ID
 * @param {Object} panelData - Updated panel data
 * @returns {Promise} - Promise with updated panel
 */
export async function updateGrafanaPanelAPI(projectId, buildingId, dashboardId, panelId, panelData) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}/panels/${panelId}`,
    {
      ...fetch_options,
      method: "PUT",
      body: JSON.stringify(panelData)
    }
  );
  return await r.json();
}

/**
 * Delete a Grafana panel
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @param {string} panelId - Panel ID
 * @returns {Promise} - Promise with deletion result
 */
export async function deleteGrafanaPanelAPI(projectId, buildingId, dashboardId, panelId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}/panels/${panelId}`,
    {
      ...fetch_options,
      method: "DELETE"
    }
  );
  return await r.json();
}

/**
 * Delete a Grafana panel
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @param {string} panelId - Panel ID
 * @returns {Promise} - Promise with deletion result
 */
export async function deleteAllGrafanaPanelAPI(projectId, buildingId, dashboardId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}/panels`,
    {
      ...fetch_options,
      method: "DELETE"
    }
  );
  return await r.json();
}

/**
 * Get time range "from" options for dashboards
 * @returns {Promise} - Promise with time range options
 */
export async function getTimeRangeFromOptionsAPI() {
  const r = await fetch(
    `${endpoint}/configs/dashboard/time-range-from`,
    fetch_options
  );
  return await r.json();
}

/**
 * Get time range "to" options for dashboards
 * @returns {Promise} - Promise with time range options
 */
export async function getTimeRangeToOptionsAPI() {
  const r = await fetch(
    `${endpoint}/configs/dashboard/time-range-to`,
    fetch_options
  );
  return await r.json();
}

/**
 * Get aggregation function options for dashboard panels
 * @returns {Promise} - Promise with aggregation function options
 */
export async function getAggregationFunctionsAPI() {
  const r = await fetch(
    `${endpoint}/configs/dashboard/aggregation-functions`,
    fetch_options
  );
  return await r.json();
}

export async function getDashboardTimeRangeAPI() {
  const r = await fetch(
    `${endpoint}/configs/dashboard/time-range`,
    fetch_options
  );
  return await r.json();
}

export async function getDashboardConfigsAPI() {
  const r = await fetch(
    `${endpoint}/configs/dashboard/all-configs`,
    fetch_options
  );
  return await r.json();
}

export async function updateGrafanaTokenAPI(projectId, buildingId, token) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/grafana-token`,
    {
      ...fetch_options,
      method: "PUT",
      headers: {
        ...fetch_options.headers,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token })
    }
  );

  if (!r.ok) {
    const error = await r.json();
    throw new Error(error.message || 'Failed to update token');
  }

  return await r.json();
}

/**
 * Publish a Dashboard to Grafana
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @returns {Promise} - Promise with deletion result
 */
export async function publishGrafanaDashboardAPI(projectId, buildingId, dashboardId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}/publish`,
    {
      ...fetch_options,
      method: "PUT"
    }
  );
  return await r.json();
}

/**
 * Publish a Dashboard to Grafana
 * @param {string} projectId - Project ID
 * @param {string} buildingId - Building ID
 * @param {string} dashboardId - Dashboard ID
 * @returns {Promise} - Promise with deletion result
 */
export async function getGrafanaJsondAPI(projectId, buildingId, dashboardId) {
  const r = await fetch(
    `${endpoint}/projects/${projectId}/buildings/${buildingId}/dashboards/${dashboardId}/export-json`,
    {
      ...fetch_options,
      method: "GET"
    }
  );
  return r;
}
