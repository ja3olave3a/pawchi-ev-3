function Tabla({ titulos, children }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle bg-white">
        <thead className="table-light">
          <tr>
            {titulos.map((titulo) => (
              <th key={titulo}>{titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export default Tabla;
