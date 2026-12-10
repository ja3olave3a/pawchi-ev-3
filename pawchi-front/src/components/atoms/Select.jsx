// opciones: [{ valor, texto }]
function Select({ id, value, onChange, opciones, error, textoVacio = 'Selecciona una opción' }) {
  return (
    <select id={id} className={error ? 'form-select is-invalid' : 'form-select'} value={value} onChange={onChange}>
      <option value="">{textoVacio}</option>
      {opciones.map((opcion) => (
        <option key={opcion.valor} value={opcion.valor}>
          {opcion.texto}
        </option>
      ))}
    </select>
  );
}

export default Select;
