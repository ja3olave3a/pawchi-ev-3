import { Outlet } from 'react-router-dom';
import MenuPanel from '../organisms/MenuPanel';

// Panel administrativo: menú vertical a la izquierda y contenido al centro.
// En celular el menú queda arriba (col-12) y en escritorio al lado (col-md-3).
function PanelLayout() {
  return (
    <div className="container-fluid py-4">
      <div className="row g-4">
        <aside className="col-12 col-md-3 col-xl-2">
          <MenuPanel />
        </aside>
        <div className="col-12 col-md-9 col-xl-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default PanelLayout;
