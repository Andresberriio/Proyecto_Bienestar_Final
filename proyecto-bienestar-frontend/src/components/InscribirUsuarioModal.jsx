import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Spinner, Alert } from 'react-bootstrap';
import { listarResponsables } from '../services/catalogosService'; 
import { crearInscripcion } from '../services/inscripcionService';

function InscribirUsuarioModal({ show, onHide, actividadId, onInscripcionCreada }) {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioSeleccionadoId, setUsuarioSeleccionadoId] = useState('');
  
  const [cargando, setCargando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show) {
      const cargarUsuarios = async () => {
        setCargando(true);
        setError(null);
        try {
          const data = await listarResponsables(); 
          setUsuarios(data);
        } catch (err) {
          setError("No se pudo cargar la lista de usuarios.");
        } finally {
          setCargando(false);
        }
      };
      cargarUsuarios();
    }
  }, [show]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usuarioSeleccionadoId) {
      setError("Debes seleccionar un usuario.");
      return;
    }

    setEnviando(true);
    setError(null);

    try {
      const datosInscripcion = {
        actividad_id: actividadId,
        usuario_id: parseInt(usuarioSeleccionadoId),
        estado: 'Pendiente' 
      };
      
      await crearInscripcion(datosInscripcion);
      
      onInscripcionCreada();
      handleCerrar();

    } catch (err) {
      if (err.response && err.response.status === 409) {
         setError("Este usuario ya está inscrito en la actividad.");
      } else {
         setError("Error al inscribir al usuario.");
      }
      console.error(err);
    } finally {
      setEnviando(false);
    }
  };
  
  const handleCerrar = () => {
    setUsuarioSeleccionadoId('');
    setError(null);
    onHide();
  };

  return (
    <Modal show={show} onHide={handleCerrar} backdrop="static" centered>
      <Modal.Header closeButton>
        <Modal.Title><i className="fas fa-user-plus m-color"></i> Inscribir Participante</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          {cargando ? (
            <div className="text-center"><Spinner animation="border" /></div>
          ) : (
            <Form.Group controlId="formUsuarioInscripcion">
              <Form.Label>Seleccionar Usuario:</Form.Label>
              <Form.Select
                value={usuarioSeleccionadoId}
                onChange={(e) => setUsuarioSeleccionadoId(e.target.value)}
                required
              >
                <option value="">-- Seleccione un usuario --</option>
                {usuarios.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.nombres} {user.apellidos} ({user.identificacion})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCerrar} disabled={enviando}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={cargando || enviando}>
            {enviando ? 'Inscribiendo...' : 'Inscribir'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default InscribirUsuarioModal;