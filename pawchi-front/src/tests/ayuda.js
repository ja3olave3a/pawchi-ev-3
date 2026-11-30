// Funciones de ayuda para las pruebas

// Crea un token JWT falso que vence en "segundos" (puede ser negativo para uno vencido)
export function crearToken(segundos) {
  const datos = { sub: 'test@pawchi.cl', exp: Math.floor(Date.now() / 1000) + segundos };
  return 'xxx.' + btoa(JSON.stringify(datos)) + '.yyy';
}

// Respuesta falsa del backend para reemplazar fetch
export function respuesta(status, datos) {
  return Promise.resolve(new Response(datos ? JSON.stringify(datos) : '', { status: status }));
}
