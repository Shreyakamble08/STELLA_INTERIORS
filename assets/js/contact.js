/* Contact form validation and submission.
   To receive enquiries, set data-endpoint on the form to a form service or your API.
   While it is empty the form runs in demo mode and says nothing was sent. */
(function () {
  const form = document.getElementById('inquiry-form');
  if (!form) return;
  const success = document.getElementById('form-success');
  const failure = document.getElementById('form-failure');
  const submit = form.querySelector('[type="submit"]');

  const rules = {
    name: (v) => (v.length >= 2 ? '' : 'Please enter your name.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email address like name@example.com.'),
    phone: (v) => (/^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, '').length >= 8 && v.replace(/\D/g, '').length <= 15 ? '' : 'Enter a phone number with 8 to 15 digits.'),
    type: (v) => (v ? '' : 'Choose a project type.'),
    budget: (v) => (v ? '' : 'Choose a budget range.'),
    message: (v) => (v.length >= 20 ? '' : 'Tell us a little more (at least 20 characters).')
  };

  function validate(field) {
    const message = rules[field.name](field.value.trim());
    field.setAttribute('aria-invalid', String(Boolean(message)));
    document.getElementById(`${field.id}-error`).textContent = message;
    return !message;
  }

  const fields = Object.keys(rules).map((name) => form.elements.namedItem(name));
  fields.forEach((field) => {
    field.addEventListener('blur', () => { if (field.value) validate(field); });
    field.addEventListener('input', () => { if (field.getAttribute('aria-invalid') === 'true') validate(field); });
  });

  /* Preselect the project type from ?type=commercial */
  const type = new URLSearchParams(location.search).get('type');
  const select = form.elements.namedItem('type');
  if (type && [...select.options].some((o) => o.value === type)) select.value = type;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    failure.hidden = true;
    const invalid = fields.filter((f) => !validate(f));
    if (invalid.length) { invalid[0].focus(); return; }

    const endpoint = form.dataset.endpoint;
    if (endpoint) {
      submit.disabled = true;
      try {
        const response = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(response.status);
      } catch (error) {
        failure.hidden = false;
        return;
      } finally {
        submit.disabled = false;
      }
    }
    success.querySelector('[data-success-text]').textContent = endpoint
      ? 'Your enquiry has been sent. We will be in touch soon.'
      : 'Your details passed validation. This is a preview of the form, so nothing has been sent yet.';
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  document.getElementById('form-reset').addEventListener('click', () => {
    form.reset();
    fields.forEach((f) => f.removeAttribute('aria-invalid'));
    success.hidden = true;
    form.hidden = false;
    fields[0].focus();
  });
})();
