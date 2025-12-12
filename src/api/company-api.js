import {endpoint, fetch_options} from "./header";

export function updateMyCompanyAPI(data){
    let body = JSON.stringify(data);
    return fetch(`${endpoint}/companies`,{...fetch_options, method:'PUT', body}).then(r=>r.json())
}