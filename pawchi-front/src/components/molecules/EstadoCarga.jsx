function EstadoCarga({ cargando, error }) {
  if (cargando) {
    return (
      <div className="text-center my-3">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2">Cargando...</p>
      </div>
    );
  }
  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
  return null;
}

export default EstadoCarga;
