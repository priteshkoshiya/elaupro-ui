import { endpoint, fetch_options } from "./header";

export function getAccountAPI() {
  return fetch(`${endpoint}/account`, fetch_options).then((r) => r.json());
}
export function saveProfileAPI(data) {
  let body = JSON.stringify(data);
  return fetch(`${endpoint}/account/profile`, {
    ...fetch_options,
    method: "PUT",
    body,
  }).then((r) => r.json());
}

export function saveCompanyAPI(data) {
  let body = JSON.stringify(data);
  return fetch(`${endpoint}/companies`, {
    ...fetch_options,
    method: "PUT",
    body,
  }).then((r) => r.json());
}

export async function deleteProfileAPI(userId) {
    const response = await fetch(`${endpoint}/account/${userId}`, {
      ...fetch_options,
      method: "DELETE",
    });
    return response;
}
