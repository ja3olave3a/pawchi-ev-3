import { coleccionesDe, filtrarProductos } from '../utils/productos';

const serie1 = { id: 1, nombre: 'Serie 1' };
const serie2 = { id: 2, nombre: 'Serie 2' };
const productos = [
  { id: 1, nombre: 'Fantasy Pups', coleccion: serie1 },
  { id: 2, nombre: 'Foodies', coleccion: serie2 },
  { id: 3, nombre: 'Fantasy Cats', coleccion: serie2 },
  { id: 4, nombre: 'Sin colección' },
];

describe('utils/productos', () => {
  it('coleccionesDe devuelve las colecciones sin repetir', () => {
    expect(coleccionesDe(productos)).toEqual([serie1, serie2]);
  });

  it('filtrarProductos busca por nombre sin importar mayúsculas', () => {
    expect(filtrarProductos(productos, 'fantasy', '').length).toBe(2);
  });

  it('filtrarProductos filtra por colección', () => {
    const resultado = filtrarProductos(productos, '', '2');
    expect(resultado.map((p) => p.id)).toEqual([2, 3]);
  });

  it('combina texto y colección', () => {
    expect(filtrarProductos(productos, 'fantasy', '2').map((p) => p.id)).toEqual([3]);
  });
});
