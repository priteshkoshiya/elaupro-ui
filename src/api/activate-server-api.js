import "isomorphic-fetch";
import {endpoint, fetch_options} from "./header";

export async function activateServerAPI(project_id,data){
    let body = JSON.stringify(data);
    const r = await fetch(`${endpoint}/${project_id}/hypervisu/activate`, { ...fetch_options, method: 'POST', body });
    return r.status;
}

export async function reachableProtocolAPI(project_id, macAddress) {
    const response = await fetch(`${endpoint}/${project_id}/hypervisu/reachable/${macAddress}`,
        { ...fetch_options,
            method: 'GET'});
    return response;
}