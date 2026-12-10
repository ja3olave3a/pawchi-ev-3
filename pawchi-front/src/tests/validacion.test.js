import {
  correoValido, digitoVerificador, sinErrores, validarClave, validarClaveLogin, validarCorreo,
  validarEntero, validarPrecio, validarRun, validarTexto,
} from '../utils/validacion';

describe('correoValido', () => {
  it('acepta un correo con formato válido', () => {
    expect(correoValido('persona@pawchi.cl')).toBeTrue();
    expect(correoValido(' persona.nombre+demo@sub.dominio.com ')).toBeTrue();
  });

  it('rechaza correos incompletos o con dominio inválido', () => {
    expect(correoValido('persona')).toBeFalse();
    expect(correoValido('persona@')).toBeFalse();
    expect(correoValido('persona@dominio')).toBeFalse();
    expect(correoValido('persona@dominio..com')).toBeFalse();
  });
});

describe('validarCorreo (reglas del caso)', () => {
  it('acepta solo los dominios permitidos', () => {
    expect(validarCorreo('ana@duoc.cl')).toBe('');
    expect(validarCorreo('profe@profesor.duoc.cl')).toBe('');
    expect(validarCorreo('ana@gmail.com')).toBe('');
    expect(validarCorreo('ana@hotmail.com')).toContain('Solo se aceptan');
  });

  it('es obligatorio y tiene máximo 100 caracteres', () => {
    expect(validarCorreo('')).toBe('El correo es obligatorio.');
    expect(validarCorreo('', false)).toBe('');
    expect(validarCorreo('a'.repeat(95) + '@gmail.com')).toContain('máximo 100');
  });
});

describe('validarClave', () => {
  it('pide entre 4 y 10 caracteres en el registro', () => {
    expect(validarClave('')).toBe('La contraseña es obligatoria.');
    expect(validarClave('123')).toContain('entre 4 y 10');
    expect(validarClave('12345678901')).toContain('entre 4 y 10');
    expect(validarClave('1234')).toBe('');
  });

  it('en el login solo pide mínimo 4', () => {
    expect(validarClaveLogin('abc')).toContain('al menos 4');
    expect(validarClaveLogin('Vendedor123!')).toBe('');
  });
});

describe('validarRun', () => {
  it('calcula el dígito verificador con módulo 11', () => {
    expect(digitoVerificador('12345678')).toBe('5');
    expect(digitoVerificador('19011022')).toBe('2');
  });

  it('acepta un RUN correcto sin puntos ni guion', () => {
    expect(validarRun('123456785')).toBe('');
    expect(validarRun('7654321-6'.replace('-', ''))).toBe('');
  });

  it('rechaza RUN con puntos, largo incorrecto o dígito malo', () => {
    expect(validarRun('')).toBe('El RUN es obligatorio.');
    expect(validarRun('12.345.678-5')).toContain('sin puntos ni guion');
    expect(validarRun('12345')).toContain('entre 7 y 9');
    expect(validarRun('123456789')).toContain('dígito verificador');
  });
});

describe('otras reglas', () => {
  it('validarTexto revisa obligatorio y máximo', () => {
    expect(validarTexto('', 'El nombre', 50)).toBe('El nombre es obligatorio.');
    expect(validarTexto('', 'La descripción', 500, false)).toBe('');
    expect(validarTexto('a'.repeat(51), 'El nombre', 50)).toContain('máximo 50');
  });

  it('validarPrecio acepta 0 y decimales pero no negativos', () => {
    expect(validarPrecio('0')).toBe('');
    expect(validarPrecio('9990.5')).toBe('');
    expect(validarPrecio('-1')).toContain('negativo');
    expect(validarPrecio('')).toContain('obligatorio');
  });

  it('validarEntero solo acepta enteros desde 0', () => {
    expect(validarEntero('10', 'El stock')).toBe('');
    expect(validarEntero('2.5', 'El stock')).toContain('entero');
    expect(validarEntero('-3', 'El stock')).toContain('negativo');
    expect(validarEntero('', 'El stock crítico', false)).toBe('');
  });

  it('sinErrores es true solo si todos los mensajes están vacíos', () => {
    expect(sinErrores({ a: '', b: '' })).toBeTrue();
    expect(sinErrores({ a: '', b: 'malo' })).toBeFalse();
  });
});
