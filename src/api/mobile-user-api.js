import "isomorphic-fetch";
import {endpoint, fetch_options} from "./header";

export function getAllMobileUsersAPI(project_id,building_id) {
    return fetch(`${endpoint}/projects/${project_id}/buildings/${building_id}/mobile-users`,fetch_options).then(r=>r.json());
}

export function addMobileUserAPI(project_id,building_id,data){
    let body = JSON.stringify(data);
    return fetch(`${endpoint}/projects/${project_id}/buildings/${building_id}/mobile-users`,{...fetch_options, method:'POST', body}).then(r=>r.json())
}

export function updateMobileUserAPI(project_id,building_id,mobile_user_id,data){
    let body = JSON.stringify(data);
    return fetch(`${endpoint}/projects/${project_id}/buildings/${building_id}/mobile-users/${mobile_user_id}`,{...fetch_options, method:'PUT', body}).then(r=>r.json())
}
export function deleteMobileUserAPI(project_id,building_id, mobile_user_id){
    return fetch(`${endpoint}/projects/${project_id}/buildings/${building_id}/mobile-users/${mobile_user_id}`,{...fetch_options, method:'DELETE'}).then(r=>r.json())
}