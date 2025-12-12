import "isomorphic-fetch";
import {endpoint, fetch_options} from "./header";

const url = `${endpoint}/simple`;

export function getAllAPI() {
    return fetch(url,fetch_options).then(r=>r.json());
}
export function getAPI(id) {
    return fetch(`${url}/${id}`,fetch_options).then(r=>r.json());
}
export function addAPI(data){
    let body = JSON.stringify(data);
    return fetch(`${url}`,{...fetch_options, method:'POST', body}).then(r=>r.json())
}

export function updateAPI(id,data){
    let body = JSON.stringify(data);
    return fetch(`${url}/${id}`,{...fetch_options, method:'PUT', body}).then(r=>r.json())
}
export function deleteAPI(id){
    return fetch(`${url}/${id}`,{...fetch_options, method:'DELETE'}).then(r=>r.json())
}