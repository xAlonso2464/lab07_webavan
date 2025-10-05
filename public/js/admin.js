requireAuth();


async function loadUsers() {
const token = getToken();
const res = await fetch('/api/users', { headers: { Authorization: 'Bearer ' + token } });
if (!res.ok) {
if (res.status === 401) logout();
if (res.status === 403) window.location.href = '/403';
return;
}
const users = await res.json();
const tbody = document.getElementById('usersTableBody');
tbody.innerHTML = '';
users.forEach(u => {
const tr = document.createElement('tr');
tr.innerHTML = `
<td>${u.email}</td>
<td>${u.name || ''} ${u.lastName || ''}</td>
<td>${u.phoneNumber || ''}</td>
<td>${new Date(u.createdAt).toLocaleString()}</td>
<td><button class="btn viewBtn" data-id="${u._id}">Ver</button></td>
`;
tbody.appendChild(tr);
});
document.querySelectorAll('.viewBtn').forEach(b => b.addEventListener('click', e => viewUser(e.target.dataset.id)));
}


async function viewUser(id) {
const token = getToken();
const res = await fetch('/api/users/' + id, { headers: { Authorization: 'Bearer ' + token } });
if (!res.ok) return M.toast({ html: 'No se pudo obtener usuario' });
const u = await res.json();
const modal = document.createElement('div');
modal.classList.add('card');
modal.innerHTML = `
<div class="card-content">
<span class="card-title">${u.email}</span>
<p>Nombre: ${u.name || ''} ${u.lastName || ''}</p>
<p>Teléfono: ${u.phoneNumber || ''}</p>
<p>Fecha registro: ${new Date(u.createdAt).toLocaleString()}</p>
</div>
<div class="card-action"><a href="#" id="closeCard">Cerrar</a></div>
`;
const container = document.getElementById('userModal');
container.innerHTML = '';
container.appendChild(modal);
document.getElementById('closeCard').addEventListener('click', (e) => { e.preventDefault(); container.innerHTML = ''; });
}


loadUsers();