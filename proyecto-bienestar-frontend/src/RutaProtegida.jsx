import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext'; 
import { Spinner } from 'react-bootstrap';

function RutaProtegida() {
  const { autenticado, cargando } = useAuth();

  if (cargando) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spinner animation="border" />
      </div>
    );
  }

  if (!autenticado) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  return <Outlet />;
}

export default RutaProtegida;