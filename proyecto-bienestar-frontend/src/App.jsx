import { Routes, Route } from 'react-router-dom';
import RutaProtegida from './RutaProtegida';
import Layout from './layout/Layout';
import IniciarSesion from './pages/IniciarSesion/IniciarSesion.jsx';
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import PaginaEnConstruccion from './pages/PaginaEnConstruccion.jsx';
import PaginaUsuarios from './pages/Usuarios/PaginaUsuarios.jsx';
import PaginaInscripciones from './pages/Inscripciones/PaginaInscripciones.jsx';
import PaginaActividades from './pages/Actividades/PaginaActividades.jsx'; 
import PaginaEntrenamientos from './pages/Entrenamientos/PaginaEntrenamientos.jsx';
import PaginaAsistencia from './pages/Asistencia/PaginaAsistencia.jsx';
import PaginaReportes from './pages/Reportes/PaginaReportes.jsx';
import PaginaConstancias from './pages/Constancias/PaginaConstancias.jsx';
import PaginaConfiguracion from './pages/Configuracion/PaginaConfiguracion.jsx';
import PaginaRegistro from './pages/Registro/PaginaRegistro.jsx'; 
function App() {
  return (
    <Routes>
      <Route path="/" element={<IniciarSesion />} />
      <Route path="/iniciar-sesion" element={<IniciarSesion />} />
      <Route path="/registro" element={<PaginaRegistro />} /> 

      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/actividades" element={<PaginaActividades />} />
          <Route path="/entrenamientos" element={<PaginaEntrenamientos />} />
          <Route path="/inscripciones" element={<PaginaInscripciones />} />
          <Route path="/asistencia" element={<PaginaAsistencia />} />
          <Route path="/reportes" element={<PaginaReportes />} />
          <Route path="/constancias" element={<PaginaConstancias />} />
          <Route path="/usuarios" element={<PaginaUsuarios />} />
          <Route path="/configuracion" element={<PaginaConfiguracion />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;