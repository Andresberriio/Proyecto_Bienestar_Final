import React, { useState, useEffect } from 'react';
import { Table, Badge, Button, Spinner, Alert, Form } from 'react-bootstrap';
import { FaCheck, FaTimes, FaEdit, FaSave } from 'react-icons/fa';
import { 
  listarTodasLasInscripciones, 
  listarMisInscripciones, 
  actualizarInscripcion,
  eliminarInscripcion,
  listarInscripcionesDeMisActividades
} from '../../services/inscripcionService';
import { 
  esAdministrador, 
  esSecretaria,
  esResponsable, 
  esDocente,
  esEstudiante,
  esEgresado
} from '../../services/authService'; 

function PaginaInscripciones() {
  const [inscripciones, setInscripciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [recargar, setRecargar] = useState(0);

  const [editandoId, setEditandoId] = useState(null);
  const [datosEditados, setDatosEditados] = useState({ estado: '', observaciones: '' });
  
  const esAdmin = esAdministrador();
  const esSecre = esSecretaria();
  const esResp = esResponsable() || esDocente();
  
  const puedeGestionar = esAdmin || esSecre || esResp;


  useEffect(() => {
    async function cargarInscripciones() {
      setCargando(true);
      setError(null);
      try {
        let data;
        if (esAdmin || esSecre) {
          data = await listarTodasLasInscripciones();
        } else if (esResp) {
          data = await listarInscripcionesDeMisActividades();
        } else {
          data = await listarMisInscripciones(); 
        }
        setInscripciones(data);
      } catch (err) {
        setError("No se pudieron cargar las inscripciones.");
        console.error(err);
      } finally {
        setCargando(false);
      }
    }
    cargarInscripciones();
  }, [recargar, esAdmin, esSecre, esResp]);

  const renderizarEstado = (estado) => {
    switch (estado) {
      case 'Confirmado':
        return <Badge bg="success" className="badge-active">{estado}</Badge>;
      case 'Pendiente':
        return <Badge bg="warning" className="badge-upcoming">{estado}</Badge>;
      case 'Cancelado':
        return <Badge bg="danger" className="badge-canceled">{estado}</Badge>;
      default:
        return <Badge bg="secondary" className="badge-completed">{estado}</Badge>;
    }
  };

  const handleEditar = (inscripcion) => {
    setEditandoId(inscripcion.id);
    setDatosEditados({
      estado: inscripcion.estado,
      observaciones: inscripcion.observaciones || ''
    });
  };

  const handleCancelarEdicion = () => {
    setEditandoId(null);
    setDatosEditados({ estado: '', observaciones: '' });
  };

  const handleGuardarEdicion = async (id) => {
    try {
      setError(null);
      await actualizarInscripcion(id, datosEditados);
      setEditandoId(null); 
      setRecargar(prev => prev + 1); 
    } catch (err) {
      setError("Error al actualizar la inscripción.");
      console.error(err);
    }
  };
  
  const handleCancelarInscripcion = async (idInscripcion) => {
    const confirmar = window.confirm("¿Estás seguro de que deseas cancelar tu inscripción a esta actividad?");
    if (!confirmar) return;

    try {
      setError(null);
      await eliminarInscripcion(idInscripcion);
      alert("Inscripción cancelada exitosamente.");
      setRecargar(prev => prev + 1); 
    } catch (err) {
      setError("Error al cancelar la inscripción. Inténtalo de nuevo.");
      console.error(err);
    }
  };

  const handleChangeEdicion = (e) => {
    const { name, value } = e.target;
    setDatosEditados(prev => ({ ...prev, [name]: value }));
  };


  if (cargando) {
    return (
      <div className="page-container text-center">
        <Spinner animation="border" />
        <p>Cargando inscripciones...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      
      {error && <Alert variant="danger">{error}</Alert>}

      <div className="table-container">
        <Table className="data-table" striped bordered hover responsive>
          <thead>
            <tr>
              {puedeGestionar && (
                <>
                  <th>Usuario</th>
                  <th>Documento</th>
                </>
              )}
              <th>Actividad</th>
              <th>Fecha Inscripción</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {inscripciones.map((inscripcion) => {
              const esModoEdicion = editandoId === inscripcion.id;

              return (
                <tr key={inscripcion.id}>
                  {puedeGestionar && (
                    <>
                      <td>{inscripcion.usuario_nombre}</td>
                      <td>{inscripcion.usuario_documento}</td>
                    </>
                  )}
                  <td>{inscripcion.actividad_nombre}</td>
                  <td>{new Date(inscripcion.fecha_inscripcion).toLocaleString()}</td>
                  <td>
                    {esModoEdicion && puedeGestionar ? (
                      <Form.Select
                        size="sm"
                        name="estado"
                        value={datosEditados.estado}
                        onChange={handleChangeEdicion}
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="Confirmado">Confirmado</option>
                        <option value="Cancelado">Cancelado</option>
                      </Form.Select>
                    ) : (
                      renderizarEstado(inscripcion.estado)
                    )}
                  </td>
                  <td>
                    {esModoEdicion && puedeGestionar ? (
                      <div className="action-buttons">
                        <Button variant="success" size="sm" onClick={() => handleGuardarEdicion(inscripcion.id)}>
                          <FaSave />
                        </Button>
                        <Button variant="secondary" size="sm" onClick={handleCancelarEdicion}>
                          <FaTimes />
                        </Button>
                      </div>
                    ) : puedeGestionar ? (
                      <div className="action-buttons">
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="btn-action btn-edit" 
                          title="Editar Estado"
                          onClick={() => handleEditar(inscripcion)}
                        >
                          <FaEdit />
                        </Button>
                      </div>
                    ) : (
                      <div className="action-buttons">
                        <Button 
                          variant="danger" 
                          size="sm" 
                          className="btn-action" 
                          title="Cancelar Inscripción"
                          onClick={() => handleCancelarInscripcion(inscripcion.id)}
                          disabled={inscripcion.estado !== 'Pendiente'}
                        >
                          <FaTimes /> Cancelar
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>
    </div>
  );
}

export default PaginaInscripciones;