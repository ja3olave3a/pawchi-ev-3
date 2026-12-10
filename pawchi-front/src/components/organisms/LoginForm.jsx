import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { paginaInicio } from '../../utils/roles';
import { sinErrores, validarClaveLogin, validarCorreo } from '../../utils/validacion';
import Button from '../atoms/Button';
import Alerta from '../molecules/Alerta';
import FormField from '../molecules/FormField';

function LoginForm() {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState({ correo: '', clave: '' });
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);
  const { iniciarSesion } = useSesion();
  const navigate = useNavigate();

  // Validación en tiempo real: se revisa el campo cada vez que cambia
  function cambiarCorreo(evento) {
    setCorreo(evento.target.value);
    setErrores({ ...errores, correo: validarCorreo(evento.target.value) });
  }

  function cambiarClave(evento) {
    setClave(evento.target.value);
    setErrores({ ...errores, clave: validarClaveLogin(evento.target.value) });
  }

  async function enviar(evento) {
    evento.preventDefault();

    const nuevosErrores = { correo: validarCorreo(correo), clave: validarClaveLogin(clave) };
    setErrores(nuevosErrores);
    if (!sinErrores(nuevosErrores)) return;

    setCargando(true);
    setMensaje('');
    try {
      const usuario = await iniciarSesion(correo.trim(), clave);
      navigate(paginaInicio(usuario.rol));
    } catch (error) {
      setMensaje(error.message);
      setCargando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <FormField
        id="correo"
        label="Correo"
        type="email"
        value={correo}
        onChange={cambiarCorreo}
        error={errores.correo}
        ayuda="Usa tu correo @duoc.cl, @profesor.duoc.cl o @gmail.com."
        maxLength={100}
        autoComplete="email"
        placeholder="nombre@duoc.cl"
        required
      />

      <FormField
        id="clave"
        label="Contraseña"
        type="password"
        value={clave}
        onChange={cambiarClave}
        error={errores.clave}
        autoComplete="current-password"
        required
      />

      <div className="d-grid">
        <Button type="submit" disabled={cargando}>
          {cargando ? 'Ingresando...' : 'Ingresar'}
        </Button>
      </div>
      <Alerta tipo="danger">{mensaje}</Alerta>
    </form>
  );
}

export default LoginForm;
