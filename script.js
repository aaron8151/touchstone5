function setupProductFilter(filter) {
  const categories = Array.from(document.querySelectorAll('[data-category]'));
  const status = document.querySelector('#filter-status');

  function updateProducts() {
    let visibleCount = 0;
    for (const section of categories) {
      section.hidden = filter.value !== 'all' && section.dataset.category !== filter.value;
      if (!section.hidden) visibleCount++;
    }
    const label = visibleCount === 1 ? 'category' : 'categories';
    status.textContent = `${visibleCount} product ${label} shown.`;
  }

  filter.addEventListener('change', updateProducts);
  updateProducts();
}

function setupRequestForm(form) {
  const storageKey = 'bakery-draft';
  const draftFields = ['request', 'pickup'];
  const validatedFields = ['name', 'email', 'request', 'pickup', 'details'];
  const status = form.querySelector('#status');
  const field = id => form.elements.namedItem(id);
  form.noValidate = true;

  function showFieldError(id, message) {
    const input = field(id);
    const feedback = document.getElementById(`${id}-error`);
    feedback.textContent = message || '';
    feedback.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function getErrors() {
    const errors = {};
    if (!field('name').value.trim()) errors.name = 'Enter your name.';
    const email = field('email').value.trim();
    if (!email) errors.email = 'Enter your email address.';
    else if (field('email').validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter an email address like name@example.com.';
    }
    if (!field('request').value) errors.request = 'Choose a request type.';
    if (field('request').value === 'preorder' && !field('pickup').value) {
      errors.pickup = 'Choose a pickup date for your pre-order.';
    }
    if (field('details').value.trim().length < 10) {
      errors.details = 'Enter at least 10 characters about your request.';
    }
    return errors;
  }

  function restoreDraft() {
    try {
      const draft = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!draft || typeof draft !== 'object') return;
      for (const id of draftFields) {
        if (typeof draft[id] === 'string') field(id).value = draft[id];
      }
      status.textContent = 'Draft restored from this device.';
    } catch {
      status.textContent = 'The saved draft could not be restored.';
    }
  }

  function saveDraft() {
    const draft = Object.fromEntries(draftFields.map(id => [id, field(id).value]));
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
      status.textContent = 'Draft saved on this device.';
    } catch {
      status.textContent = 'Unable to save a draft on this device.';
    }
  }

  form.querySelector('#save').addEventListener('click', saveDraft);
  form.querySelector('#clear').addEventListener('click', () => {
    try {
      localStorage.removeItem(storageKey);
      for (const id of draftFields) {
        field(id).value = '';
        showFieldError(id, '');
      }
      status.textContent = 'Draft cleared.';
    } catch {
      status.textContent = 'Unable to clear the saved draft.';
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const errors = getErrors();
    for (const id of validatedFields) showFieldError(id, errors[id]);
    const firstInvalid = validatedFields.find(id => errors[id]);
    if (firstInvalid) {
      status.textContent = 'Please correct the highlighted fields.';
      field(firstInvalid).focus();
    } else {
      status.textContent = 'Request validated. This demo does not send orders.';
    }
  });

  form.addEventListener('input', event => {
    const id = event.target.id;
    if (validatedFields.includes(id) && event.target.hasAttribute('aria-invalid')) {
      showFieldError(id, getErrors()[id]);
    }
    if (id === 'request' && field('pickup').hasAttribute('aria-invalid')) {
      showFieldError('pickup', getErrors().pickup);
    }
  });

  restoreDraft();
}

const filter = document.querySelector('#filter');
if (filter) setupProductFilter(filter);

const requestForm = document.querySelector('#request-form');
if (requestForm) setupRequestForm(requestForm);
