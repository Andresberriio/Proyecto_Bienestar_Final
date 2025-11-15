import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Spinner, Alert, ListGroup, Badge } from 'react-bootstrap';
import { FaChevronLeft, FaDumbbell } from 'react-icons/fa6'; 
import { listarMisActividades } from '../../services/actividadService';
import PestanaEntrenamientos from '../../components/PestanaEntrenamientos'; 

function PaginaEntrenamientos() {
  const [actividades, setActividades] = useState([]);
  const [actividadSeleccionada, setActividadSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function cargarMisActividades() {
      setCargando(true);
      setError(null);
      try {
        const data = await listarMisActividades();
        setActividades(data);
      } catch (err) {
        setError("No se pudieron cargar tus actividades.");
        console.error(err);
      } finally {
        setCargando(false);
      }
    }
    cargarMisActividades();
  }, []);

  const actividadesRelevantes = useMemo(() => {

    return actividades;
  }, [actividades]);

  const handleSeleccionarActividad = (actividad) => {
    setActividadSeleccionada(actividad);
  };

  const handleVolver = () => {
    setActividadSeleccionada(null);
  };

  const renderContenido = () => {
    if (cargando) {
      return (
        <div className="text-center">
          <Spinner animation="border" />
          <p>Cargando tus actividades...</p>
        </div>
      );
    }
    
    if (error) {
      return <Alert variant="danger">{error}</Alert>;
    }

    if (actividadSeleccionada) {
      return (
        <Card className="shadow-sm">
          <Card.Header>
            <Button
              variant="link"
              onClick={handleVolver}
              className="mb-2 p-0"
            >
              <FaChevronLeft /> Volver a la lista
            </Button>
            <h3>
              Gestionar Entrenamientos: {actividadSeleccionada.nombre}
            </h3>
          </Card.Header>
          <Card.Body>
            <PestanaEntrenamientos actividad={actividadSeleccionada} />
          </Card.Body>
        </Card>
      );
    }

    return (
      <Card className="shadow-sm">
        <Card.Header>
          <h3>
            <FaDumbbell className="m-color me-2" />
            Selecciona una Actividad
          </h3>
          <p className="text-muted">
            Selecciona una actividad para ver o gestionar sus sesiones de entrenamiento.
          </p>
        </Card.Header>
        <Card.Body>
          <ListGroup variant="flush">
            {actividadesRelevantes.length > 0 ? (
              actividadesRelevantes.map((act) => (
                <ListGroup.Item
                  key={act.id}
                  action
                  onClick={() => handleSeleccionarActividad(act)}
                  className="d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-bold">{act.nombre}</div>
                    <small>{act.programa_nombre}</small>
                  </div>
                  <Badge
                    bg={act.estado === 'Activa' ? 'success' : 'secondary'}
                  >
                    {act.estado}
                  </Badge>
                </ListGroup.Item>
              ))
            ) : (
              <p className="text-center text-muted">
                No tienes actividades asignadas.
              </p>
            )}
          </ListGroup>
        </Card.Body>
      </Card>
    );
  };

  return <div className="page-container">{renderContenido()}</div>;
}

export default PaginaEntrenamientos;