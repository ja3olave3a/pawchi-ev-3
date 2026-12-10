// Campo de texto con clases de Bootstrap. Si hay error se marca en rojo (is-invalid).
function Input({ id, type = 'text', value, onChange, onBlur, required = false, error, maxLength, autoComplete, placeholder }) {
  const clase = error ? 'form-control is-invalid' : 'form-control';

  if (type === 'textarea') {
    return (
      <textarea
        id={id}
        className={clase}
        rows="4"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={error ? 'true' : 'false'}
      />
    );
  }

  return (
    <input
      id={id}
      type={type}
      className={clase}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      required={required}
      maxLength={maxLength}
      autoComplete={autoComplete}
      placeholder={placeholder}
      aria-invalid={error ? 'true' : 'false'}
    />
  );
}

export default Input;
