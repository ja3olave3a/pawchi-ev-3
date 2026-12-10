// Funciones simples para trabajar con la lista de productos

// Saca la lista de colecciones (categorías) sin repetir desde los productos
export function coleccionesDe(productos) {
  const lista = [];
  productos.forEach((producto) => {
    if (producto.coleccion && !lista.find((c) => c.id === producto.coleccion.id)) {
      lista.push(producto.coleccion);
    }
  });
  return lista;
}

// Filtra por texto en el nombre y por colección ('' = todas)
export function filtrarProductos(productos, texto, coleccionId) {
  return productos.filter((producto) => {
    const coincideTexto = producto.nombre.toLowerCase().includes(texto.trim().toLowerCase());
    const coincideColeccion = coleccionId === '' || (producto.coleccion && producto.coleccion.id === Number(coleccionId));
    return coincideTexto && coincideColeccion;
  });
}
