import Input from '../atoms/Input';
import Label from '../atoms/Label';
import Select from '../atoms/Select';

// Etiqueta + campo + mensaje de error + ayuda (sugerencia)
function FormField({ id, label, type, value, onChange, onBlur, opciones, required = false, error, ayuda, maxLength, autoComplete, placeholder }) {
  return (
    <div className="mb-3">
      <Label htmlFor={id}>{label}{required && ' *'}</Label>
      {opciones ? (
        <Select id={id} value={value} onChange={onChange} opciones={opciones} error={error} />
      ) : (
        <Input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          required={required}
          error={error}
          maxLength={maxLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
        />
      )}
      {error && <div className="invalid-feedback d-block">{error}</div>}
      {!error && ayuda && <div className="form-text">{ayuda}</div>}
    </div>
  );
}

export default FormField;
