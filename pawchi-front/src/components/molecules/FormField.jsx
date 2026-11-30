import Input from '../atoms/Input';
import Label from '../atoms/Label';
import Select from '../atoms/Select';

function FormField({ id, label, type, value, onChange, opciones }) {
  return (
    <div className="campo">
      <Label htmlFor={id}>{label}</Label>
      {opciones ? (
        <Select id={id} value={value} onChange={onChange} opciones={opciones} />
      ) : (
        <Input id={id} type={type} value={value} onChange={onChange} />
      )}
    </div>
  );
}

export default FormField;
