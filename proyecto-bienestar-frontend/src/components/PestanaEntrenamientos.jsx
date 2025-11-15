import React, { useState, useEffect } from 'react';
import { Button, Spinner, Alert, Table } from 'react-bootstrap';
import { listarEntrenamientos, eliminarEntrenamiento } from '../services/entrenamientoService';
import { FaEye, FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import FormularioEntrenamiento from './FormularioEntrenamiento';

function PestanaEntrenamientos({ actividad }) {
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [recargar, setRecargar] = useState(0); 
  
  const [showFormModal, setShowFormModal] = useState(false);
  const [idEntrenamientoEditar, setIdEntrenamientoEditar] = useState(null);

  useEffect(() => {
    if (actividad.id) {
      const cargarEntrenamientos = async () => {
        setCargando(true);
        setError(null);
        try {
          const data = await listarEntrenamientos(actividad.id);
          setEntrenamientos(data);
        } catch (err) {
          setError("No se pudo cargar la lista de entrenamientos.");
          console.error(err);
        } finally {
          setCargando(false);
        }
      };
      cargarEntrenamientos();
    }
  }, [actividad.id, recargar]);

  const handleMostrarModalCrear = () => {
    setIdEntrenamientoEditar(null);
    setShowFormModal(true);
  };

  const handleMostrarModalEditar = (id) => {
    setIdEntrenamientoEditar(id);
    setShowFormModal(true);
  };
  
  const handleFormularioGuardado = () => {
    setShowFormModal(false);
    setRecargar(prev => prev + 1);
  };

  const handleEliminar = async (id) => {
    const confirmar = window.confirm("¿Está seguro de eliminar esta sesión de entrenamiento?");
    if (confirmar) {
      try {
        setError(null);
        await eliminarEntrenamiento(id);
        setRecargar(prev => prev + 1);
      } catch (err) {
        setError("Error al eliminar el entrenamiento.");
        console.error(err);
      }
    }
  };

  return (
    <>
      <div className="trainings-container">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3><i className="fas fa-dumbbell m-color"></i> Entrenamientos Relacionados</h3>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={handleMostrarModalCrear}
          >
            <FaPlus /> Nuevo Entrenamiento
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}
        
        {cargando ? (
          <div className="text-center"><Spinner animation="border" /></div>
        ) : (
          <Table striped bordered hover size="sm" className="data-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Fecha</th>
                <th>Horario</th>
                <th>Lugar</th>
                <th>Responsable</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {entrenamientos.length > 0 ? (
                entrenamientos.map(e => (
                  <tr key={e.id}>
                    <td>{e.nombre}</td>
                    <td>{e.fecha_sesion}</td>
                    <td>{e.hora_inicio}</td>
                    <td>{e.lugar}</td>
                    <td>{e.responsable_nombre || 'N/A'}</td>
                    <td>
                      <Button variant="light" size="sm" className="btn-action" title="Ver (Próximamente)">
                        <FaEye />
                      </Button>
                      <Button 
                        variant="light" 
                        size="sm" 
                        className="btn-action" 
                        title="Editar"
                        onClick={() => handleMostrarModalEditar(e.id)}
                      >
                        <FaEdit />
                      </Button>
                      <Button 
                        variant="light" 
                        size="sm" 
                        className="btn-action" 
                        title="Eliminar"
                        onClick={() => handleEliminar(e.id)}
                      >
                        <FaTrash />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center">No hay entrenamientos programados.</td>
                </tr>
              )}
            </tbody>
          </Table>
        )}
      </div>

      {showFormModal && (
        <FormularioEntrenamiento
          show={showFormModal}
          onHide={() => setShowFormModal(false)}
          actividadId={actividad.id}
          onEntrenamientoCreado={handleFormularioGuardado}
          onEntrenamientoActualizado={handleFormularioGuardado}
          entrenamientoIdParaEditar={idEntrenamientoEditar}
        />
      )}
    </>
  );
}

export default PestanaEntrenamientos;