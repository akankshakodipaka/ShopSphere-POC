// Small form validation helpers. A rule is a function (value, allValues) => error text or ''.
export const required = label => v => (String(v ?? '').trim() ? '' : `${label} is required`);
export const maxLen = (label, n) => v => (String(v ?? '').length <= n ? '' : `${label} must be at most ${n} characters`);
export const minLen = (label, n) => v => (String(v ?? '').length >= n ? '' : `${label} must be at least ${n} characters`);
export const emailRule = v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v ?? '').trim()) ? '' : 'Enter a valid email address');
export const phoneRule = v => (!String(v ?? '').trim() || /^[0-9+\-\s]{7,20}$/.test(v) ? '' : 'Enter a valid phone number');
export const positiveNumber = label => v => (Number(v) > 0 ? '' : `${label} must be more than 0`);
export const wholeNumberMin0 = label => v => (Number.isInteger(Number(v)) && Number(v) >= 0 && String(v) !== '' ? '' : `${label} must be a whole number, 0 or more`);
export const matches = (field, label) => (v, all) => (v === all[field] ? '' : `${label} do not match`);

// validate(values, { field: [rule, rule] }) -> { field: 'first error' } (empty object = valid)
export function validate(values, rules) {
  const errors = {};
  Object.entries(rules).forEach(([field, list]) => {
    for (const rule of list) {
      const message = rule(values[field], values);
      if (message) { errors[field] = message; break; }
    }
  });
  return errors;
}
