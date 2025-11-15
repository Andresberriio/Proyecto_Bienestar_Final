import React from 'react'; 
import { useAuth } from '../context/AuthContext'; 
import { NavLink } from 'react-router-dom';

function Topbar() {
  const { usuario } = useAuth(); 


  return (
    <header className="content-header">
      <div className="header-title">
        <h2 id="pageTitle">Panel Principal</h2>
        <div className="breadcrumb" id="breadcrumb">
          <span>Inicio</span>
        </div>
      </div>
      <div className="header-actions" id="headerActions">
        {usuario && (
          <div className="user-info-topbar" style={{ color: '#333', fontWeight: '500' }}>
            Hola, {usuario.nombres} {usuario.apellidos}
          </div>
        )}
      </div>
    </header>
  );
}
export default Topbar;