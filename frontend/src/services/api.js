const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// --- Auth ---
export async function registerUser(name, email, password) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export async function loginUser(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export async function getMe() {
  const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Not authenticated');
  return res.json();
}

// --- Notes ---
export async function fetchNotes({ limit, page, search, category, sort } = {}) {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit);
  if (page) params.set('page', page);
  if (search) params.set('search', search);
  if (category && category !== 'All') params.set('category', category);
  if (sort) params.set('sort', sort);
  const res = await fetch(`${API_BASE}/notes?${params}`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch notes');
  return res.json();
}

export async function uploadNote(formData) {
  const res = await fetch(`${API_BASE}/notes`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to upload note');
  }
  return res.json();
}

export function getDownloadUrl(noteId) {
  return `${API_BASE}/notes/${noteId}/download`;
}

export async function updateNote(id, data) {
  const res = await fetch(`${API_BASE}/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update note');
  return res.json();
}

export async function deleteNote(id) {
  const res = await fetch(`${API_BASE}/notes/${id}`, { method: 'DELETE', headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to delete note');
  return res.json();
}

export async function toggleLike(noteId) {
  const res = await fetch(`${API_BASE}/notes/${noteId}/like`, { method: 'POST', headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to toggle like');
  return res.json();
}

// --- Chats ---
export async function fetchChats({ limit, page } = {}) {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit);
  if (page) params.set('page', page);
  const res = await fetch(`${API_BASE}/chats?${params}`);
  if (!res.ok) throw new Error('Failed to fetch chats');
  return res.json();
}

export async function createChat(data) {
  const res = await fetch(`${API_BASE}/chats`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create chat');
  return res.json();
}

export async function fetchReplies(chatId) {
  const res = await fetch(`${API_BASE}/chats/${chatId}/replies`);
  if (!res.ok) throw new Error('Failed to fetch replies');
  return res.json();
}

export async function updateChat(id, data) {
  const res = await fetch(`${API_BASE}/chats/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update chat');
  return res.json();
}

export async function deleteChat(id) {
  const res = await fetch(`${API_BASE}/chats/${id}`, { method: 'DELETE', headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to delete chat');
  return res.json();
}

// --- Users ---
export async function fetchUserProfile(id) {
  const res = await fetch(`${API_BASE}/users/${id}`);
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}

export async function fetchUserNotes(userId) {
  const res = await fetch(`${API_BASE}/users/${userId}/notes`);
  if (!res.ok) throw new Error('Failed to fetch user notes');
  return res.json();
}

export async function updateProfile(data) {
  const res = await fetch(`${API_BASE}/users/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update profile');
  return res.json();
}

// --- Bookmarks ---
export async function toggleBookmark(noteId) {
  const res = await fetch(`${API_BASE}/bookmarks/${noteId}`, { method: 'POST', headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to toggle bookmark');
  return res.json();
}

export async function fetchBookmarks() {
  const res = await fetch(`${API_BASE}/bookmarks`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch bookmarks');
  return res.json();
}

// --- Admin ---
export async function fetchAllUsers() {
  const res = await fetch(`${API_BASE}/admin/users`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
}

export async function adminDeleteUser(id) {
  const res = await fetch(`${API_BASE}/admin/users/${id}`, { method: 'DELETE', headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to delete user');
  return res.json();
}

export async function adminDeleteNote(id) {
  const res = await fetch(`${API_BASE}/admin/notes/${id}`, { method: 'DELETE', headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to delete note');
  return res.json();
}

export async function adminDeleteChat(id) {
  const res = await fetch(`${API_BASE}/admin/chats/${id}`, { method: 'DELETE', headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to delete chat');
  return res.json();
}
