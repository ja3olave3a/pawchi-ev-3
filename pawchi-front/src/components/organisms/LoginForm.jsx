import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { paginaInicio } from '../../utils/roles';
import { correoValido } from '../../utils/validacion';
import Button from '../atoms/Button';
import Text from '../atoms/Text';
import FormField from '../molecules/FormField';

function LoginForm() {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);
  const { iniciarSesion } = useSesion();
  const navigate = useNavigate();

  async function enviar(evento) {
    evento.preventDefault();

    if (!correoValido(correo)) {
      setMensaje('Escribe un correo válido.');
      return;
    }

    if (clave.length < 6) {
      setMensaje('La clave debe tener al menos 6 caracteres.');
      return;
    }

    setCargando(true);
    setMensaje('');
    try {
      const usuario = await iniciarSesion(correo, clave);
      navigate(paginaInicio(usuario.rol));
    } catch (error) {
      setMensaje(error.message);
    }
    setCargando(false);
  }

  return (
    <form onSubmit={enviar}>
      <FormField
        id="correo"
        label="Correo"
        type="email"
        value={correo}
        onChange={(evento) => setCorreo(evento.target.value)}
        required
      />

      <FormField
        id="clave"
        label="Clave"
        type="password"
        value={clave}
        onChange={(evento) => setClave(evento.target.value)}
        required
      />

      <Button type="submit" disabled={cargando}>
        {cargando ? 'Ingresando...' : 'Ingresar'}
      </Button>
      <Text className="mensaje">{mensaje}</Text>
    </form>
  );
}

export default LoginForm;
