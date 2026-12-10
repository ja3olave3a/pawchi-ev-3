import { createContext, useContext, useEffect, useState } from 'react';
import { renovarToken } from '../services/api';
import { login } from '../services/authService';
import { borrarSesion, guardarSesion, leerSesion, tokenVencido } from '../services/sesion';
import { INVITADO } from '../utils/roles';

const SesionContext = createContext(null);

function sesionInicial() {
  const sesion = leerSesion();
  if (sesion && !tokenVencido(sesion.token)) return sesion;

  borrarSesion();
  return null;
}

export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(sesionInicial);

  function cerrarSesion() {
    borrarSesion();
    setSesion(null);
  }

  async function iniciarSesion(email, password) {
    const datos = await login(email, password);
    const nueva = { token: datos.token, usuario: datos.usuario };
    guardarSesion(nueva);
    setSesion(nueva);
    return nueva.usuario;
  }

  useEffect(() => {
    function alCerrar() {
      setSesion(null);
    }
    window.addEventListener('sesion-cerrada', alCerrar);

    const revision = setInterval(() => {
      const actual = leerSesion();
      if (!actual) return;

      if (tokenVencido(actual.token)) {
        borrarSesion();
        setSesion(null);
      } else if (tokenVencido(actual.token, 300)) {
        renovarToken().then((renovado) => {
          if (!renovado) {
            borrarSesion();
            setSesion(null);
          }
        });
      }
    }, 60000);

    return () => {
      window.removeEventListener('sesion-cerrada', alCerrar);
      clearInterval(revision);
    };
  }, []);

  const usuario = sesion ? sesion.usuario : null;
  const rol = usuario ? usuario.rol : INVITADO;

  return (
    <SesionContext.Provider value={{ usuario, rol, iniciarSesion, cerrarSesion }}>
      {children}
    </SesionContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSesion() {
  return useContext(SesionContext);
}