import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Spinner, Alert, Row, Col } from 'react-bootstrap';
import { listarInscripcionesSinConstancia } from '../services/inscripcionService';
import { generarConstancia } from '../services/constanciaService';

function FormularioConstancia({ show, onHide, onConstanciaGenerada }) {
  
  const [inscripcionId, setInscripcionId] = useState('');
  const [horas, setHoras] = useState(0);
  const [fechaEmision, setFechaEmision] = useState(new Date().toISOString().split('T')[0]);  
  const [observaciones, setObservaciones] = useState('');

  const [inscripcionesElegibles, setInscripcionesElegibles] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show) {
      const cargarInscripciones = async () => {
        setCargando(true);
        setError(null);
        try {
          const data = await listarInscripcionesSinConstancia();
          setInscripcionesElegibles(data);
        } catch (err) {
          setError("No se pudo cargar la lista de participantes elegibles.");
        } finally {
          setCargando(false);
        }
      };
      cargarInscripciones();
    }
  }, [show]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inscripcionId || horas <= 0) {
      setError("Debe seleccionar un participante e ingresar un número de horas válido.");
      return;
    }

    setEnviando(true);
    setError(null);

    try {
      const datosConstancia = {
        inscripcion_id: parseInt(inscripcionId),
        fecha_emision: fechaEmision,
        horas_certificadas: parseInt(horas),
        observaciones: observaciones
      };
      
      await generarConstancia(datosConstancia);
      
      onConstanciaGenerada(); 
      handleCerrar();

    } catch (err) {
      if (err.response && err.response.status === 409) {
         setError("Este participante ya tiene una constancia generada para esta actividad.");
      } else {
         setError("Error al generar la constancia.");
      }
      console.error(err);
    } finally {
      setEnviando(false);
    }
  };
  
  const handleCerrar = () => {
    setInscripcionId('');
    setHoras(0);
    setObservaciones('');
    setFechaEmision(new Date().toISOString().split('T')[0]);
    setError(null);
    onHide();
  };

  return (
    <Modal show={show} onHide={handleCerrar} backdrop="static" centered>
      <Modal.Header closeButton>
        <Modal.Title><i className="fas fa-file-certificate m-color"></i> Generar Constancia</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          {cargando ? (
            <div className="text-center"><Spinner animation="border" /></div>
          ) : (
            <>
              <Form.Group className="form-group" controlId="formInscripcion">
                <Form.Label><i className="fas fa-user-check m-color"></i> Participante Elegible:</Form.Label>
                <Form.Select
                  value={inscripcionId}
                  onChange={(e) => setInscripcionId(e.target.value)}
                  required
                >
                  <option value="">-- Seleccione un participante --</option>
                  {inscripcionesElegibles.map(insc => (
                    <option key={insc.id} value={insc.id}>
                      {insc.usuario_nombre} - ({insc.actividad_nombre})
                    </option>
                  ))}
                </Form.Select>
                {inscripcionesElegibles.length === 0 &&
                  <Form.Text className="text-muted">
                    No hay participantes elegibles (todos ya tienen una constancia).
                  </Form.Text>
                }
              </Form.Group>

              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formHoras">
                    <Form.Label><i className="fas fa-clock m-color"></i> Horas a Certificar:</Form.Label>
                    <Form.Control
                      type="number"
                      name="horas"
                      value={horas}
                      onChange={(e) => setHoras(e.target.value)}
                      min="1"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formFechaEmision">
                    <Form.Label><i className="fas fa-calendar-day m-color"></i> Fecha de Emisión:</Form.Label>
                    <Form.Control
                      type="date"
                      name="fechaEmision"
                      value={fechaEmision}
                      onChange={(e) => setFechaEmision(e.target.value)}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>
              
              <Form.Group className="form-group" controlId="formObservaciones">
                <Form.Label><i className="fas fa-align-left m-color"></i> Observaciones (Opcional):</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="observaciones"
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Detalles adicionales para la constancia..."
                />
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCerrar} disabled={enviando}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={cargando || enviando}>
            {enviando ? 'Generando...' : 'Generar Constancia'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default FormularioConstancia;