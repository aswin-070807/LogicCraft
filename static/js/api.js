// LogicCraft API Client (JWT Auth + Server-Authoritative Progress & Certificates)
(function (global) {
  const TOKEN_KEY = 'logiccraft_jwt_v1';

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function setToken(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }

  async function apiFetch(path, options = {}) {
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const resp = await fetch(path, Object.assign({}, options, { headers }));
    let data = {};
    try {
      data = await resp.json();
    } catch (e) {}
    if (!resp.ok) {
      const msg = data.detail || data.message || `Request failed (${resp.status})`;
      const err = new Error(msg);
      err.status = resp.status;
      throw err;
    }
    return data;
  }

  global.LogicCraftAPI = {
    getToken,
    setToken,
    getAuthConfig: () => apiFetch('/api/auth/config'),
    signup: (payload) => apiFetch('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
    signin: (payload) => apiFetch('/api/auth/signin', { method: 'POST', body: JSON.stringify(payload) }),
    googleSignin: (id_token) => apiFetch('/api/auth/google', { method: 'POST', body: JSON.stringify({ id_token }) }),
    forgotPassword: (email) => apiFetch('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (token, new_password) => apiFetch('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, new_password }) }),
    getMe: () => apiFetch('/api/auth/me'),
    saveOnboarding: (payload) => apiFetch('/api/progress/onboarding', { method: 'POST', body: JSON.stringify(payload) }),
    updateStep: (payload) => apiFetch('/api/progress/step', { method: 'POST', body: JSON.stringify(payload) }),
    completeUnit: (item_id) => apiFetch('/api/progress/complete-unit', { method: 'POST', body: JSON.stringify({ item_id }) }),
    completeChallenge: (item_id) => apiFetch('/api/progress/complete-challenge', { method: 'POST', body: JSON.stringify({ item_id }) }),
    completeProject: (item_id) => apiFetch('/api/progress/complete-project', { method: 'POST', body: JSON.stringify({ item_id }) }),
    updateProfile: (full_name) => apiFetch('/api/progress/profile', { method: 'PATCH', body: JSON.stringify({ full_name }) }),
    verifyCert: (certId) => apiFetch(`/api/certificates/verify/${encodeURIComponent(certId)}`)
  };
})(window);
