import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { crearActividad, obtenerActividad, actualizarActividad } from '../services/actividadService';
import { 
  listarProgramas, 
  listarTiposActividad, 
  listarResponsables,
  listarSubprogramasPorPrograma 
} from '../services/catalogosService';

function FormularioActividad({ show, onHide, onActividadCreada, actividadIdParaEditar, onActividadActualizada }) {
  
  const modoEdicion = actividadIdParaEditar != null;

  const [programas, setProgramas] = useState([]);
  const [tiposActividad, setTiposActividad] = useState([]);
  const [responsables, setResponsables] = useState([]);
  const [subprogramas, setSubprogramas] = useState([]); 
  const [cargandoSubprogramas, setCargandoSubprogramas] = useState(false); 

  const estadoInicialFormulario = {
    nombre: '',
    descripcion: '',
    fecha_inicio: '',
    fecha_fin: '',
    hora_inicio: '',
    lugar: '',
    cupo_maximo: 0,
    cupo_minimo: 0,
    estado: 'Próxima',
    tipo_actividad_id: '',
    programa_id: '',
    subprograma_id: '', 
    responsable_id: '',
  };
  
  const [formData, setFormData] = useState(estadoInicialFormulario);

  const [cargandoCatalogos, setCargandoCatalogos] = useState(false);
  const [cargandoActividad, setCargandoActividad] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show) {
      const cargarCatalogos = async () => {
        setCargandoCatalogos(true);
        try {
          const [progData, tiposData, respData] = await Promise.all([
            listarProgramas(),
            listarTiposActividad(),
            listarResponsables()
          ]);
          setProgramas(progData);
          setTiposActividad(tiposData);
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
      const cargarActividad = async () => {
        setCargandoActividad(true);
        setError(null);
        try {
          const data = await obtenerActividad(actividadIdParaEditar);
          
          setFormData({
            nombre: data.nombre || '',
            descripcion: data.descripcion || '',
            fecha_inicio: data.fecha_inicio || '',
            fecha_fin: data.fecha_fin || '',
            hora_inicio: data.hora_inicio || '',
            lugar: data.lugar || '',
            cupo_maximo: data.cupo_maximo || 0,
            cupo_minimo: data.cupo_minimo || 0,
            estado: data.estado || 'Próxima',
            tipo_actividad_id: data.tipo_actividad_id || '',
            programa_id: data.programa_id || '',
            subprograma_id: data.subprograma_id || '', 
            responsable_id: data.responsable_id || '',
          });


          if (data.programa_id) {
            cargarSubprogramas(data.programa_id);
          }

        } catch (err) {
          setError('No se pudieron cargar los datos de la actividad para editar.');
        } finally {
          setCargandoActividad(false);
        }
      };
      cargarActividad();
    }
  }, [show, modoEdicion, actividadIdParaEditar]); 


  const cargarSubprogramas = async (idPrograma) => {
    if (!idPrograma) {
      setSubprogramas([]);
      return;
    }
    setCargandoSubprogramas(true);
    try {
      const data = await listarSubprogramasPorPrograma(idPrograma);
      setSubprogramas(data);
    } catch (err) {
      setError('Error al cargar subprogramas.');
    } finally {
      setCargandoSubprogramas(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    
    if (name === 'programa_id') {
      setFormData(prev => ({ ...prev, subprograma_id: '' }));
      setSubprogramas([]); 
      
      if (value) { 
        cargarSubprogramas(value);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setEnviando(true);
    setError(null);

    const datosParaApi = { ...formData };
    for (const key in datosParaApi) {
      if (datosParaApi[key] === '') {
        datosParaApi[key] = null;
      }
    }
    
    const camposId = ['tipo_actividad_id', 'programa_id', 'subprograma_id', 'responsable_id'];
    camposId.forEach(campo => {
      if (datosParaApi[campo] !== null) {
        datosParaApi[campo] = parseInt(datosParaApi[campo]);
      }
    });

    try {
      if (modoEdicion) {
        await actualizarActividad(actividadIdParaEditar, datosParaApi);
        onActividadActualizada();
      } else {
        await crearActividad(datosParaApi);
        onActividadCreada();
      }
      handleCerrar();
      
    } catch (err) {
      const msg = err.response?.data?.detail || (modoEdicion ? 'Error al actualizar.' : 'Error al crear.');
      setError(msg);
      console.error(err);
    } finally {
      setEnviando(false);
    }
  };
  
  const handleCerrar = () => {
    setFormData(estadoInicialFormulario); 
    setError(null);
    onHide(); 
  };


  const tituloModal = modoEdicion ? "Editar Actividad" : "Crear Nueva Actividad";
  const iconoTitulo = modoEdicion ? "fas fa-edit" : "fas fa-calendar-plus";
  const textoBotonGuardar = modoEdicion ? "Guardar Cambios" : "Guardar Actividad";

  const renderCargando = () => (
    <div className="text-center" style={{ padding: '50px 0' }}>
      <Spinner animation="border" />
      <p>Cargando datos...</p>
    </div>
  );

  return (
    <Modal show={show} onHide={handleCerrar} size="lg" backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>
          <i className={`${iconoTitulo} m-color`}></i> {tituloModal}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {(cargandoCatalogos || cargandoActividad) ? (
            renderCargando()
          ) : (
            <>
              {error && <Alert variant="danger">{error}</Alert>}
            
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formNombre">
                    <Form.Label><i className="fas fa-tag m-color"></i> Nombre de actividad:</Form.Label>
                    <Form.Control type="text" name="nombre" value={formData.nombre} onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formTipoActividad">
                    <Form.Label><i className="fas fa-list-alt m-color"></i> Tipo de actividad:</Form.Label>
                    <Form.Select name="tipo_actividad_id" value={formData.tipo_actividad_id || ''} onChange={handleChange} required>
                      <option value="">Seleccione...</option>
                      {tiposActividad.map((tipo) => (
                        <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="form-group" controlId="formDescripcion">
                <Form.Label><i className="fas fa-align-left m-color"></i> Descripción:</Form.Label>
                <Form.Control as="textarea" rows={3} name="descripcion" value={formData.descripcion || ''} onChange={handleChange} />
              </Form.Group>
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formFechaInicio">
                    <Form.Label><i className="fas fa-calendar-day m-color"></i> Fecha de inicio:</Form.Label>
                    <Form.Control type="date" name="fecha_inicio" value={formData.fecha_inicio || ''} onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formFechaFin">
                    <Form.Label><i className="fas fa-calendar-check m-color"></i> Fecha de fin:</Form.Label>
                    <Form.Control type="date" name="fecha_fin" value={formData.fecha_fin || ''} onChange={handleChange} required />
                  </Form.Group>
                </Col>
              </Row>
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formHoraInicio">
                    <Form.Label><i className="fas fa-clock m-color"></i> Hora de inicio:</Form.Label>
                    <Form.Control type="time" name="hora_inicio" value={formData.hora_inicio || ''} onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formLugar">
                    <Form.Label><i className="fas fa-map-marker-alt m-color"></i> Lugar:</Form.Label>
                    <Form.Control type="text" name="lugar" value={formData.lugar || ''} onChange={handleChange} required />
                  </Form.Group>
                </Col>
              </Row>
              
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formPrograma">
                    <Form.Label><i className="fas fa-list m-color"></i> Programa:</Form.Label>
                    <Form.Select 
                      name="programa_id" 
                      value={formData.programa_id || ''} 
                      onChange={handleChange} 
                      required
                    >
                      <option value="">Seleccione...</option>
                      {programas.map((prog) => (
                        <option key={prog.id} value={prog.id}>{prog.nombre}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formSubprograma">
                    <Form.Label><i className="fas fa-list-ol m-color"></i> Subprograma:</Form.Label>
                    <Form.Select 
                      name="subprograma_id" 
                      value={formData.subprograma_id || ''} 
                      onChange={handleChange}
                      disabled={!formData.programa_id || cargandoSubprogramas} 
                    >
                      <option value="">(Seleccione un programa)</option>
                      {subprogramas.map(sub => (
                        <option key={sub.id} value={sub.id}>{sub.nombre}</option>
                      ))}
                    </Form.Select>
                    {cargandoSubprogramas && <Spinner size="sm" />}
                  </Form.Group>
                </Col>
              </Row>
              
              <Row className="form-row">
                <Col md={12}>
                  <Form.Group className="form-group" controlId="formResponsable">
                    <Form.Label><i className="fas fa-user-tie m-color"></i> Responsable:</Form.Label>
                    <Form.Select name="responsable_id" value={formData.responsable_id || ''} onChange={handleChange} required>
                      <option value="">Seleccione...</option>
                      {responsables.map((resp) => (
                        <option key={resp.id} value={resp.id}>{resp.nombres} {resp.apellidos}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Row className="form-row">
                <Col md={4}>
                  <Form.Group className="form-group" controlId="formCupoMinimo">
                    <Form.Label>Cupo Mínimo:</Form.Label>
                    <Form.Control type="number" name="cupo_minimo" value={formData.cupo_minimo} onChange={handleChange} min="0" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="form-group" controlId="formCupoMaximo">
                    <Form.Label>Cupo Máximo:</Form.Label>
                    <Form.Control type="number" name="cupo_maximo" value={formData.cupo_maximo} onChange={handleChange} min="0" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="form-group" controlId="formEstado">
                    <Form.Label>Estado:</Form.Label>
                    <Form.Select name="estado" value={formData.estado} onChange={handleChange} required>
                      <option value="Próxima">Próxima</option>
                      <option value="Activa">Activa</option>
                      <option value="Finalizada">Finalizada</option>
                      <option value="Cancelada">Cancelada</option>
                    </Form.Select>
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
          <Button variant="primary" type="submit" disabled={cargandoCatalogos || cargandoActividad || enviando}>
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

export default FormularioActividad;