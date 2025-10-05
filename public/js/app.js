// Utilidades comunes: decode JWT, check token expiration, logout
function parseJwt(token) {
try {
const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
return JSON.parse(decodeURIComponent(escape(atob(base64))));
} catch (e) {
return null;
}
}


function getToken() {
return sessionStorage.getItem('token');
}


function isAuthenticated() {
const token = getToken();
if (!token) return false;
const payload = parseJwt(token);
if (!payload) return false;
if (payload.exp && payload.exp * 1000 < Date.now()) {
sessionStorage.removeItem('token');
return false;
}
return true;
}


function requireAuth(redirectTo = '/signIn') {
if (!isAuthenticated()) {
window.location.href = redirectTo;
}
}


function logout() {
sessionStorage.removeItem('token');
window.location.href = '/signIn';
}


// Attach logout button if exists
window.addEventListener('load', () => {
const btn = document.getElementById('logoutBtn');
if (btn) btn.addEventListener('click', (e) => { e.preventDefault(); logout(); });
});