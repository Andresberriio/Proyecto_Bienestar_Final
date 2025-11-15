import React, { useState, useEffect } from 'react';
import { Table, Badge, Button, Spinner, Alert } from 'react-bootstrap'; 
import { FaEye, FaEdit, FaTrash, FaUserCheck, FaUsers, FaPlus, FaUserPlus } from 'react-icons/fa'; 
import { listarActividades, eliminarActividad, listarMisActividades } from '../../services/actividadService';
import { crearInscripcion } from '../../services/inscripcionService'; 
import FormularioActividad from '../../components/FormularioActividad'; 
import DetalleActividadModal from '../../components/DetalleActividadModal';
import { useAuth } from '../../context/AuthContext';
import { 
  esAdministrador, 
  esSecretaria,
  esResponsable, 
  esDocente,
  esEstudiante,
  esEgresado 
} from '../../services/authService';

function PaginaActividades() {
  const [actividades, setActividades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [recargar, setRecargar] = useState(0); 
  
  const [showFormModal, setShowFormModal] = useState(false);
  const [idActividadEditar, setIdActividadEditar] = useState(null);

  const [showDetalleModal, setShowDetalleModal] = useState(false);
  const [idActividadDetalle, setIdActividadDetalle] = useState(null);

  const { usuario } = useAuth();
  
  const esAdmin = esAdministrador();
  const esSecre = esSecretaria();
  const esResp = esResponsable() || esDocente(); 
  const esEstud = esEstudiante() || esEgresado(); 
  
  // <-- ¡ESTA ES LA LÍNEA DE DEBUG QUE AÑADIMOS!
  console.log("DEBUG ROLES PaginaActividades:", { 
    esEstud_calculado: esEstud, 
    esEstudiante: esEstudiante(), 
    esEgresado: esEgresado() 
  });

  const puedeGestionar = esAdmin || esSecre || esResp;

  useEffect(() => {
    async function cargarActividades() {
      if (actividades.length === 0) {
        setCargando(true);
      }
      setError(null);
      try {
        let data;
        if (esResp) {
          data = await listarMisActividades();
        } else {
          data = await listarActividades();
        }
        setActividades(data); 
      } catch (err) {
        setError('No se pudieron cargar las actividades.');
        console.error(err);
      } finally {
        setCargando(false);
      }
    }
    
    cargarActividades();
  }, [recargar, esResp]); 


  const handleMostrarModalCrear = () => {
    // ... (resto del código sin cambios)
    setIdActividadEditar(null);
    setShowFormModal(true);
  };
  
  const handleMostrarModalEditar = (id) => {
    setIdActividadEditar(id); 
    setShowFormModal(true);
  };

  const handleCerrarFormModal = () => {
    setShowFormModal(false);
  };

  const handleDatosGuardados = () => {
    handleCerrarFormModal();
    setRecargar(prev => prev + 1);
  };

  const handleMostrarDetalleModal = (id) => {
    setIdActividadDetalle(id);
    setShowDetalleModal(true);
  };

  const handleCerrarDetalleModal = () => {
    setShowDetalleModal(false);
    setIdActividadDetalle(null);
  };
  
  const handleEliminar = async (id) => {
    const confirmar = window.confirm("¿Estás seguro de que deseas eliminar esta actividad? Esta acción no se puede deshacer.");
    
    if (confirmar) {
      try {
        setError(null); 
        await eliminarActividad(id); 
        setRecargar(prev => prev + 1); 
      } catch (err) {
        setError("Error al eliminar la actividad.");
        console.error(err);
      }
    }
  };

  const handleInscribir = async (idActividad) => {
    if (!usuario || !usuario.id) {
      setError("No se pudo identificar al usuario. Intente iniciar sesión de nuevo.");
      return;
    }
    
    const confirmar = window.confirm("¿Confirmas tu inscripción a esta actividad?");
    if (!confirmar) return;

    try {
      const datosInscripcion = {
        actividad_id: idActividad,
        usuario_id: usuario.id,
        estado: 'Pendiente' 
      };
      
      await crearInscripcion(datosInscripcion);
      alert("¡Inscripción exitosa! Puedes verla en 'Mis Inscripciones'.");
      
    } catch (err) {
      if (err.response && err.response.status === 409) {
         setError("Ya estás inscrito en esta actividad.");
      } else {
         setError("Error al inscribir. Inténtalo de nuevo.");
      }
      console.error(err);
    }
  };

  const renderizarEstado = (estado) => {
    switch (estado) {
      case 'Activa':
        return <Badge bg="success" className="badge-active">Activa</Badge>;
      case 'Próxima':
        return <Badge bg="warning" className="badge-upcoming">Próxima</Badge>;
      case 'Finalizada':
        return <Badge bg="secondary" className="badge-completed">Finalizada</Badge>;
      case 'Cancelada':
        return <Badge bg="danger" className="badge-canceled">Cancelada</Badge>;
      default:
        return <Badge bg="light" text="dark">{estado}</Badge>;
    }
  };

  const renderContenido = () => {
    if (cargando) { 
      return (
        <div className="page-container text-center">
          <Spinner animation="border" />
          <p>Cargando actividades...</p>
        </div>
      );
    }

    return (
      <div className="table-container">
        <Table className="data-table" striped bordered hover responsive>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Programa</th>
              <th>Tipo</th>
              <th>Fechas</th>
              <th>Responsable</th>
              <th>Cupos</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {actividades.length > 0 ? (
              actividades.map((actividad) => (
              <tr key={actividad.id}>
                <td>{actividad.nombre}</td>
                <td>{actividad.programa_nombre}</td>
                <td>{actividad.tipo_actividad_nombre}</td>
                <td>
                  <div className="date-range">
                    <span>{actividad.fecha_inicio}</span>
                    <span>{actividad.fecha_fin}</span>
                  </div>
                </td>
                <td>{actividad.responsable_nombre}</td>
                <td>
                  <div className="progress-container">
                    <span>{actividad.cupo_maximo}</span>
                  </div>
                </td>
                <td>{renderizarEstado(actividad.estado)}</td>
                
                <td>
                  <div className="action-buttons">
                    
                    <Button 
                      variant="light" 
                      size="sm" 
                      className="btn-action btn-view" 
                      title="Ver detalle"
                      onClick={() => handleMostrarDetalleModal(actividad.id)}
                    >
                      <FaEye />
                    </Button>
                    
                    {puedeGestionar && (
                      <> 
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="btn-action btn-edit" 
                          title="Editar"
                          onClick={() => handleMostrarModalEditar(actividad.id)}
                        >
                          <FaEdit />
                        </Button>

                        <Button variant="light" size="sm" className="btn-action btn-users" title="Inscritos">
                          <FaUsers />
                        </Button>
                        <Button variant="light" size="sm" className="btn-action btn-attendance" title="Asistencia">
                          <FaUserCheck />
                        </Button>
                        
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="btn-action btn-delete" 
                          title="Eliminar"
                          onClick={() => handleEliminar(actividad.id)}
                        >
                          <FaTrash />
                        </Button>
                      </>
                    )}

                    {esEstud && ( 
                      <Button 
                        variant="primary" 
                        size="sm" 
                        className="btn-action btn-enroll" 
                        title="Inscribirme"
                        onClick={() => handleInscribir(actividad.id)}
                      >
                        <FaUserPlus /> 
                      </Button>
                    )}

                  </div>
                </td>
                
              </tr>
            ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center text-muted">
                  No se encontraron actividades.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>
    );
  }

  return (
    <div className="page-container">
      
      {puedeGestionar && (
        <div className="mb-3 d-flex justify-content-end">
          <Button variant="primary" onClick={handleMostrarModalCrear}>
            <FaPlus /> Nueva Actividad
          </Button>
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {renderContenido()}

      {showFormModal && (
        <FormularioActividad 
          show={showFormModal}
          onHide={handleCerrarFormModal}
          onActividadCreada={handleDatosGuardados}
          onActividadActualizada={handleDatosGuardados}
          actividadIdParaEditar={idActividadEditar}
        />
      )}

      {showDetalleModal && (
        <DetalleActividadModal
          show={showDetalleModal}
          onHide={handleCerrarDetalleModal}
          actividadId={idActividadDetalle}
        />
      )}

    </div>
  );
}

export default PaginaActividades;