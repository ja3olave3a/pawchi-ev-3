import { createContext, useContext, useEffect, useState } from 'react';

const CarritoContext = createContext(null);
const CLAVE_CARRITO = 'pawchiCarrito';

function carritoInicial() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
  } catch {
    return [];
  }
}

export function CarritoProvider({ children }) {
  
  const [items, setItems] = useState(carritoInicial);

  useEffect(() => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
  }, [items]);

  function agregar(producto) {
    const existe = items.find((item) => item.id === producto.id);

    if (existe) {
      cambiarCantidad(producto.id, existe.cantidad + 1);
    } else {
      const nuevo = { id: producto.id, nombre: producto.nombre, precio: producto.precio, imagen: producto.imagen, cantidad: 1 };
      setItems([...items, nuevo]);
    }
  }

  function cambiarCantidad(id, cantidad) {
    if (cantidad < 1) {
      quitar(id);
      return;
    }
    setItems(items.map((item) => (item.id === id ? { ...item, cantidad: cantidad } : item)));
  }

  function quitar(id) {
    setItems(items.filter((item) => item.id !== id));
  }

  function vaciar() {
    setItems([]);
  }

  let total = 0;
  let cantidadTotal = 0;
  items.forEach((item) => {
    total += item.precio * item.cantidad;
    cantidadTotal += item.cantidad;
  });

  return (
    <CarritoContext.Provider value={{ items, total, cantidadTotal, agregar, cambiarCantidad, quitar, vaciar }}>
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  return useContext(CarritoContext);
}
