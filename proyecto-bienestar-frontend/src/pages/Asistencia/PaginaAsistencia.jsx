import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Spinner, Alert, ListGroup, Badge } from 'react-bootstrap';
import { FaChevronLeft, FaListCheck } from 'react-icons/fa6';
import { listarMisActividades } from '../../services/actividadService';
import PestanaAsistencia from '../../components/PestanaAsistencia';

function PaginaAsistencia() {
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

  const actividadesParaAsistencia = useMemo(() => {
    return actividades.filter(
      (act) => act.estado === 'Activa' || act.estado === 'Próxima'
    );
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
              Registrar Asistencia: {actividadSeleccionada.nombre}
            </h3>
          </Card.Header>
          <Card.Body>
            <PestanaAsistencia actividad={actividadSeleccionada} />
          </Card.Body>
        </Card>
      );
    }

    return (
      <Card className="shadow-sm">
        <Card.Header>
          <h3>
            <FaListCheck className="m-color me-2" />
            Selecciona una Actividad
          </h3>
          <p className="text-muted">
            Aquí aparecen las actividades "Activas" y "Próximas" que tienes asignadas.
          </p>
        </Card.Header>
        <Card.Body>
          <ListGroup variant="flush">
            {actividadesParaAsistencia.length > 0 ? (
              actividadesParaAsistencia.map((act) => (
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
                    bg={act.estado === 'Activa' ? 'success' : 'warning'}
                  >
                    {act.estado}
                  </Badge>
                </ListGroup.Item>
              ))
            ) : (
              <p className="text-center text-muted">
                No tienes actividades activas o próximas para registrar asistencia.
              </p>
            )}
          </ListGroup>
        </Card.Body>
      </Card>
    );
  };

  return <div className="page-container">{renderContenido()}</div>;
}

export default PaginaAsistencia;