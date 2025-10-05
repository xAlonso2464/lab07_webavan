// src/public/js/profile.js
(function () {
  function notify(msg) {
    if (window.M && typeof M.toast === 'function') M.toast({ html: msg });
    else alert(msg);
  }
  function getToken() { return sessionStorage.getItem('token'); }

  function computeAge(isoDate) {
    if (!isoDate) return '-';
    const d = new Date(isoDate);
    if (isNaN(d.getTime())) return '-';
    const diff = Date.now() - d.getTime();
    const ageDt = new Date(diff);
    return Math.abs(ageDt.getUTCFullYear() - 1970);
  }

  async function readResponse(res) {
    const ct = res.headers.get('content-type') || '';
    try {
      if (ct.includes('application/json')) return await res.json();
      const txt = await res.text();
      return { message: txt || `HTTP ${res.status}` };
    } catch {
      return { message: `HTTP ${res.status}` };
    }
  }

  async function loadProfile() {
    const token = getToken();
    if (!token) {
      console.warn('[profile] No hay token en sessionStorage');
      window.location.href = '/signIn';
      return;
    }

    console.log('[profile] token presente (primeros 20 chars):', token.slice(0, 20) + '...');

    // Carga datos
    try {
      const res = await fetch('/api/users/me', {
        headers: { Authorization: 'Bearer ' + token }
      });

      const data = await readResponse(res);

      if (res.status === 401) {
        console.warn('[profile] 401 desde /api/users/me ->', data);
        notify('Sesión expirada o inválida');
        sessionStorage.clear();
        window.location.href = '/signIn';
        return;
      }

      if (!res.ok) {
        console.error('[profile] Error no-401 en /me:', res.status, data);
        notify(data.message || 'Error al cargar el perfil');
        return; // NO cerramos sesión en 404/500
      }

      fillForm(data);
    } catch (e) {
      console.error('[profile] Error de red al cargar /me:', e);
      notify('No se pudo conectar para cargar el perfil');
    }
  }

  function fillForm(u) {
    const $ = (id) => document.getElementById(id);

    $('#name').value        = u.name || '';
    $('#lastName').value    = u.lastName || '';
    $('#email').value       = u.email || '';
    $('#phoneNumber').value = u.phoneNumber || '';
    $('#birthdate').value   = u.birthdate ? new Date(u.birthdate).toISOString().slice(0, 10) : '';
    $('#address').value     = u.address || '';
    $('#url_profile').value = u.url_profile || '';
    const ageEl = document.getElementById('age');
    if (ageEl) ageEl.textContent = computeAge(u.birthdate);

    if (window.M && M.updateTextFields) M.updateTextFields();
  }

  async function onSubmit(e) {
    e.preventDefault();
    const token = getToken();
    if (!token) return (window.location.href = '/signIn');

    const $ = (id) => document.getElementById(id);
    const payload = {
      name:        $('#name').value.trim(),
      lastName:    $('#lastName').value.trim(),
      phoneNumber: $('#phoneNumber').value.trim(),
      birthdate:   $('#birthdate').value, // yyyy-mm-dd
      address:     $('#address').value.trim(),
      url_profile: $('#url_profile').value.trim()
    };

    // Validaciones mínimas
    if (!payload.lastName)    return notify('El apellido es requerido');
    if (!payload.phoneNumber) return notify('El teléfono es requerido');
    if (!payload.birthdate)   return notify('La fecha de nacimiento es requerida');

    try {
      const res = await fetch('/api/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        },
        body: JSON.stringify(payload)
      });

      const data = await readResponse(res);

      if (res.status === 401) {
        console.warn('[profile PUT] 401 ->', data);
        notify('Sesión expirada o inválida');
        sessionStorage.clear();
        window.location.href = '/signIn';
        return;
      }

      if (!res.ok) {
        console.error('[profile PUT] Error no-401:', res.status, data);
        notify(data.message || 'Error al actualizar el perfil');
        return;
      }

      notify('Perfil actualizado');
      const ageEl = document.getElementById('age');
      if (ageEl) ageEl.textContent = computeAge(payload.birthdate);

    } catch (e) {
      console.error('[profile PUT] Error de red:', e);
      notify('No se pudo conectar para actualizar');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('profileForm');
    if (!form) return; // No estamos en /profile
    loadProfile();
    form.addEventListener('submit', onSubmit);
  });
})();
