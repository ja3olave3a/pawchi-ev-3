import { borrarSesion, guardarSesion, leerSesion, tokenVencido } from '../services/sesion';
import { crearToken } from './ayuda';

describe('sesion.js', () => {
  afterEach(() => localStorage.clear());

  it('guarda y lee la sesión desde localStorage', () => {
    guardarSesion({ token: 'abc', usuario: { nombre: 'Javier', rol: 'CLIENTE' } });
    expect(leerSesion().usuario.nombre).toBe('Javier');
  });

  it('borra la sesión', () => {
    guardarSesion({ token: 'abc' });
    borrarSesion();
    expect(leerSesion()).toBeNull();
  });

  it('detecta un token vigente y uno vencido', () => {
    expect(tokenVencido(crearToken(3600))).toBeFalse();
    expect(tokenVencido(crearToken(-10))).toBeTrue();
  });

  it('con margen detecta un token que está por vencer', () => {
    expect(tokenVencido(crearToken(60), 300)).toBeTrue();
  });

  it('un token inválido se considera vencido', () => {
    expect(tokenVencido('no-es-un-token')).toBeTrue();
    expect(tokenVencido(null)).toBeTrue();
  });
});
