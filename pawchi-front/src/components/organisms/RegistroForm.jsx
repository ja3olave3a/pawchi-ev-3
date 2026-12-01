import { useState } from 'react';
import { registrar } from '../../services/authService';
import { correoValido } from '../../utils/validacion';
import Button from '../atoms/Button';
import Text from '../atoms/Text';
import FormField from '../molecules/FormField';

function RegistroForm() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();

    if (nombre.trim() === '') {
      setMensaje('Escribe tu nombre.');
      return;
    }

    if (!correoValido(correo)) {
      setMensaje('Escribe un correo válido.');
      return;
    }

    if (clave.length < 6) {
      setMensaje('La clave debe tener al menos 6 caracteres.');
      return;
    }

    setCargando(true);
    try {
      await registrar(nombre, correo, clave);
      setMensaje('Cuenta creada. Ya puedes ingresar.');
      setNombre('');
      setCorreo('');
      setClave('');
    } catch (error) {
      setMensaje(error.message);
    }
    setCargando(false);
  }

  return (
    <form onSubmit={enviar}>
      <FormField id="nombre" label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
      <FormField id="correo" label="Correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
      <FormField id="clave" label="Clave" type="password" value={clave} onChange={(e) => setClave(e.target.value)} required />

      <Button type="submit" disabled={cargando}>Crear cuenta</Button>
      <Text className="mensaje">{mensaje}</Text>
    </form>
  );
}

export default RegistroForm;
