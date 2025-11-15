import React, { useState } from 'react'; 
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext'; 
import { Alert } from 'react-bootstrap';

function IniciarSesion() {
  const [username, setUsername] = useState('123456');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();
  
  const { login } = useAuth(); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setCargando(true);

    try {
      await login(username, password);
      navigate('/dashboard'); 
    } catch (err) {
      setError('Identificación o contraseña incorrectos.');
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <img src="/img/header 1.png" alt="Logo UTCH" className="logo" />
          <h1>Bienestar Universitario</h1>
          <p>Sistema de Gestión de Actividades Extracurriculares</p>
        </div>
        
        <form id="loginForm" className="login-form" onSubmit={handleSubmit}>
          
          {error && <Alert variant="danger">{error}</Alert>}
          
          <div className="input-group">
            <i className="fas fa-user icon"></i>
            <input 
              type="text" 
              id="username" 
              placeholder="Usuario o correo"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group">
            <i className="fas fa-lock icon"></i>
            <input 
              type="password" 
              id="password" 
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className="btn btn-primary" disabled={cargando}>
            {cargando ? (
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
            ) : (
              <i className="fas fa-sign-in-alt"></i>
            )}
            {cargando ? ' Ingresando...' : ' Ingresar'}
          </button>
          
          <div className="login-footer">
            <a href="#" className="forgot-password">
              <i className="fas fa-question-circle"></i> ¿Olvidó su contraseña?
            </a>
          </div>

          <div className="login-footer">
            <p>¿No tienes una cuenta? <a className="sesion" href="/registro">Registrate aquí</a></p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default IniciarSesion;