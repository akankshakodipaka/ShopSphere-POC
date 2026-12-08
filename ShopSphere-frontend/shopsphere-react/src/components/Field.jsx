// A form field: label, input (or select / textarea) and the error text under it.
// <Field label="Name" value={...} onChange={...} error={errors.name} />
// <Field as="select" label="Category" ...><option>...</option></Field>
export default function Field({ label, error, as: Tag = 'input', children, ...props }) {
  return (
    <label className={'field' + (error ? ' has-error' : '')}>
      <span>{label}</span>
      <Tag {...props}>{children}</Tag>
      {error && <small className="error-text">{error}</small>}
    </label>
  );
}
