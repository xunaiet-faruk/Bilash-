// Browser-side API client. The access token lives in memory only; the refresh
// token is an HttpOnly cookie that scripts can't read.
let token = null;
let pending = null;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export const setToken = (t) => { token = t; };

const lock = (fn) => (navigator.locks ? navigator.locks.request("bl-refresh", fn) : fn());

// refresh asks for a new access token. Tabs take turns, because each refresh
// token can be used only once.
export function refresh() {
  pending ??= lock(async () => {
    const res = await fetch("/api/v1/auth/refresh", { method: "POST" });
    if (res.status === 401) { token = null; return false; }
    if (!res.ok) throw new ApiError("We can't reach the shop right now. Please try again.", res.status);
    token = (await res.json()).data.access_token;
    return true;
  }).finally(() => { pending = null; });
  return pending;
}

async function send(path, { method = "GET", body, signal } = {}) {
  const form = typeof FormData !== "undefined" && body instanceof FormData;
  const headers = {};
  if (body !== undefined && !form) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(`/api/v1${path}`, { method, headers, signal, body: body === undefined ? undefined : form ? body : JSON.stringify(body) });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new ApiError("You seem to be offline. Check your connection and try again.", 0);
  }
}

export async function api(path, options) {
  let res = await send(path, options);
  if (res.status === 401 && token && (await refresh())) res = await send(path, options);
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const fields = json?.error?.fields;
    const first = fields && typeof fields === "object" ? Object.values(fields).find((v) => typeof v === "string") : null;
    throw new ApiError((res.status === 422 || res.status === 400) && first ? first : json?.error?.message || json?.message || "Something went wrong. Please try again.", res.status);
  }
  return json?.data ?? null;
}

export const post = (path, body = {}) => api(path, { method: "POST", body });
export const put = (path, body = {}) => api(path, { method: "PUT", body });
export const del = (path) => api(path, { method: "DELETE" });

export async function uploadImage(file, path = "/uploads") {
  const form = new FormData();
  form.append("file", file);
  return api(path, { method: "POST", body: form });
}

// privateImage loads an image that needs the signed-in user's permission.
export async function privateImage(id) {
  let res = await send(`/kyc/files/${id}`);
  if (res.status === 401 && (await refresh())) res = await send(`/kyc/files/${id}`);
  if (!res.ok) throw new ApiError("This file can't be opened", res.status);
  return URL.createObjectURL(await res.blob());
}
