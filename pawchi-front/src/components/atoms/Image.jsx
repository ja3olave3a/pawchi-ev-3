import { useState } from 'react';

function Image({ src, alt }) {
  const [urlFallida, setUrlFallida] = useState('');

  if (!src || urlFallida === src) {
    return <div className="img-vacia">Sin imagen</div>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className="img"
      onError={() => setUrlFallida(src)}
    />
  );
}

export default Image;
