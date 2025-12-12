import "isomorphic-fetch";
import { endpoint, fetch_options } from "./header";

// Project endpoints
export function getAllProjectsAPI() {
  return fetch(
    `${endpoint}/schematic/projects`,
    fetch_options,
  ).then((r) => r.json());
}

export function getProjectAPI(projectId) {
  return fetch(
    `${endpoint}/schematic/${projectId}`,
    fetch_options,
  ).then((r) => r.json());
}

export function getProjectHierarchyAPI(projectId) {
  return fetch(
    `${endpoint}/schematic/projects/${projectId}/hierarchy`,
    fetch_options,
  ).then((r) => r.json());
}

// Building endpoints
export function getAllBuildingsAPI(projectId) {
  return fetch(
    `${endpoint}/schematic/projects/${projectId}/buildings`,
    fetch_options,
  ).then((r) => r.json());
}

export function getBuildingAPI(projectId, buildingId) {
  return fetch(
    `${endpoint}/schematic/projects/${projectId}/buildings/${buildingId}`,
    fetch_options,
  ).then((r) => r.json());
}

// Panel endpoints
export function getAllPanelsAPI(projectId, buildingId) {
  return fetch(
    `${endpoint}/schematic/projects/${projectId}/buildings/${buildingId}/panels`,
    fetch_options,
  ).then((r) => r.json());
}

export function getPanelAPI(projectId, buildingId, panelId) {
  return fetch(
    `${endpoint}/schematic/projects/${projectId}/buildings/${buildingId}/panels/${panelId}`,
    fetch_options,
  ).then((r) => r.json());
}

// Actuator endpoints
export function getAllActuatorsAPI(projectId, buildingId) {
  return fetch(
    `${endpoint}/schematic/projects/${projectId}/buildings/${buildingId}/panels`,
    fetch_options,
  ).then((r) => r.json());
}

export function getActuatorAPI(projectId, buildingId, panelId, actuatorId) {
  return fetch(
    `${endpoint}/schematic/projects/${projectId}/buildings/${buildingId}/panels/${panelId}/actuators/${actuatorId}`,
    fetch_options,
  ).then((r) => r.json());
}

export const getActuatorPngAPI = async (projectId, buildingId, actuatorId) => {
  try {
    return await fetch(
      `/api/v1/schematic/projects/${projectId}/buildings/${buildingId}/actuators/${actuatorId}/png`,
      {
        method: 'GET',
        headers: {
          Accept: 'image/png',
        },
        credentials: 'include'
      }
    );
  } catch (error) {
    console.error('Error in getActuatorPngAPI:', error);
    throw error;
  }
};

export const getExtensionPngAPI = async (projectId, panelId ,buildingId, actuatorId, extensionIndex) => {
  try {
    return await fetch(
      `/api/v1/schematic/projects/${projectId}/buildings/${buildingId}/panels/${panelId}/actuators/${actuatorId}/extensions/${extensionIndex}/png`,
      {
        method: 'GET',
        headers: {
          Accept: 'image/png',
        },
        credentials: 'include'
      }
    );
  } catch (error) {
    console.error('Error in getExtensionPngAPI:', error);
    throw error;
  }
};

// Cache management endpoints
export function clearAllCacheAPI() {
  return fetch(
    `${endpoint}/schematic/cache`,
    { ...fetch_options, method: "DELETE" },
  ).then((r) => r.json());
}

export function clearProjectCacheAPI(projectId) {
  return fetch(
    `${endpoint}/schematic/cache/${projectId}`,
    { ...fetch_options, method: "DELETE" },
  ).then((r) => r.json());
}

export function clearBuildingCacheAPI(projectId, buildingId) {
  return fetch(
    `${endpoint}/schematic/cache/${projectId}/${buildingId}`,
    { ...fetch_options, method: "DELETE" },
  ).then((r) => r.json());
}

export function clearPanelCacheAPI(projectId, buildingId, panelId) {
  return fetch(
    `${endpoint}/schematic/cache/${projectId}/${buildingId}/${panelId}`,
    { ...fetch_options, method: "DELETE" },
  ).then((r) => r.json());
}

export function clearActuatorCacheAPI(projectId, buildingId, panelId, actuatorId) {
  return fetch(
    `${endpoint}/schematic/cache/${projectId}/${buildingId}/${panelId}/${actuatorId}`,
    { ...fetch_options, method: "DELETE" },
  ).then((r) => r.json());
}

export function getCacheStatusAPI() {
  return fetch(
    `${endpoint}/schematic/cache/status`,
    fetch_options,
  ).then((r) => r.json());
}