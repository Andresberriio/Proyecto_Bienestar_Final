import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Spinner, Alert, ListGroup, Badge, Row, Col } from 'react-bootstrap';
import { FaTrash } from 'react-icons/fa';
import { listarRoles, obtenerRolesDeUsuario, asignarRol, removerRol } from '../services/rolService';

function AsignarRolesModal({ show, onHide, usuario }) {
  
  const [rolesActuales, setRolesActuales] = useState([]);
  const [rolesDisponibles, setRolesDisponibles] = useState([]);
  const [rolParaAgregarId, setRolParaAgregarId] = useState('');
  
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError(null);
      const [todosLosRoles, rolesDelUsuario] = await Promise.all([
        listarRoles(),
        obtenerRolesDeUsuario(usuario.id)
      ]);
      
      setRolesActuales(rolesDelUsuario);
      

      const idsRolesActuales = new Set(rolesDelUsuario.map(r => r.id));
      const rolesFiltrados = todosLosRoles.filter(r => !idsRolesActuales.has(r.id));
      setRolesDisponibles(rolesFiltrados);

    } catch (err) {
      setError("No se pudieron cargar los datos de roles.");
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (show) {
      cargarDatos();
    }
  }, [show]);

  const handleAsignar = async (e) => {
    e.preventDefault();
    if (!rolParaAgregarId) return;

    setEnviando(true);
    setError(null);
    try {
      await asignarRol(usuario.id, parseInt(rolParaAgregarId));
      setRolParaAgregarId(''); 
      await cargarDatos(); 
    } catch (err) {
      const msg = err.response?.data?.detail || "Error al asignar el rol.";
      setError(msg);
    } finally {
      setEnviando(false);
    }
  };

  const handleRemover = async (idRol) => {

    if (idRol === 1 && rolesActuales.length === 1) {
      setError("No se puede remover el único rol de un usuario.");
      return;
    }

    if (window.confirm("¿Está seguro de remover este rol del usuario?")) {
      setError(null);
      try {
        await removerRol(usuario.id, idRol);
        await cargarDatos(); 
      } catch (err) {
        setError("Error al remover el rol.");
        console.error(err);
      }
    }
  };

  const handleCerrar = () => {
    setError(null);
    setRolParaAgregarId('');
    onHide();
  };

  return (
    <Modal show={show} onHide={handleCerrar} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="fas fa-user-tag m-color"></i> Asignar Roles
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {cargando ? (
          <div className="text-center"><Spinner animation="border" /></div>
        ) : (
          <>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <h5 className="mb-3">Usuario: {usuario.nombres} {usuario.apellidos}</h5>
            
            <h6>Roles Actuales:</h6>
            <ListGroup className="mb-3">
              {rolesActuales.length > 0 ? (
                rolesActuales.map(rol => (
                  <ListGroup.Item key={rol.id} className="d-flex justify-content-between align-items-center">
                    {rol.nombre}
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleRemover(rol.id)}
                    >
                      <FaTrash />
                    </Button>
                  </ListGroup.Item>
                ))
              ) : (
                <ListGroup.Item>Este usuario no tiene roles asignados.</ListGroup.Item>
              )}
            </ListGroup>
            
            <hr />
            
            <h6>Asignar Nuevo Rol:</h6>
            <Form onSubmit={handleAsignar}>
              <Row>
                <Col xs={8}>
                  <Form.Select
                    value={rolParaAgregarId}
                    onChange={(e) => setRolParaAgregarId(e.target.value)}
                    required
                  >
                    <option value="">-- Seleccione un rol --</option>
                    {rolesDisponibles.map(rol => (
                      <option key={rol.id} value={rol.id}>
                        {rol.nombre}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col xs={4}>
                  <Button 
                    type="submit" 
                    className="w-100" 
                    disabled={enviando || !rolParaAgregarId}
                  >
                    {enviando ? <Spinner size="sm" /> : 'Asignar'}
                  </Button>
                </Col>
              </Row>
            </Form>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
}

export default AsignarRolesModal;