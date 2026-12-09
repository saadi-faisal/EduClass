// One helper for all backend calls.
// Usage:  const classes = await api('/classes');
//         await api('/classes', { method: 'POST', body: { name: 'Math' } });
export async function api(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token; // send the JWT

  let body;
  if (options.body instanceof FormData) {
    body = options.body; // used for file uploads
  } else if (options.body) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  let response;
  try {
    response = await fetch('/api' + path, { method: options.method || 'GET', headers, body });
  } catch (error) {
    throw new Error('Cannot reach the server. Please try again.');
  }

  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    // response had no JSON body
  }

  // Token expired: clear it and go to login (not for the login form itself)
  if (response.status === 401 && token && !path.startsWith('/auth')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }
  return data;
}
