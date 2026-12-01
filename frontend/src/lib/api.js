const API_BASE = "/api";
let csrfToken = "";

const readError = async (response) => {
  let payload = null;
  try { payload = await response.json(); } catch { /* non-JSON response */ }
  const error = payload?.error;
  const message = error?.message || payload?.detail || `Request failed (${response.status})`;
  const result = new Error(message);
  result.status = response.status;
  result.fields = error?.fields || {};
  result.code = error?.code || "";
  return result;
};

export async function request(method, path, body, retried = false) {
  const options = { method, credentials: "same-origin", headers: { Accept: "application/json" } };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  if (csrfToken) options.headers["X-CSRFToken"] = csrfToken;

  const response = await fetch(`${API_BASE}${path}`, options);
  if (response.status === 403 && !retried && method !== "GET") {
    await refreshCsrf();
    return request(method, path, body, true);
  }
  if (!response.ok) throw await readError(response);
  if (response.status === 204) return null;
  const payload = await response.json();
  if (payload?.csrfToken) csrfToken = payload.csrfToken;
  return payload;
}

export async function refreshCsrf() {
  const payload = await request("GET", "/auth/me");
  csrfToken = payload?.csrfToken || csrfToken;
  return payload;
}

export const getCsrfToken = () => csrfToken;
