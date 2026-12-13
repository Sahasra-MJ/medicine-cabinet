// Thin wrapper so every component gets the same error behaviour.
async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running on port 5000?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.details ? ` ${data.details.join('; ')}.` : '';
    const err = new Error((data.error || 'Request failed') + detail);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  list: (status) => request(`/medicines${status ? `?status=${status}` : ''}`),
  create: (body) => request('/medicines', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/medicines/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id) => request(`/medicines/${id}`, { method: 'DELETE' }),
  search: (symptom) => request(`/medicines/search?symptom=${encodeURIComponent(symptom)}`),
  check: (name) => request(`/medicines/check?name=${encodeURIComponent(name)}`),
  useDose: (id, force = false) => request(`/medicines/${id}/dose`, { method: 'POST', body: JSON.stringify({ force }) }),
  doses: () => request('/doses'),
  alerts: () => request('/alerts'),
  members: () => request('/members'),
  updateMember: (id, body) => request(`/members/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  addMember: (body) => request('/members', { method: 'POST', body: JSON.stringify(body) }),
};
