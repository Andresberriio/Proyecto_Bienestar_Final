import React, { useState, useEffect } from 'react';
import { Table, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { FaPlus, FaEye, FaDownload, FaEnvelope } from 'react-icons/fa';
import { listarConstancias } from '../../services/constanciaService';
import FormularioConstancia from '../../components/FormularioConstancia';
import { API_URL } from '../../config/cliente';

function PaginaConstancias() {
  const [constancias, setConstancias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [recargar, setRecargar] = useState(0);

  const [showFormModal, setShowFormModal] = useState(false);

  useEffect(() => {
    async function cargarConstancias() {
      setCargando(true);
      setError(null);
      try {
        const data = await listarConstancias();
        setConstancias(data);
      } catch (err) {
        setError("No se pudieron cargar las constancias.");
        console.error(err);
      } finally {
        setCargando(false);
      }
    }
    cargarConstancias();
  }, [recargar]);

  const handleMostrarModalCrear = () => {
    setShowFormModal(true); 
  };
  
  const handleFormularioGuardado = () => {
    setShowFormModal(false);
    setRecargar(prev => prev + 1); 
  };
  
  const handleCerrarModal = () => {
    setShowFormModal(false);
  };
  
  const handleDescargar = (idConstancia) => {
    const token = localStorage.getItem("token");  
    const url = `${API_URL}/constancias/${idConstancia}/pdf?auth_token=${token}`;
    
    window.open(url, '_blank');
  };
  
  const renderizarEstado = (estado) => {
    switch (estado) {
      case 'Generada':
        return <Badge bg="info">Generada</Badge>;
      case 'Entregada':
        return <Badge bg="success">Entregada</Badge>;
      case 'Anulada':
        return <Badge bg="danger">Anulada</Badge>;
      default:
        return <Badge bg="secondary">{estado}</Badge>;
    }
  };

  if (cargando) {
    return (
      <div className="page-container text-center">
        <Spinner animation="border" />
        <p>Cargando constancias...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      
      <div className="mb-3 d-flex justify-content-end">
        <Button variant="primary" onClick={handleMostrarModalCrear}>
          <FaPlus /> Generar Constancia
        </Button>
      </div>

      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}

      <div className="table-container">
        <Table className="data-table" striped bordered hover responsive>
          <thead>
            <tr>
              <th>Participante</th>
              <th>Documento</th>
              <th>Actividad</th>
              <th>Horas</th>
              <th>Fecha Emisión</th>
              <th>Código</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {constancias.map((constancia) => (
              <tr key={constancia.id}>
                <td>{constancia.usuario_nombre}</td>
                <td>{constancia.usuario_documento}</td>
                <td>{constancia.actividad_nombre}</td>
                <td>{constancia.horas_certificadas}</td>
                <td>{constancia.fecha_emision}</td>
                <td>{constancia.codigo_verificacion}</td>
                <td>{renderizarEstado(constancia.estado)}</td>
                <td>
                  <div className="action-buttons">
                    <Button variant="light" size="sm" className="btn-action btn-view" title="Ver (Próximamente)">
                      <FaEye />
                    </Button>
                    <Button 
                      variant="light" 
                      size="sm" 
                      className="btn-action" 
                      title="Descargar PDF"
                      onClick={() => handleDescargar(constancia.id)}
                    >
                      <FaDownload />
                    </Button>
                    <Button variant="light" size="sm" className="btn-action" title="Enviar (Próximamente)">
                      <FaEnvelope />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            
            {constancias.length === 0 && !cargando && (
              <tr>
                <td colSpan="8" className="text-center text-muted">No hay constancias generadas aún.</td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>
      
      {showFormModal && (
        <FormularioConstancia 
          show={showFormModal}
          onHide={handleCerrarModal}
          onConstanciaGenerada={handleFormularioGuardado}
        />
      )} 

    </div>
  );
}

export default PaginaConstancias;