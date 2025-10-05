// src/public/js/auth.js
(function () {
  // ---- Helpers ----
  function notify(msg) {
    if (window.M?.toast) M.toast({ html: msg });
    else alert(msg);
  }
  function parseJwt(token) {
    try {
      const base64 = token.split('.')[1];
      const json = atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decodeURIComponent(escape(json)));
    } catch {
      return {};
    }
  }
  async function readBodySafe(res) {
    try { return await res.json(); }
    catch {
      try { return { message: await res.text() }; }
      catch { return { message: `HTTP ${res.status}` }; }
    }
  }

  // ---- Sign In ----
  async function handleSignIn(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.email.value.trim();
    const password = form.password.value.trim();

    if (!email || !password) return notify('Ingresa email y contraseña');

    try {
      const res = await fetch('/api/auth/signIn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await readBodySafe(res);
      if (!res.ok) throw data;

      if (!data.token) {
        notify('El servidor no devolvió token');
        return;
      }

      // guarda token
      sessionStorage.setItem('token', data.token);

      // decide el rol: 1) usa data.user.roles si viene, 2) si no, decodifica el JWT
      let roles = [];
      if (data.user && Array.isArray(data.user.roles)) {
        roles = data.user.roles;
      } else {
        const payload = parseJwt(data.token);
        roles = Array.isArray(payload.roles) ? payload.roles : [];
      }

      if (roles.includes('admin')) window.location.href = '/dashboard/admin';
      else window.location.href = '/dashboard/user';

    } catch (err) {
      console.error('SignIn error:', err);
      notify(err?.message || 'Error en sign in');
    }
  }

  // ---- Sign Up ----
  async function handleSignUp(e) {
    e.preventDefault();
    const form = e.target;

    const payload = {
      name: form.name?.value?.trim(),
      lastName: form.lastName?.value?.trim(),
      phoneNumber: form.phoneNumber?.value?.trim(),
      birthdate: form.birthdate?.value?.trim(),
      email: form.email?.value?.trim(),
      password: form.password?.value?.trim()
    };

    if (!payload.email || !payload.password || !payload.name || !payload.lastName) {
      return notify('Completa los campos requeridos');
    }

    try {
      const res = await fetch('/api/auth/signUp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await readBodySafe(res);
      if (!res.ok) throw data;

      notify('Registrado correctamente. Redirigiendo al login...');
      setTimeout(() => (window.location.href = '/signIn'), 1200);

    } catch (err) {
      console.error('SignUp error:', err);
      notify(err?.message || 'Error en sign up');
    }
  }

  // ---- Attach ----
  window.addEventListener('load', () => {
    const signInForm = document.getElementById('signInForm');
    if (signInForm) signInForm.addEventListener('submit', handleSignIn);

    const signUpForm = document.getElementById('signUpForm');
    if (signUpForm) signUpForm.addEventListener('submit', handleSignUp);
  });
})();
