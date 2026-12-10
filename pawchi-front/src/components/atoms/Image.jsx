import { useState } from 'react';

function Image({ src, alt, className = 'img' }) {
  const [urlFallida, setUrlFallida] = useState('');

  if (!src || urlFallida === src) {
    return <div className="img-vacia">Sin imagen</div>;
  }

  const ruta = src.startsWith('/') ? import.meta.env.BASE_URL + src.slice(1) : src;

  return (
    <img
      src={ruta}
      alt={alt}
      className={className}
      onError={() => setUrlFallida(src)}
    />
  );
}

export default Image;
