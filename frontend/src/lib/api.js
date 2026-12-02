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
  // Send the user's login cookie with every request. Write requests also need a CSRF token.
  const options = { method, credentials: "same-origin", headers: { Accept: "application/json" } };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  if (csrfToken) options.headers["X-CSRFToken"] = csrfToken;

  const response = await fetch(`${API_BASE}${path}`, options);
  if (response.status === 403 && !retried && method !== "GET") {
    // If the token expired, get a new one and try the request once more.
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
  // This endpoint tells us who is logged in and gives us the token needed for saving data.
  const payload = await request("GET", "/auth/me");
  csrfToken = payload?.csrfToken || csrfToken;
  return payload;
}

export const getCsrfToken = () => csrfToken;

// multipart/form-data upload (e.g. a resume). The browser sets the boundary header itself.
export async function upload(path, formData, retried = false) {
  const headers = { Accept: "application/json" };
  if (csrfToken) headers["X-CSRFToken"] = csrfToken;
  const response = await fetch(`${API_BASE}${path}`, { method: "POST", credentials: "same-origin", headers, body: formData });
  if (response.status === 403 && !retried) {
    await refreshCsrf();
    return upload(path, formData, true);
  }
  if (!response.ok) throw await readError(response);
  return response.json();
}
