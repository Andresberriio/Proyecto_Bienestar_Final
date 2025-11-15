import React, { useState, useEffect, useMemo } from 'react';
import { Button, Spinner, Alert, Table, Form } from 'react-bootstrap';
import { getAsistenciaPorDia, registrarAsistencia } from '../services/asistenciaService';

function getFechasSesion(fechaInicioStr, fechaFinStr) {
  const fechas = [];
  const fechaInicio = new Date(fechaInicioStr + 'T00:00:00'); 
  const fechaFin = new Date(fechaFinStr + 'T00:00:00');
  
  let fechaActual = new Date(fechaInicio);

  while (fechaActual <= fechaFin) {
    fechas.push(fechaActual.toISOString().split('T')[0]); 
    fechaActual.setDate(fechaActual.getDate() + 1);
  }
  return fechas;
}

function PestanaAsistencia({ actividad }) {
  const [fechasSesion, setFechasSesion] = useState([]);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(null);
  const [listaAsistencia, setListaAsistencia] = useState([]);
  
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (actividad && actividad.fecha_inicio && actividad.fecha_fin) {
      const fechas = getFechasSesion(actividad.fecha_inicio, actividad.fecha_fin);
      setFechasSesion(fechas);
      if (fechas.length > 0) {
        setFechaSeleccionada(fechas[0]);
      }
    }
  }, [actividad]);

  useEffect(() => {
    if (fechaSeleccionada && actividad.id) {
      const cargarAsistencia = async () => {
        setCargando(true);
        setError(null);
        try {
          const data = await getAsistenciaPorDia(actividad.id, fechaSeleccionada);
          setListaAsistencia(data);
        } catch (err) {
          setError("No se pudo cargar la lista de asistencia.");
          console.error(err);
        } finally {
          setCargando(false);
        }
      };
      cargarAsistencia();
    }
  }, [fechaSeleccionada, actividad.id]);

  const handleEstadoChange = (inscripcion_id, nuevoEstado) => {
    setListaAsistencia(listaActual =>
      listaActual.map(item =>
        item.inscripcion_id === inscripcion_id
          ? { ...item, estado: nuevoEstado }
          : item
      )
    );
  };
  
  const handleObservacionesChange = (inscripcion_id, nuevasObservaciones) => {
     setListaAsistencia(listaActual =>
      listaActual.map(item =>
        item.inscripcion_id === inscripcion_id
          ? { ...item, observaciones: nuevasObservaciones }
          : item
      )
    );
  };

  const handleGuardarAsistencia = async () => {
    setGuardando(true);
    setError(null);

    const datosParaApi = {
      fecha_sesion: fechaSeleccionada,
      asistencias: listaAsistencia.map(item => ({
        inscripcion_id: item.inscripcion_id,
        estado: item.estado,
        observaciones: item.observaciones || null
      }))
    };

    try {
      await registrarAsistencia(datosParaApi);
    } catch (err) {
      setError("Error al guardar los cambios.");
      console.error(err);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="attendance-container">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <div className="attendance-dates mb-3">
        {fechasSesion.length > 0 ? (
          fechasSesion.map(fecha => (
            <Button
              key={fecha}
              variant={fecha === fechaSeleccionada ? 'primary' : 'outline-secondary'}
              onClick={() => setFechaSeleccionada(fecha)}
              className="attendance-date"
            >
              <span className="date-day">{fecha}</span>
            </Button>
          ))
        ) : (
          <p>No hay fechas de sesión para esta actividad.</p>
        )}
      </div>

      {cargando ? (
        <div className="text-center"><Spinner animation="border" /></div>
      ) : (
        <>
          <Table striped bordered hover size="sm" className="attendance-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Documento</th>
                <th>Asistencia</th>
                <th>Observaciones</th>
              </tr>
            </thead>
            <tbody>
              {listaAsistencia.length > 0 ? (
                listaAsistencia.map(item => (
                  <tr key={item.inscripcion_id}>
                    <td>{item.usuario_nombre}</td>
                    <td>{item.usuario_documento}</td>
                    <td>

                      <Form.Select
                        size="sm"
                        value={item.estado}
                        onChange={(e) => handleEstadoChange(item.inscripcion_id, e.target.value)}
                      >
                        <option value="Presente">Presente</option>
                        <option value="Ausente">Ausente</option>
                        <option value="Justificado">Justificado</option>
                      </Form.Select>
                    </td>
                    <td>
                      <Form.Control
                        type="text"
                        size="sm"
                        placeholder="Observaciones..."
                        value={item.observaciones || ''}
                        onChange={(e) => handleObservacionesChange(item.inscripcion_id, e.target.value)}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center">No hay inscritos para esta actividad.</td>
                </tr>
              )}
            </tbody>
          </Table>
          
          <div className="text-end">
            <Button variant="success" onClick={handleGuardarAsistencia} disabled={guardando}>
              {guardando ? (
                <>
                  <Spinner as="span" animation="border" size="sm" /> Guardando...
                </>
              ) : (
                <><i className="fas fa-save"></i> Guardar Cambios</>
              )}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default PestanaAsistencia;