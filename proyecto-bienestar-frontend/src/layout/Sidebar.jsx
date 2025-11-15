import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 
import { 
  esAdministrador, 
  esSecretaria,
  esResponsable, 
  esDocente,
  esEstudiante,
  esEgresado 
} from '../services/authService';

const menuAdmin = [
  { icon: 'fas fa-tachometer-alt', text: 'Panel Principal', href: '/dashboard' },
  { icon: 'fas fa-calendar-alt', text: 'Actividades', href: '/actividades' },
  { icon: 'fas fa-dumbbell', text: 'Entrenamientos', href: '/entrenamientos' },
  { icon: 'fas fa-users', text: 'Inscripciones', href: '/inscripciones' },
  { icon: 'fas fa-clipboard-check', text: 'Asistencia', href: '/asistencia' },
  { icon: 'fas fa-chart-bar', text: 'Reportes', href: '/reportes' },
  { icon: 'fas fa-clipboard-list', text: 'Constancias', href: '/constancias' },
  { icon: 'fas fa-user-cog', text: 'Usuarios', href: '/usuarios' },
  { icon: 'fas fa-cog', text: 'Configuración', href: '/configuracion' }
];

const menuSecretaria = [
  { icon: 'fas fa-tachometer-alt', text: 'Panel Principal', href: '/dashboard' },
  { icon: 'fas fa-calendar-alt', text: 'Actividades', href: '/actividades' },
  { icon: 'fas fa-dumbbell', text: 'Entrenamientos', href: '/entrenamientos' },
  { icon: 'fas fa-users', text: 'Inscripciones', href: '/inscripciones' },
  { icon: 'fas fa-clipboard-check', text: 'Asistencia', href: '/asistencia' },
  { icon: 'fas fa-chart-bar', text: 'Reportes', href: '/reportes' },
  { icon: 'fas fa-clipboard-list', text: 'Constancias', href: '/constancias' },
  { icon: 'fas fa-user-cog', text: 'Usuarios', href: '/usuarios' },
];

const menuResponsable = [
  { icon: 'fas fa-tachometer-alt', text: 'Panel Principal', href: '/dashboard' },
  { icon: 'fas fa-calendar-alt', text: 'Mis Actividades', href: '/actividades' },
  { icon: 'fas fa-dumbbell', text: 'Entrenamientos', href: '/entrenamientos' },
  { icon: 'fas fa-clipboard-check', text: 'Registrar Asistencia', href: '/asistencia' },
  { icon: 'fas fa-users', text: 'Inscritos', href: '/inscripciones' }
];

const menuEstudiante = [
  { icon: 'fas fa-tachometer-alt', text: 'Panel Principal', href: '/dashboard' },
  { icon: 'fas fa-calendar-alt', text: 'Actividades', href: '/actividades' },
  { icon: 'fas fa-clipboard-list', text: 'Mis Inscripciones', href: '/inscripciones' }
];


function Sidebar() {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    if (usuario) {
      const esAdmin = localStorage.getItem("es_administrador") === '1';
      const esSecre = localStorage.getItem("es_secretaria") === '1';
      const esResp = localStorage.getItem("es_responsable") === '1';
      const esDocen = localStorage.getItem("es_docente") === '1';
      const esEstud = localStorage.getItem("es_estudiante") === '1';
      const esEgres = localStorage.getItem("es_egresado") === '1';
      
      if (esAdmin) {
        setMenuItems(menuAdmin);
      } else if (esSecre) {
        setMenuItems(menuSecretaria);
      } else if (esResp || esDocen) { 
        setMenuItems(menuResponsable);
      } else if (esEstud || esEgres) { 
        setMenuItems(menuEstudiante);
      } else {
        setMenuItems(menuEstudiante); 
      }
    }
  }, [usuario]); 


  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/iniciar-sesion');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <img src="/img/utch.jpg" alt="Logo UTCH" className="logo" />
        <h3>Bienestar UTCH</h3>
      </div>
      
      <nav className="sidebar-nav" id="sidebarNav">
        <ul>
          {menuItems.map((item, index) => (
            <li className="nav-item" key={index}>
              <NavLink to={item.href} className="nav-link">
                <i className={item.icon + " icon"}></i>
                <span className="nav-text">{item.text}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="sidebar-footer">
        <div className="user-info">
          <img src="/img/usuario_318-219669.avif" alt="Usuario" className="user-avatar" />
          <div className="user-details">
            <span className="user-name" id="userName">
              {usuario ? usuario.nombres : 'Cargando...'}
            </span>
            <span className="user-role" id="userRole">
              {usuario ? usuario.identificacion : '...'}
            </span>
          </div>
        </div>
        <a href="#" className="btn-logout" id="logoutBtn" onClick={handleLogout}>
          <i className="fas fa-sign-out-alt"></i> Cerrar Sesión
        </a>
      </div>
    </aside>
  );
}
export default Sidebar;