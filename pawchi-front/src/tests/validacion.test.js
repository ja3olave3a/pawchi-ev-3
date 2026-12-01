import { correoValido } from '../utils/validacion';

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
