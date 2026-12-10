import { useEffect, useState } from 'react';
import Button from '../../components/atoms/Button';
import Link from '../../components/atoms/Link';
import Select from '../../components/atoms/Select';
import Text from '../../components/atoms/Text';
import EstadoCarga from '../../components/molecules/EstadoCarga';
import Tabla from '../../components/organisms/Tabla';
import { cambiarRol, eliminarUsuario, obtenerRoles, obtenerUsuarios } from '../../services/usuarioService';

function obtenerRolId(usuario, roles) {
  if (usuario.rol && typeof usuario.rol === 'object') return usuario.rol.id;
  return roles.find((rol) => rol.nombre === usuario.rol)?.id || '';
}

// Gestión de usuarios. Solo ADMIN. La API entrega rol como nombre y el selector usa su ID.
function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        setUsuarios(await obtenerUsuarios());
        setRoles(await obtenerRoles());
      } catch (e) {
        setError(e.message);
      }
      setCargando(false);
    }
    cargar();
  }, []);

  async function actualizarRol(usuario, rolId) {
    const rol = roles.find((r) => r.id === Number(rolId));
    if (!rol) return;

    try {
      await cambiarRol(usuario.id, rol.id);
      setUsuarios(usuarios.map((u) => (u.id === usuario.id ? { ...u, rol: rol } : u)));
    } catch (e) {
      setError(e.message);
    }
  }

  async function eliminar(usuario) {
    if (!window.confirm('¿Eliminar a ' + usuario.nombre + '?')) return;

    try {
      await eliminarUsuario(usuario.id);
      setUsuarios(usuarios.filter((u) => u.id !== usuario.id));
    } catch (e) {
      setError(e.message);
    }
  }

  const opcionesRol = roles.map((rol) => ({ valor: rol.id, texto: rol.nombre }));

  return (
    <section>
      <Text tipo="h1" className="h2">Usuarios</Text>
      <Link to="/panel/usuarios/nuevo" className="btn btn-primary mb-3">Nuevo usuario</Link>
      <EstadoCarga cargando={cargando} error={error} />

      <Tabla titulos={['ID', 'Nombre', 'Email', 'Rol', '']}>
        {usuarios.map((usuario) => (
          <tr key={usuario.id}>
            <td>{usuario.id}</td>
            <td>{usuario.nombre}</td>
            <td>{usuario.email}</td>
            <td>
              <Select
                id={'rol-' + usuario.id}
                value={obtenerRolId(usuario, roles)}
                onChange={(e) => actualizarRol(usuario, e.target.value)}
                opciones={opcionesRol}
              />
            </td>
            <td><Button className="btn btn-danger btn-sm" onClick={() => eliminar(usuario)}>Eliminar</Button></td>
          </tr>
        ))}
      </Tabla>
    </section>
  );
}

export default Usuarios;
