import { createContext, useContext, useEffect, useState } from 'react';
import { useSesion } from './SesionContext';

const CarritoContext = createContext(null);
const CLAVE_CARRITO = 'pawchiCarrito';

function claveCarrito(usuario) {
  if (!usuario) return `${CLAVE_CARRITO}:v2:invitado`;

  const identificador = usuario.id ?? usuario.email?.toLowerCase() ?? usuario.nombre ?? 'sin-id';
  return `${CLAVE_CARRITO}:v2:usuario:${identificador}`;
}

function cargarCarrito(clave) {
  try {
    return JSON.parse(localStorage.getItem(clave)) || [];
  } catch {
    return [];
  }
}

export function CarritoProvider({ children }) {
  const sesion = useSesion();
  const storageKey = claveCarrito(sesion?.usuario);
  return (
    <CarritoPorUsuario key={storageKey} storageKey={storageKey}>
      {children}
    </CarritoPorUsuario>
  );
}

function CarritoPorUsuario({ children, storageKey }) {
  const [items, setItems] = useState(() => cargarCarrito(storageKey));

  useEffect(() => {
    localStorage.removeItem(CLAVE_CARRITO);
  }, []);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items, storageKey]);

  function agregar(producto) {
    const existe = items.find((item) => item.id === producto.id);
    const stock = Number(producto.stock);
    if (Number.isFinite(stock) && stock >= 0 && (existe?.cantidad || 0) >= stock) {
      return false;
    }

    setItems((itemsActuales) => {
      const existenteActual = itemsActuales.find((item) => item.id === producto.id);
      if (Number.isFinite(stock) && stock >= 0 && (existenteActual?.cantidad || 0) >= stock) {
        return itemsActuales;
      }

      if (existenteActual) {
        return itemsActuales.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }

      return [...itemsActuales, {
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
        stock: Number.isFinite(stock) ? stock : undefined,
        cantidad: 1,
      }];
    });
    return true;
  }

  function cambiarCantidad(id, cantidad) {
    if (cantidad < 1) {
      quitar(id);
      return;
    }
    setItems((itemsActuales) => itemsActuales.map((item) => {
      if (item.id !== id) return item;
      if (Number.isFinite(item.stock) && cantidad > item.stock) return item;
      return { ...item, cantidad: cantidad };
    }));
  }

  function quitar(id) {
    setItems((itemsActuales) => itemsActuales.filter((item) => item.id !== id));
  }

  function vaciar() {
    setItems([]);
  }

  const total = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
  const cantidadTotal = items.reduce((suma, item) => suma + item.cantidad, 0);

  return (
    <CarritoContext.Provider value={{ items, total, cantidadTotal, agregar, cambiarCantidad, quitar, vaciar }}>
      {children}
    </CarritoContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCarrito() {
  return useContext(CarritoContext);
}
