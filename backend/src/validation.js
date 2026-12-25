const ALLOWED_GENDERS = new Set(['Male', 'Female', 'Other']);

function normalizeId(raw) {
  if (typeof raw !== 'string') return '';
  let decoded = raw.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep raw if already decoded or malformed
  }
  return decoded.replace(/^#+/, '').trim().toUpperCase();
}

function validateApplicationInput(body) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: { body: 'Request body must be a JSON object.' }, data: null };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const phoneRaw = typeof body.phone === 'string' ? body.phone.trim() : '';
  const phone = phoneRaw.replace(/[\s-]/g, '');
  const gender = typeof body.gender === 'string' ? body.gender.trim() : '';
  const city = typeof body.city === 'string' ? body.city.trim() : '';
  const state = typeof body.state === 'string' ? body.state.trim() : '';

  if (!name) errors.name = 'Name is required.';
  if (!phone) {
    errors.phone = 'Phone is required.';
  } else if (!/^\d{10}$/.test(phone)) {
    errors.phone = 'Phone must be a valid 10-digit number.';
  }
  if (!gender) {
    errors.gender = 'Gender is required.';
  } else if (!ALLOWED_GENDERS.has(gender)) {
    errors.gender = 'Gender must be Male, Female, or Other.';
  }
  if (!city) errors.city = 'City is required.';
  if (!state) errors.state = 'State is required.';

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, data: null };
  }

  return {
    valid: true,
    errors: null,
    data: { name, phone, gender, city, state },
  };
}

function validateLoginInput(body) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: { body: 'Request body must be a JSON object.' }, data: null };
  }

  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username) errors.username = 'Username is required.';
  if (!password) errors.password = 'Password is required.';

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, data: null };
  }

  return { valid: true, errors: null, data: { username, password } };
}

module.exports = {
  normalizeId,
  validateApplicationInput,
  validateLoginInput,
};
