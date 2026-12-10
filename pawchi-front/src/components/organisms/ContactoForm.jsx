import { useState } from 'react';
import { sinErrores, validarCorreo, validarTexto } from '../../utils/validacion';
import Button from '../atoms/Button';
import Alerta from '../molecules/Alerta';
import FormField from '../molecules/FormField';

function revisar(campo, valor) {
  if (campo === 'nombre') return validarTexto(valor, 'El nombre', 100);
  if (campo === 'correo') return validarCorreo(valor, false);
  return validarTexto(valor, 'El comentario', 500);
}

// Formulario de contacto. El mensaje queda guardado en la página (no hay endpoint en el backend).
function ContactoForm() {
  const [datos, setDatos] = useState({ nombre: '', correo: '', comentario: '' });
  const [errores, setErrores] = useState({ nombre: '', correo: '', comentario: '' });
  const [enviado, setEnviado] = useState('');

  function cambiar(evento) {
    const campo = evento.target.id;
    const valor = evento.target.value;
    setDatos({ ...datos, [campo]: valor });
    setErrores({ ...errores, [campo]: revisar(campo, valor) });
    setEnviado('');
  }

  function enviar(evento) {
    evento.preventDefault();

    const nuevosErrores = {
      nombre: revisar('nombre', datos.nombre),
      correo: revisar('correo', datos.correo),
      comentario: revisar('comentario', datos.comentario),
    };
    setErrores(nuevosErrores);
    if (!sinErrores(nuevosErrores)) return;

    setEnviado('¡Gracias ' + datos.nombre.trim() + '! Recibimos tu mensaje y te responderemos pronto.');
    setDatos({ nombre: '', correo: '', comentario: '' });
  }

  return (
    <form onSubmit={enviar} noValidate>
      <FormField id="nombre" label="Nombre" value={datos.nombre} onChange={cambiar} error={errores.nombre}
        maxLength={100} autoComplete="name" required />
      <FormField id="correo" label="Correo" type="email" value={datos.correo} onChange={cambiar} error={errores.correo}
        maxLength={100} autoComplete="email" placeholder="nombre@gmail.com"
        ayuda="Opcional. Solo @duoc.cl, @profesor.duoc.cl o @gmail.com." />
      <FormField id="comentario" label="Comentario" type="textarea" value={datos.comentario} onChange={cambiar}
        error={errores.comentario} maxLength={500} ayuda={datos.comentario.length + '/500 caracteres'} required />

      <Button type="submit">Enviar mensaje</Button>
      <Alerta tipo="success">{enviado}</Alerta>
    </form>
  );
}

export default ContactoForm;
