// opciones: [{ valor, texto }]
function Select({ id, value, onChange, opciones }) {
  return (
    <select id={id} className="input" value={value} onChange={onChange}>
      <option value="">Selecciona una opción</option>
      {opciones.map((opcion) => (
        <option key={opcion.valor} value={opcion.valor}>
          {opcion.texto}
        </option>
      ))}
    </select>
  );
}

export default Select;
