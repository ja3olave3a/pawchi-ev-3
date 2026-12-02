import { useState } from 'react';

function Image({ src, alt }) {
  const [urlFallida, setUrlFallida] = useState('');

  if (!src || urlFallida === src) {
    return <div className="img-vacia">Sin imagen</div>;
  }

  const ruta = src.startsWith('/') ? import.meta.env.BASE_URL + src.slice(1) : src;

  return (
    <img
      src={ruta}
      alt={alt}
      className="img"
      onError={() => setUrlFallida(src)}
    />
  );
}

export default Image;
