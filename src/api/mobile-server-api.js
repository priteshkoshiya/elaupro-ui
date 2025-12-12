import "isomorphic-fetch";
import {endpoint, fetch_options} from "./header";

export function updateMobileServerNumberAPI(project_id,building_id,data){
    let body = JSON.stringify(data);
    return fetch(`${endpoint}/projects/${project_id}/buildings/${building_id}/mobile-server`,{...fetch_options, method:'POST', body}).then(r=>r.json())
}

export function getServerServicesAPI(project_id, serverSerialNumber){
    return fetch(`${endpoint}/${project_id}/hypervisu/status/${serverSerialNumber}`, fetch_options)
        .then(r => {
            if (!r.ok) {
                throw new Error(`HTTP ${r.status}: ${r.statusText}`);
            }
            return r.json();
        })
        .catch(err => {
            console.error(`Failed to fetch server services for ${serverSerialNumber}:`, err);
            // Return empty object so the calling code can handle gracefully
            return { status: null, configuration: null, services: null };
        });
}

export function getServerConfigurationAPI(project_id, serverSerialNumber){
    return fetch(`${endpoint}/${project_id}/hypervisu/configuration/${serverSerialNumber}`, fetch_options)
        .then(r => {
            if (!r.ok) {
                throw new Error(`HTTP ${r.status}: ${r.statusText}`);
            }
            return r.json();
        })
        .catch(err => {
            console.error(`Failed to fetch server configuration for ${serverSerialNumber}:`, err);
            return null;
        });
}

export function getHomeAssistantEntitiesAPI(project_id, serverSerialNumber, apiToken){
    // Use backend proxy to avoid CORS issues
    return fetch(`${endpoint}/${project_id}/hypervisu/homeassistant/entities/${serverSerialNumber}?apiToken=${encodeURIComponent(apiToken)}`, fetch_options)
        .then(r => {
            if (!r.ok) {
                throw new Error(`HTTP ${r.status}: ${r.statusText}`);
            }
            return r.json();
        })
        .catch(err => {
            console.error(`Failed to fetch Home Assistant entities for ${serverSerialNumber}:`, err);
            return [];
        });
}