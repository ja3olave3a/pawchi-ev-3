import Text from '../atoms/Text';

function EstadoCarga({ cargando, error }) {
  if (cargando) return <Text className="mensaje">Cargando...</Text>;
  if (error) return <Text className="mensaje error">{error}</Text>;
  return null;
}

export default EstadoCarga;
