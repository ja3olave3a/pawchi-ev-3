import { Route, Routes } from 'react-router-dom';
import MainLayout from './components/templates/MainLayout';
import PanelLayout from './components/templates/PanelLayout';
import Blog from './pages/Blog';
import Carrito from './pages/Carrito';
import Catalog from './pages/Catalog';
import Categorias from './pages/Categorias';
import Checkout from './pages/Checkout';
import Contacto from './pages/Contacto';
import DetalleBlog from './pages/DetalleBlog';
import DetalleProducto from './pages/DetalleProducto';
import Home from './pages/Home';
import Login from './pages/Login';
import Nosotros from './pages/Nosotros';
import Registro from './pages/Registro';
import ResultadoCompra from './pages/ResultadoCompra';
import SinPermiso from './pages/SinPermiso';
import Dashboard from './pages/panel/Dashboard';
import FormularioProducto from './pages/panel/FormularioProducto';
import NuevoUsuario from './pages/panel/NuevoUsuario';
import Ordenes from './pages/panel/Ordenes';
import Productos from './pages/panel/Productos';
import Usuarios from './pages/panel/Usuarios';
import VerOrden from './pages/panel/VerOrden';
import VerProducto from './pages/panel/VerProducto';
import RutaProtegida from './routes/RutaProtegida';
import { ADMIN, CLIENTE, INVITADO, VENDEDOR } from './utils/roles';

const tienda = [INVITADO, CLIENTE, ADMIN];
const comprador = [CLIENTE, ADMIN];
const panel = [ADMIN, VENDEDOR];
const soloAdmin = [ADMIN];

function App() {
  return (
    <MainLayout>
      <Routes>
        {/* Tienda: visitantes, clientes y admin. El vendedor no la ve. */}
        <Route path="/" element={<RutaProtegida roles={tienda}><Home /></RutaProtegida>} />
        <Route path="/catalogo" element={<RutaProtegida roles={tienda}><Catalog /></RutaProtegida>} />
        <Route path="/categorias" element={<RutaProtegida roles={tienda}><Categorias /></RutaProtegida>} />
        <Route path="/producto/:id" element={<RutaProtegida roles={tienda}><DetalleProducto /></RutaProtegida>} />
        <Route path="/blog" element={<RutaProtegida roles={tienda}><Blog /></RutaProtegida>} />
        <Route path="/blog/:id" element={<RutaProtegida roles={tienda}><DetalleBlog /></RutaProtegida>} />
        <Route path="/nosotros" element={<RutaProtegida roles={tienda}><Nosotros /></RutaProtegida>} />
        <Route path="/contacto" element={<RutaProtegida roles={tienda}><Contacto /></RutaProtegida>} />
        <Route path="/carrito" element={<RutaProtegida roles={tienda}><Carrito /></RutaProtegida>} />

        {/* Compra: necesita sesión */}
        <Route path="/checkout" element={<RutaProtegida roles={comprador}><Checkout /></RutaProtegida>} />
        <Route path="/compra/exitosa" element={<RutaProtegida roles={comprador}><ResultadoCompra exito /></RutaProtegida>} />
        <Route path="/compra/error" element={<RutaProtegida roles={comprador}><ResultadoCompra exito={false} /></RutaProtegida>} />

        {/* Cuenta */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/sin-permiso" element={<SinPermiso />} />

        {/* Panel con menú vertical: admin y vendedor */}
        <Route path="/panel" element={<RutaProtegida roles={panel}><PanelLayout /></RutaProtegida>}>
          <Route index element={<Dashboard />} />
          <Route path="productos" element={<Productos />} />
          <Route path="productos/:id" element={<VerProducto />} />
          <Route path="ordenes" element={<Ordenes />} />
          <Route path="ordenes/:id" element={<VerOrden />} />

          {/* Solo admin: crear, editar y usuarios */}
          <Route path="productos/nuevo" element={<RutaProtegida roles={soloAdmin}><FormularioProducto /></RutaProtegida>} />
          <Route path="productos/:id/editar" element={<RutaProtegida roles={soloAdmin}><FormularioProducto /></RutaProtegida>} />
          <Route path="usuarios" element={<RutaProtegida roles={soloAdmin}><Usuarios /></RutaProtegida>} />
          <Route path="usuarios/nuevo" element={<RutaProtegida roles={soloAdmin}><NuevoUsuario /></RutaProtegida>} />
        </Route>

        <Route path="*" element={<SinPermiso />} />
      </Routes>
    </MainLayout>
  );
}

export default App;
