// Reglas de validación de los formularios (Anexo 1 del ramo).
// Cada función devuelve '' si el valor está bien, o el mensaje de error si no.

const FORMATO_CORREO = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;

// Dominios pedidos por el caso + pawchi.cl para las cuentas internas (admin y vendedor)
export const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com', 'pawchi.cl'];

export function correoValido(correo) {
  return FORMATO_CORREO.test(correo.trim());
}

export function validarCorreo(correo, requerido = true) {
  const valor = correo.trim();
  if (valor === '') return requerido ? 'El correo es obligatorio.' : '';
  if (valor.length > 100) return 'El correo puede tener máximo 100 caracteres.';
  if (!correoValido(valor)) return 'Escribe un correo válido, por ejemplo nombre@duoc.cl.';

  const dominio = valor.split('@')[1].toLowerCase();
  if (!DOMINIOS_PERMITIDOS.includes(dominio)) {
    return 'Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com.';
  }
  return '';
}

export function validarClave(clave) {
  if (clave === '') return 'La contraseña es obligatoria.';
  if (clave.length < 4 || clave.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres.';
  return '';
}

// Para el login solo se pide que venga y tenga al menos 4 caracteres,
// porque las cuentas demo del backend tienen contraseñas más largas.
export function validarClaveLogin(clave) {
  if (clave === '') return 'La contraseña es obligatoria.';
  if (clave.length < 4) return 'La contraseña debe tener al menos 4 caracteres.';
  return '';
}

export function validarTexto(valor, nombreCampo, maximo, requerido = true) {
  const texto = String(valor).trim();
  if (texto === '') return requerido ? nombreCampo + ' es obligatorio.' : '';
  if (texto.length > maximo) return nombreCampo + ' puede tener máximo ' + maximo + ' caracteres.';
  return '';
}

// Calcula el dígito verificador de un RUN chileno (módulo 11)
export function digitoVerificador(numero) {
  let suma = 0;
  let multiplicador = 2;
  for (let i = numero.length - 1; i >= 0; i--) {
    suma += Number(numero[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return '0';
  if (resto === 10) return 'K';
  return String(resto);
}

// RUN sin puntos ni guion. Ej: 123456785
export function validarRun(run) {
  const valor = run.trim().toUpperCase();
  if (valor === '') return 'El RUN es obligatorio.';
  if (valor.includes('.') || valor.includes('-')) return 'Escribe el RUN sin puntos ni guion. Ej: 123456785';
  if (valor.length < 7 || valor.length > 9) return 'El RUN debe tener entre 7 y 9 caracteres.';
  if (!/^[0-9]+[0-9K]$/.test(valor)) return 'El RUN solo puede tener números y K al final.';

  const numero = valor.slice(0, -1);
  const digito = valor.slice(-1);
  if (digitoVerificador(numero) !== digito) return 'El RUN no es válido (revisa el dígito verificador).';
  return '';
}

// Números para el producto
export function validarPrecio(precio) {
  if (precio === '') return 'El precio es obligatorio.';
  if (Number.isNaN(Number(precio))) return 'El precio debe ser un número.';
  if (Number(precio) < 0) return 'El precio no puede ser negativo (0 = producto gratis).';
  return '';
}

export function validarEntero(valor, nombreCampo, requerido = true) {
  if (valor === '') return requerido ? nombreCampo + ' es obligatorio.' : '';
  if (!Number.isInteger(Number(valor))) return nombreCampo + ' debe ser un número entero.';
  if (Number(valor) < 0) return nombreCampo + ' no puede ser negativo.';
  return '';
}

// Devuelve true si el objeto de errores no tiene ningún mensaje
export function sinErrores(errores) {
  return Object.values(errores).every((mensaje) => mensaje === '');
}
