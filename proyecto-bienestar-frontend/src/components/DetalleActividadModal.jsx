import React, { useState, useEffect } from 'react';
import { Modal, Button, Spinner, Alert, Tabs, Tab, Table, Badge } from 'react-bootstrap';
import { FaTrash } from 'react-icons/fa';
import { listarInscritosPorActividad, eliminarInscripcion } from '../services/inscripcionService';
import { listarActividades } from '../services/actividadService'; 
import InscribirUsuarioModal from './InscribirUsuarioModal';
import PestanaAsistencia from './PestanaAsistencia';
import PestanaEntrenamientos from './PestanaEntrenamientos'; 

function DetalleActividadModal({ show, onHide, actividadId }) {
  
  const [actividad, setActividad] = useState(null);
  const [inscritos, setInscritos] = useState([]); 
  const [cargando, setCargando] = useState(false);
  const [cargandoInscritos, setCargandoInscritos] = useState(false);
  const [error, setError] = useState(null);
  const [showInscribirModal, setShowInscribirModal] = useState(false);

  useEffect(() => {
    if (show && actividadId) {
      const cargarDatosActividad = async () => {
        setCargando(true);
        setError(null);
        try {
          const todasLasActividades = await listarActividades();
          const data = todasLasActividades.find(a => a.id === actividadId);
          
          if (data) {
            setActividad(data);
          } else {
            setError('No se pudo encontrar la actividad.');
          }
        } catch (err) {
          setError('No se pudieron cargar los detalles de la actividad.');
          console.error(err);
        } finally {
          setCargando(false);
        }
      };
      cargarDatosActividad();
      setInscritos([]); 
    }
  }, [show, actividadId]);

  const handleCargarInscritos = async () => {
    if (cargandoInscritos) return; 

    setCargandoInscritos(true);
    setError(null);
    try {
      const data = await listarInscritosPorActividad(actividadId);
      setInscritos(data);
    } catch (err) {
      setError('No se pudieron cargar los inscritos.'); 
      console.error(err);
    } finally {
      setCargandoInscritos(false);
    }
  };
  
  const handleInscripcionNueva = () => {
     setShowInscribirModal(false);
     handleCargarInscritos(); 
  };

  const handleEliminarInscripcion = async (idInscripcion) => {
    const confirmar = window.confirm("¿Está seguro de anular la inscripción de este usuario?");
    if (confirmar) {
      try {
        await eliminarInscripcion(idInscripcion);
        handleCargarInscritos(); 
      } catch (err) {
        setError("Error al anular la inscripción.");
        console.error(err);
      }
    }
  };

  const handleCerrar = () => {
    setActividad(null);
    setInscritos([]);
    setError(null);
    onHide();
  };

  const renderContenido = () => {
    if (cargando) {
      return (
        <div className="text-center" style={{ padding: '50px 0' }}>
          <Spinner animation="border" />
          <p>Cargando detalles...</p>
        </div>
      );
    }
    
    if (!actividad && error) {
      return <Alert variant="danger">{error}</Alert>;
    }
    
    if (!actividad) {
      return <p>No hay datos para mostrar.</p>;
    }

    return (
      <div className="activity-detail-container">
        <div className="activity-detail-header">
          <div className="activity-basic-info">
            <h2>{actividad.nombre}</h2>
            <div className="activity-meta">
              <Badge bg="primary">{actividad.programa_nombre}</Badge>
              <Badge bg="secondary">{actividad.tipo_actividad_nombre}</Badge>
            </div>
            <div className="activity-dates">
              <p><i className="fas fa-calendar-alt m-color"></i> <strong>Fechas:</strong> {actividad.fecha_inicio} - {actividad.fecha_fin}</p>
              <p><i className="fas fa-clock m-color"></i> <strong>Horario:</strong> {actividad.hora_inicio}</p>
              <p><i className="fas fa-map-marker-alt m-color"></i> <strong>Lugar:</strong> {actividad.lugar}</p>
            </div>
          </div>
        </div>
        
        <Tabs 
          defaultActiveKey="description" 
          id="activity-detail-tabs" 
          className="mb-3"
          onSelect={(key) => {
            if (key === 'inscritos') {
              handleCargarInscritos(); 
            }

          }}
          unmountOnExit 
        >
          <Tab eventKey="description" title="Descripción">
            <h3><i className="fas fa-align-left m-color"></i> Descripción</h3>
            <p>{actividad.descripcion || "No hay descripción disponible."}</p>
          </Tab>
          
          <Tab eventKey="responsable" title="Responsable">
            <h3><i className="fas fa-user-tie m-color"></i> Responsable</h3>
            <p>{actividad.responsable_nombre || "No asignado."}</p>
          </Tab>

          <Tab eventKey="inscritos" title={`Inscritos (${inscritos.length})`}>
            
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3><i className="fas fa-users m-color"></i> Lista de Inscritos</h3>
              <Button 
                variant="primary" 
                size="sm" 
                onClick={() => setShowInscribirModal(true)}
              >
                <i className="fas fa-user-plus"></i> Inscribir Participante
              </Button>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            {cargandoInscritos ? (
              <div className="text-center"><Spinner animation="border" /></div>
            ) : (
              <Table striped bordered hover size="sm" className="enrolled-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Documento</th>
                    <th>Programa Académico</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {inscritos.length > 0 ? (
                    inscritos.map((inscrito) => (
                      <tr key={inscrito.id}>
                        <td>{inscrito.usuario_nombre}</td>
                        <td>{inscrito.usuario_documento}</td>
                        <td>{inscrito.usuario_programa || 'N/A'}</td>
                        <td><Badge bg="success">{inscrito.estado}</Badge></td>
                        <td>
                          <Button 
                            variant="danger" 
                            size="sm" 
                            className="btn-action"
                            title="Anular Inscripción"
                            onClick={() => handleEliminarInscripcion(inscrito.id)}
                          >
                            <FaTrash />
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center">No hay inscritos aún.</td>
                    </tr>
                  )}
                </tbody>
              </Table>
            )}
          </Tab>

          <Tab eventKey="asistencia" title="Asistencia">
            {actividad ? (
              <PestanaAsistencia actividad={actividad} />
            ) : (
              <p>Cargando...</p>
            )}
          </Tab>

          <Tab eventKey="entrenamientos" title="Entrenamientos">
            {actividad ? (
              <PestanaEntrenamientos actividad={actividad} />
            ) : (
              <p>Cargando...</p>
            )}
          </Tab>

        </Tabs>
      </div>
    );
  };

  return (
    <>
      <Modal show={show} onHide={handleCerrar} size="lg" backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-info-circle m-color"></i> Detalle de Actividad
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {renderContenido()}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCerrar}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>

      {showInscribirModal && (
        <InscribirUsuarioModal
          show={showInscribirModal}
          onHide={() => setShowInscribirModal(false)}
          actividadId={actividadId}
          onInscripcionCreada={handleInscripcionNueva}
        />
      )}
    </>
  );
}

export default DetalleActividadModal;