function Input({ id, type = 'text', value, onChange, required = false }) {
  return <input id={id} type={type} className="input" value={value} onChange={onChange} required={required} />;
}

export default Input;
