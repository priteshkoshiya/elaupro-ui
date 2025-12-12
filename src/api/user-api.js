import "isomorphic-fetch";
import {endpoint, fetch_options} from "./header";

const url = `${endpoint}/users`;

export function getAllUsersAPI() {
    return fetch(url,fetch_options).then(r=>r.json());
}
export function getUserAPI(id) {
    return fetch(`${url}/${id}`,fetch_options).then(r=>r.json());
}
export function createUserAPI(data){
    let body = JSON.stringify(data);
    return fetch(`${url}`,{...fetch_options, method:'POST', body}).then(r=>r.json())
}

export function updateUserAPI(id,data){
    let body = JSON.stringify(data);
    return fetch(`${url}/${id}`,{...fetch_options, method:'PUT', body}).then(r=>r.json())
}
export function deleteUserAPI(id){
    return fetch(`${url}/${id}`,{...fetch_options, method:'DELETE'}).then(r=>r.json())
}