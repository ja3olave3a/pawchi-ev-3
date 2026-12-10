import { useEffect, useState } from 'react';
import Link from '../../components/atoms/Link';
import Text from '../../components/atoms/Text';
import UsuarioForm from '../../components/organisms/UsuarioForm';
import { registrar } from '../../services/authService';
import { cambiarRol, obtenerRoles } from '../../services/usuarioService';

// Crear usuario desde el panel (solo ADMIN): se registra y luego se le asigna el rol elegido
function NuevoUsuario() {
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    obtenerRoles().then(setRoles).catch(() => setRoles([]));
  }, []);

  async function guardar(datos) {
    const respuesta = await registrar(datos.nombre.trim() + ' ' + datos.apellidos.trim(), datos.correo, datos.clave, {
      run: datos.run,
      fechaNacimiento: datos.fechaNacimiento,
      regionId: Number(datos.region),
      comunaId: Number(datos.comuna),
      direccion: datos.direccion.trim(),
    });
    const nuevo = respuesta.usuario;
    if (nuevo && nuevo.rol !== roles.find((r) => r.id === Number(datos.rol))?.nombre) {
      await cambiarRol(nuevo.id, Number(datos.rol));
    }
  }

  return (
    <section>
      <Text tipo="h1" className="h2">Nuevo usuario</Text>
      <div className="caja-form">
        <UsuarioForm conRol roles={roles} alGuardar={guardar} textoBoton="Crear usuario" textoExito="Usuario creado." />
      </div>
      <Link to="/panel/usuarios" className="d-inline-block mt-3">Volver a usuarios</Link>
    </section>
  );
}

export default NuevoUsuario;
