// Entradas del blog (contenido propio de la tienda)
export const blogs = [
  {
    id: 1,
    titulo: '¿Qué es una blind box y por qué engancha tanto?',
    resumen: 'La emoción de no saber qué figura te va a tocar es la clave de este pasatiempo.',
    imagen: '/images/blindbox-fantasy-pups.png',
    fecha: '2026-11-15',
    texto: [
      'Una blind box es una caja cerrada que trae una figura sorpresa de una serie. Sabes qué colección estás comprando, pero no cuál de sus figuras viene adentro.',
      'Cada serie tiene figuras comunes y algunas "secretas" que aparecen con menos frecuencia. Por eso muchas personas intercambian sus repetidas con otros coleccionistas.',
      'En Pawchi todas las figuras son perritos: desde razas clásicas hasta versiones de fantasía con alas y coronas.',
    ],
  },
  {
    id: 2,
    titulo: '5 consejos para cuidar tu colección',
    resumen: 'Ideas simples para que tus figuras se mantengan como nuevas por años.',
    imagen: '/images/blindbox-foodies.png',
    fecha: '2026-11-28',
    texto: [
      '1. Guárdalas lejos del sol directo: la luz desgasta los colores de la pintura.',
      '2. Límpialas con un pincel suave o un paño seco, nunca con alcohol.',
      '3. Usa repisas con vidrio para evitar el polvo.',
      '4. Conserva las cajas y tarjetas originales: aumentan el valor de la colección.',
      '5. Anota qué figuras te faltan de cada serie para no comprar repetidas.',
    ],
  },
];

export function buscarBlog(id) {
  return blogs.find((blog) => blog.id === Number(id));
}
