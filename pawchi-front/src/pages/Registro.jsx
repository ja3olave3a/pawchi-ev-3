import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import UsuarioForm from '../components/organisms/UsuarioForm';
import { registrar } from '../services/authService';

function Registro() {
  function guardar(datos) {
    return registrar(datos.nombre.trim() + ' ' + datos.apellidos.trim(), datos.correo, datos.clave, {
      run: datos.run,
      fechaNacimiento: datos.fechaNacimiento,
      regionId: Number(datos.region),
      comunaId: Number(datos.comuna),
      direccion: datos.direccion.trim(),
    });
  }

  return (
    <section className="page">
      <Text tipo="h1">Crear cuenta</Text>
      <div className="caja-form">
        <UsuarioForm alGuardar={guardar} textoExito="Cuenta creada. Ya puedes ingresar." />
        <Text className="mt-3">¿Ya tienes cuenta? <Link to="/login">Ingresa aquí</Link></Text>
      </div>
    </section>
  );
}

export default Registro;
