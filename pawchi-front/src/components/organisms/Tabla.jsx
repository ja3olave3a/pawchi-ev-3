function Tabla({ titulos, children }) {
  return (
    <table className="tabla">
      <thead>
        <tr>
          {titulos.map((titulo) => (
            <th key={titulo}>{titulo}</th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

export default Tabla;
