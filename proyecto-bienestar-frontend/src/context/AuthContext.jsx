import React, { createContext, useState, useEffect, useContext } from 'react';
import { 
  iniciarSesion as authServiceLogin, 
  cerrarSesion as authServiceLogout, 
  obtenerPerfil, 
  estaAutenticado 
} from '../services/authService';
import { cliente } from '../config/cliente';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [autenticado, setAutenticado] = useState(false);
  const [cargando, setCargando] = useState(true); 

  useEffect(() => {
    async function verificarSesion() {
      if (estaAutenticado()) {
        try {
          const perfil = await obtenerPerfil();
          setUsuario(perfil);
          setAutenticado(true);
        } catch (error) {
          console.error("Token inválido, cerrando sesión:", error);
          authServiceLogout();
          setAutenticado(false);
          setUsuario(null);
        }
      }
      setCargando(false);
    }
    verificarSesion();
  }, []);

  const login = async (identificacion, clave) => {
    const data = await authServiceLogin(identificacion, clave);
    
    const perfil = await obtenerPerfil();
    setUsuario(perfil);
    setAutenticado(true);
    return data;
  };

  const logout = () => {
    authServiceLogout();
    setUsuario(null);
    setAutenticado(false);
    delete cliente.defaults.headers.common['Authorization'];
  };

  const value = {
    usuario,
    autenticado,
    cargando,
    login,
    logout
  };

  if (cargando) {
    return null; 
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}