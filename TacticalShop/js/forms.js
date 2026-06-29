/**
 * TACTICAL SHOP — Registration Form
 */
export function initRegistrationForm() {
  const form = document.getElementById('registration-form');
  if (!form) return;

  const captchaDisplay = document.getElementById('captcha-display');
  const captchaInput = document.getElementById('captcha-input');
  let captchaValue = generateCaptcha();
  if (captchaDisplay) captchaDisplay.textContent = captchaValue;

  document.getElementById('captcha-refresh')?.addEventListener('click', () => {
    captchaValue = generateCaptcha();
    if (captchaDisplay) captchaDisplay.textContent = captchaValue;
  });

  // Input masks
  applyMask(document.getElementById('phone'), maskPhone);
  applyMask(document.getElementById('whatsapp'), maskPhone);
  applyMask(document.getElementById('cep'), maskCEP);

  // CEP lookup
  document.getElementById('cep')?.addEventListener('blur', async (e) => {
    const cep = e.target.value.replace(/\D/g, '');
    if (cep.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        document.getElementById('address').value = data.logradouro || '';
        document.getElementById('city').value = data.localidade || '';
        document.getElementById('state').value = data.uf || '';
      }
    } catch { /* silent */ }
  });

  // Real-time validation
  form.querySelectorAll('[data-validate]').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) validateField(input);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    form.querySelectorAll('[data-validate]').forEach(input => {
      if (!validateField(input)) valid = false;
    });

    // Password match
    const pass = document.getElementById('password');
    const confirm = document.getElementById('confirm-password');
    if (pass?.value !== confirm?.value) {
      setFieldError(confirm, 'As senhas não coincidem');
      valid = false;
    }

    // Captcha
    if (captchaInput?.value.toUpperCase() !== captchaValue) {
      setFieldError(captchaInput, 'Captcha incorreto');
      valid = false;
    }

    // Terms
    if (!document.getElementById('terms')?.checked) {
      valid = false;
      alert('Você deve aceitar os Termos de Uso.');
    }
    if (!document.getElementById('lgpd')?.checked) {
      valid = false;
      alert('Você deve aceitar a Política de Privacidade (LGPD).');
    }

    if (valid) {
      form.style.display = 'none';
      document.getElementById('form-success')?.classList.add('show');
      const users = JSON.parse(localStorage.getItem('ts_users') || '[]');
      users.push({
        name: document.getElementById('fullname').value,
        email: document.getElementById('email').value,
        date: new Date().toISOString()
      });
      localStorage.setItem('ts_users', JSON.stringify(users));
    }
  });
}

function generateCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function applyMask(input, maskFn) {
  if (!input) return;
  input.addEventListener('input', () => {
    input.value = maskFn(input.value);
  });
}


function maskPhone(v) {
  v = v.replace(/\D/g, '').slice(0, 11);
  if (v.length > 6) return v.replace(/(\d{2})(\d{5})(\d+)/, '($1) $2-$3');
  if (v.length > 2) return v.replace(/(\d{2})(\d+)/, '($1) $2');
  return v.replace(/(\d+)/, '($1');
}

function maskCEP(v) {
  return v.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d+)/, '$1-$2');
}

function validateField(input) {
  const rules = input.dataset.validate?.split('|') || [];
  const value = input.value.trim();
  let error = '';

  for (const rule of rules) {
    if (rule === 'required' && !value) { error = 'Campo obrigatório'; break; }
    if (rule === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { error = 'E-mail inválido'; break; }
    if (rule === 'min6' && value.length < 6) { error = 'Mínimo 6 caracteres'; break; }
  }

  if (error) {
    setFieldError(input, error);
    return false;
  }
  setFieldSuccess(input);
  return true;
}

function setFieldError(input, msg) {
  input.classList.remove('is-valid');
  input.classList.add('is-invalid');
  const feedback = input.parentElement.querySelector('.form-feedback');
  if (feedback) { feedback.textContent = msg; feedback.className = 'form-feedback error'; }
}

function setFieldSuccess(input) {
  input.classList.remove('is-invalid');
  input.classList.add('is-valid');
  const feedback = input.parentElement.querySelector('.form-feedback');
  if (feedback) { feedback.textContent = ''; feedback.className = 'form-feedback success'; }
}


export function initNewsletter() {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (input?.value) {
        const subs = JSON.parse(localStorage.getItem('ts_newsletter') || '[]');
        subs.push(input.value);
        localStorage.setItem('ts_newsletter', JSON.stringify(subs));
        input.value = '';
        alert('Inscrição realizada com sucesso!');
      }
    });
  });
}
