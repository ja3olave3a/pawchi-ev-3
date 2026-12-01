import { Route, Routes } from 'react-router-dom';
import MainLayout from './components/templates/MainLayout';
import Carrito from './pages/Carrito';
import Catalog from './pages/Catalog';
import DetalleProducto from './pages/DetalleProducto';
import Home from './pages/Home';
import Login from './pages/Login';
import Nosotros from './pages/Nosotros';
import Registro from './pages/Registro';
import SinPermiso from './pages/SinPermiso';
import FormularioProducto from './pages/panel/FormularioProducto';
import Ordenes from './pages/panel/Ordenes';
import Productos from './pages/panel/Productos';
import Usuarios from './pages/panel/Usuarios';
import VerOrden from './pages/panel/VerOrden';
import VerProducto from './pages/panel/VerProducto';
import RutaProtegida from './routes/RutaProtegida';
import { ADMIN, CLIENTE, INVITADO, VENDEDOR } from './utils/roles';

const tienda = [INVITADO, CLIENTE, ADMIN];
const panel = [ADMIN, VENDEDOR];
const soloAdmin = [ADMIN];

function App() {
  return (
    <MainLayout>
      <Routes>
        {/* Tienda: visitantes, clientes y admin. El vendedor no la ve. */}
        <Route path="/" element={<RutaProtegida roles={tienda}><Home /></RutaProtegida>} />
        <Route path="/catalogo" element={<RutaProtegida roles={tienda}><Catalog /></RutaProtegida>} />
        <Route path="/producto/:id" element={<RutaProtegida roles={tienda}><DetalleProducto /></RutaProtegida>} />
        <Route path="/carrito" element={<RutaProtegida roles={tienda}><Carrito /></RutaProtegida>} />

        <Route path="/nosotros" element={<Nosotros />} />

        {/* Cuenta */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/sin-permiso" element={<SinPermiso />} />

        {/* Panel: admin y vendedor solo pueden ver */}
        <Route path="/panel/productos" element={<RutaProtegida roles={panel}><Productos /></RutaProtegida>} />
        <Route path="/panel/productos/:id" element={<RutaProtegida roles={panel}><VerProducto /></RutaProtegida>} />
        <Route path="/panel/ordenes" element={<RutaProtegida roles={panel}><Ordenes /></RutaProtegida>} />
        <Route path="/panel/ordenes/:id" element={<RutaProtegida roles={panel}><VerOrden /></RutaProtegida>} />

        {/* Solo admin: crear, editar y usuarios */}
        <Route path="/panel/productos/nuevo" element={<RutaProtegida roles={soloAdmin}><FormularioProducto /></RutaProtegida>} />
        <Route path="/panel/productos/:id/editar" element={<RutaProtegida roles={soloAdmin}><FormularioProducto /></RutaProtegida>} />
        <Route path="/panel/usuarios" element={<RutaProtegida roles={soloAdmin}><Usuarios /></RutaProtegida>} />

        <Route path="*" element={<SinPermiso />} />
      </Routes>
    </MainLayout>
  );
}

export default App;
