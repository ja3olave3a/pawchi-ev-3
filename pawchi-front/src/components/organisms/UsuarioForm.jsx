import { useState } from 'react';
import { comunas, regiones } from '../../data/regiones';
import { sinErrores, validarClave, validarCorreo, validarRun, validarTexto } from '../../utils/validacion';
import Button from '../atoms/Button';
import Alerta from '../molecules/Alerta';
import FormField from '../molecules/FormField';

const vacio = {
  run: '', nombre: '', apellidos: '', correo: '', clave: '',
  fechaNacimiento: '', region: '', comuna: '', direccion: '', rol: '',
};

// Reglas de cada campo (Anexo 1: registro de usuario = crear usuario en el panel)
function revisar(campo, valor, conRol) {
  if (campo === 'run') return validarRun(valor);
  if (campo === 'nombre') return validarTexto(valor, 'El nombre', 50);
  if (campo === 'apellidos') return validarTexto(valor, 'Los apellidos', 100);
  if (campo === 'correo') return validarCorreo(valor);
  if (campo === 'clave') return validarClave(valor);
  if (campo === 'region') return valor === '' ? 'Selecciona una región.' : '';
  if (campo === 'comuna') return valor === '' ? 'Selecciona una comuna.' : '';
  if (campo === 'direccion') return validarTexto(valor, 'La dirección', 300);
  if (campo === 'rol' && conRol) return valor === '' ? 'Selecciona el tipo de usuario.' : '';
  return '';
}

// Se usa en Registro (cliente) y en Panel > Nuevo usuario (con selector de rol)
function UsuarioForm({ conRol = false, roles = [], textoBoton = 'Crear cuenta', textoExito, alGuardar }) {
  const [datos, setDatos] = useState(vacio);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);

  function cambiar(evento) {
    const campo = evento.target.id;
    const valor = evento.target.value;
    const nuevos = { ...datos, [campo]: valor };
    // Al cambiar la región se limpia la comuna, porque cambia la lista
    if (campo === 'region') nuevos.comuna = '';
    setDatos(nuevos);
    setErrores({ ...errores, [campo]: revisar(campo, valor, conRol) });
  }

  async function enviar(evento) {
    evento.preventDefault();

    const nuevosErrores = {};
    Object.keys(vacio).forEach((campo) => {
      nuevosErrores[campo] = revisar(campo, datos[campo], conRol);
    });
    setErrores(nuevosErrores);
    if (!sinErrores(nuevosErrores)) {
      setExito(false);
      setMensaje('Revisa los campos marcados en rojo.');
      return;
    }

    setCargando(true);
    setMensaje('');
    try {
      await alGuardar({ ...datos, run: datos.run.trim().toUpperCase(), correo: datos.correo.trim() });
      setExito(true);
      setMensaje(textoExito);
      setDatos(vacio);
    } catch (error) {
      setExito(false);
      setMensaje(error.message);
    }
    setCargando(false);
  }

  const opcionesRegion = regiones.map((region) => ({ valor: region.id, texto: region.nombre }));
  const opcionesComuna = comunas
    .filter((comuna) => comuna.id_region === Number(datos.region))
    .map((comuna) => ({ valor: comuna.id, texto: comuna.nombre }));
  const opcionesRol = roles.map((rol) => ({ valor: rol.id, texto: rol.nombre }));

  return (
    <form onSubmit={enviar} noValidate>
      <div className="row">
        <div className="col-md-6">
          <FormField id="run" label="RUN" value={datos.run} onChange={cambiar} error={errores.run}
            maxLength={9} placeholder="123456785" ayuda="Sin puntos ni guion." required />
        </div>
        <div className="col-md-6">
          <FormField id="fechaNacimiento" label="Fecha de nacimiento" type="date" value={datos.fechaNacimiento}
            onChange={cambiar} autoComplete="bday" ayuda="Opcional." />
        </div>
        <div className="col-md-6">
          <FormField id="nombre" label="Nombre" value={datos.nombre} onChange={cambiar} error={errores.nombre}
            maxLength={50} autoComplete="given-name" required />
        </div>
        <div className="col-md-6">
          <FormField id="apellidos" label="Apellidos" value={datos.apellidos} onChange={cambiar} error={errores.apellidos}
            maxLength={100} autoComplete="family-name" required />
        </div>
        <div className="col-md-6">
          <FormField id="correo" label="Correo" type="email" value={datos.correo} onChange={cambiar} error={errores.correo}
            maxLength={100} autoComplete="email" placeholder="nombre@duoc.cl"
            ayuda="Solo @duoc.cl, @profesor.duoc.cl o @gmail.com." required />
        </div>
        <div className="col-md-6">
          <FormField id="clave" label="Contraseña" type="password" value={datos.clave} onChange={cambiar} error={errores.clave}
            maxLength={10} autoComplete="new-password" ayuda="Entre 4 y 10 caracteres." required />
        </div>
        <div className="col-md-6">
          <FormField id="region" label="Región" value={datos.region} onChange={cambiar} error={errores.region}
            opciones={opcionesRegion} required />
        </div>
        <div className="col-md-6">
          <FormField id="comuna" label="Comuna" value={datos.comuna} onChange={cambiar} error={errores.comuna}
            opciones={opcionesComuna} required />
        </div>
        <div className="col-12">
          <FormField id="direccion" label="Dirección" value={datos.direccion} onChange={cambiar} error={errores.direccion}
            maxLength={300} autoComplete="street-address" placeholder="Av. Siempre Viva 123" required />
        </div>
        {conRol && (
          <div className="col-md-6">
            <FormField id="rol" label="Tipo de usuario" value={datos.rol} onChange={cambiar} error={errores.rol}
              opciones={opcionesRol} required />
          </div>
        )}
      </div>

      <Button type="submit" disabled={cargando}>{cargando ? 'Guardando...' : textoBoton}</Button>
      <Alerta tipo={exito ? 'success' : 'danger'}>{mensaje}</Alerta>
    </form>
  );
}

export default UsuarioForm;
