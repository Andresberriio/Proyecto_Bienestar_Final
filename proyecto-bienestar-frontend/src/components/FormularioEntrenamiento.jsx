import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { listarResponsables } from '../services/catalogosService'; 
import { crearEntrenamiento, obtenerEntrenamiento, actualizarEntrenamiento } from '../services/entrenamientoService';

function FormularioEntrenamiento({ show, onHide, actividadId, onEntrenamientoCreado, entrenamientoIdParaEditar, onEntrenamientoActualizado }) {
  
  const modoEdicion = entrenamientoIdParaEditar != null;

  const [responsables, setResponsables] = useState([]);
  
  const estadoInicialForm = {
    nombre: '',
    descripcion: '',
    fecha_sesion: '',
    hora_inicio: '',
    duracion_horas: 1.0,
    lugar: '',
    responsable_id: '',
    cupo_maximo: 0,
  };
  
  const [formData, setFormData] = useState(estadoInicialForm);
  
  const [cargandoCatalogos, setCargandoCatalogos] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(false); // Nuevo
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show) {
      const cargarCatalogos = async () => {
        setCargandoCatalogos(true);
        try {
          const respData = await listarResponsables();
          setResponsables(respData);
        } catch (err) {
          setError('No se pudieron cargar los datos para el formulario.');
        } finally {
          setCargandoCatalogos(false);
        }
      };
      cargarCatalogos();
    }
  }, [show]); 

  useEffect(() => {
    if (show && modoEdicion) {
      const cargarDatosEntrenamiento = async () => {
        setCargandoDatos(true);
        setError(null);
        try {
          const data = await obtenerEntrenamiento(entrenamientoIdParaEditar);
          setFormData({
            nombre: data.nombre || '',
            descripcion: data.descripcion || '',
            fecha_sesion: data.fecha_sesion || '',
            hora_inicio: data.hora_inicio || '',
            duracion_horas: data.duracion_horas || 1.0,
            lugar: data.lugar || '',
            responsable_id: data.responsable_id || '',
            cupo_maximo: data.cupo_maximo || 0,
          });
        } catch (err) {
          setError("No se pudieron cargar los datos del entrenamiento.");
        } finally {
          setCargandoDatos(false);
        }
      };
      cargarDatosEntrenamiento();
    }
  }, [show, modoEdicion, entrenamientoIdParaEditar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setEnviando(true);
    setError(null);

    const datosCompletos = {
      ...formData,
      actividad_id: actividadId 
    };

    try {
      if (modoEdicion) {
        await actualizarEntrenamiento(entrenamientoIdParaEditar, datosCompletos);
        onEntrenamientoActualizado(); 
      } else {
        await crearEntrenamiento(datosCompletos);
        onEntrenamientoCreado(); 
      }
      
      handleCerrar();
      
    } catch (err) {
      setError(modoEdicion ? 'Error al actualizar el entrenamiento.' : 'Error al crear el entrenamiento.');
      console.error(err);
    } finally {
      setEnviando(false);
    }
  };
  
  const handleCerrar = () => {
    setFormData(estadoInicialForm);
    setError(null);
    onHide();
  };

  const tituloModal = modoEdicion ? "Editar Entrenamiento" : "Nuevo Entrenamiento";
  const iconoTitulo = modoEdicion ? "fas fa-edit" : "fas fa-dumbbell";
  const textoBotonGuardar = modoEdicion ? "Guardar Cambios" : "Guardar Entrenamiento";

  return (
    <Modal show={show} onHide={handleCerrar} size="lg" backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>
          <i className={`${iconoTitulo} m-color`}></i> {tituloModal}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {(cargandoCatalogos || cargandoDatos) ? ( 
            <div className="text-center"><Spinner animation="border" /></div>
          ) : (
            <>
              {error && <Alert variant="danger">{error}</Alert>}
            
              <Form.Group className="form-group" controlId="formNombreEntrenamiento">
                <Form.Label><i className="fas fa-heading m-color"></i> Nombre del Entrenamiento:</Form.Label>
                <Form.Control
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej: Sesión de calentamiento"
                  required
                />
              </Form.Group>

              <Form.Group className="form-group" controlId="formDescEntrenamiento">
                <Form.Label><i className="fas fa-align-left m-color"></i> Descripción:</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  placeholder="Describa la sesión de entrenamiento..."
                />
              </Form.Group>

              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formFechaSesion">
                    <Form.Label><i className="fas fa-calendar-day m-color"></i> Fecha de Sesión:</Form.Label>
                    <Form.Control
                      type="date"
                      name="fecha_sesion"
                      value={formData.fecha_sesion}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formHoraInicioSesion">
                    <Form.Label><i className="fas fa-clock m-color"></i> Hora de inicio:</Form.Label>
                    <Form.Control
                      type="time"
                      name="hora_inicio"
                      value={formData.hora_inicio}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>
              
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formLugarSesion">
                    <Form.Label><i className="fas fa-map-marker-alt m-color"></i> Lugar:</Form.Label>
                    <Form.Control
                      type="text"
                      name="lugar"
                      value={formData.lugar}
                      onChange={handleChange}
                      placeholder="Ej: Cancha principal"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formDuracion">
                    <Form.Label><i className="fas fa-stopwatch m-color"></i> Duración (horas):</Form.Label>
                    <Form.Control
                      type="number"
                      name="duracion_horas"
                      value={formData.duracion_horas}
                      onChange={handleChange}
                      step="0.5"
                      min="0.5"
                    />
                  </Form.Group>
                </Col>
              </Row>
              
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formResponsableSesion">
                    <Form.Label><i className="fas fa-user-tie m-color"></i> Responsable:</Form.Label>
                    <Form.Select
                      name="responsable_id"
                      value={formData.responsable_id}
                      onChange={handleChange}
                    >
                      <option value="">(Opcional) Seleccione...</option>
                      {responsables.map((resp) => (
                        <option key={resp.id} value={resp.id}>{resp.nombres} {resp.apellidos}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formCupoMaxSesion">
                    <Form.Label>Cupo Máximo:</Form.Label>
                    <Form.Control
                      type="number"
                      name="cupo_maximo"
                      value={formData.cupo_maximo}
                      onChange={handleChange}
                      min="0"
                    />
                  </Form.Group>
                </Col>
              </Row>

            </>
          )}
        </Modal.Body>
        <Modal.Footer className="form-actions"> 
          <Button variant="secondary" onClick={handleCerrar} className="cancelar" disabled={enviando}>
            <i className="fas fa-times"></i> Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={cargandoCatalogos || cargandoDatos || enviando}>
            {enviando ? (
              <>
                <Spinner as="span" animation="border" size="sm" /> Guardando...
              </>
            ) : (
              <><i className="fas fa-save"></i> {textoBotonGuardar}</>
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default FormularioEntrenamiento;