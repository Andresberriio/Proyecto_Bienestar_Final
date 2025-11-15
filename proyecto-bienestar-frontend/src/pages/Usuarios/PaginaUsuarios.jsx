import React, { useState, useEffect } from 'react';
import { Table, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { FaEdit, FaTrash, FaUserPlus, FaUserTag } from 'react-icons/fa';
import { listarUsuarios, eliminarUsuario } from '../../services/usuarioService';
import FormularioUsuario from '../../components/FormularioUsuario';
import AsignarRolesModal from '../../components/AsignarRolesModal';

function PaginaUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [recargar, setRecargar] = useState(0);

  const [showFormModal, setShowFormModal] = useState(false);
  const [idUsuarioEditar, setIdUsuarioEditar] = useState(null);

  const [showRolesModal, setShowRolesModal] = useState(false);
  const [usuarioParaRoles, setUsuarioParaRoles] = useState(null);

  useEffect(() => {
    async function cargarUsuarios() {
      setCargando(true);
      setError(null);
      try {
        const data = await listarUsuarios();
        setUsuarios(data);
      } catch (err) {
        setError("No se pudieron cargar los usuarios.");
        console.error(err);
      } finally {
        setCargando(false);
      }
    }
    cargarUsuarios();
  }, [recargar]);

  const handleMostrarModalCrear = () => {
    setIdUsuarioEditar(null);
    setShowFormModal(true);
  };
  
  const handleMostrarModalEditar = (usuario) => {
    setIdUsuarioEditar(usuario.id); 
    setShowFormModal(true);
  };

  const handleFormularioGuardado = () => {
    setShowFormModal(false);
    setRecargar(prev => prev + 1);
  };
  
  const handleCerrarFormModal = () => {
    setShowFormModal(false);
  };
  
  const handleMostrarRolesModal = (usuario) => {
    setUsuarioParaRoles(usuario); 
    setShowRolesModal(true);
  };
  
  const handleCerrarRolesModal = () => {
    setShowRolesModal(false);
    setUsuarioParaRoles(null);

  };

  const handleEliminar = async (id) => {
    const confirmar = window.confirm("¿Está seguro de eliminar este usuario? Esta acción no se puede deshacer.");
    if (confirmar) {
      try {
        setError(null);
        await eliminarUsuario(id);
        setRecargar(prev => prev + 1);
      } catch (err) {
        const msg = err.response?.data?.detail || "Error al eliminar el usuario.";
        setError(msg);
        console.error(err);
      }
    }
  };

  if (cargando) {
    return (
      <div className="page-container text-center">
        <Spinner animation="border" />
        <p>Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      
      <div className="mb-3 d-flex justify-content-end">
        <Button variant="primary" onClick={handleMostrarModalCrear}>
          <FaUserPlus /> Nuevo Usuario
        </Button>
      </div>

      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}

      <div className="table-container">
        <Table className="data-table" striped bordered hover responsive>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Documento</th>
              <th>Programa Académico</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td>{usuario.nombres} {usuario.apellidos}</td>
                <td>{usuario.correo_electronico}</td>
                <td>{usuario.identificacion}</td>
                <td>{usuario.programa_academico || 'N/A'}</td>
                <td>
                  {usuario.estado ? (
                    <Badge bg="success">Activo</Badge>
                  ) : (
                    <Badge bg="secondary">Inactivo</Badge>
                  )}
                </td>
                <td>
                  <div className="action-buttons">
                    <Button 
                      variant="light" 
                      size="sm" 
                      className="btn-action btn-edit" 
                      title="Editar"
                      onClick={() => handleMostrarModalEditar(usuario)}
                    >
                      <FaEdit />
                    </Button>
                    <Button 
                      variant="light" 
                      size="sm" 
                      className="btn-action" 
                      title="Asignar Roles"
                      onClick={() => handleMostrarRolesModal(usuario)}
                    >
                      <FaUserTag />
                    </Button>
                    <Button 
                      variant="light" 
                      size="sm" 
                      className="btn-action btn-delete" 
                      title="Eliminar"
                      onClick={() => handleEliminar(usuario.id)}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      
      {showFormModal && (
        <FormularioUsuario 
          show={showFormModal}
          onHide={handleCerrarFormModal}
          onUsuarioGuardado={handleFormularioGuardado}
          idUsuarioParaEditar={idUsuarioEditar}
        />
      )}
      
      {showRolesModal && (
        <AsignarRolesModal
          show={showRolesModal}
          onHide={handleCerrarRolesModal}
          usuario={usuarioParaRoles} 
        />
      )}

    </div>
  );
}

export default PaginaUsuarios;