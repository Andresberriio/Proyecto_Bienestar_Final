import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { 
  listarProgramasAcademicos, 
  listarTiposDocumento,
  listarDepartamentos,
  listarMunicipiosPorDepartamento,
  listarEtnias,
  listarGeneros
} from '../services/catalogosService'; 
import { crearUsuario, obtenerUsuario, actualizarUsuario } from '../services/usuarioService';

function FormularioUsuario({ show, onHide, onUsuarioGuardado, idUsuarioParaEditar }) {
  
  const modoEdicion = idUsuarioParaEditar != null;

  const [programasAcademicos, setProgramasAcademicos] = useState([]);
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [etnias, setEtnias] = useState([]);
  const [generos, setGeneros] = useState([]); 
  const [cargandoMunicipios, setCargandoMunicipios] = useState(false);

  const estadoInicialForm = {
    identificacion: '',
    nombres: '',
    apellidos: '',
    correo_electronico: '',
    clave: '', 
    telefono: '',
    direccion: '',
    fecha_nacimiento: '',
    sexo: '', 
    telefono_emergencia: '',
    tipo_documento: '',
    departamento: '', 
    municipio: '',
    programa_academico: '',
    etnia: '',
    estado: true, 
  };
  
  const [formData, setFormData] = useState(estadoInicialForm);
  const [cargandoCatalogos, setCargandoCatalogos] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    if (show) {
      const cargarCatalogos = async () => {
        setCargandoCatalogos(true);
        try {
          const [progData, docData, depData, etniaData, generoData] = await Promise.all([
            listarProgramasAcademicos(),
            listarTiposDocumento(),
            listarDepartamentos(),
            listarEtnias(),
            listarGeneros() 
          ]);
          setProgramasAcademicos(progData);
          setTiposDocumento(docData);
          setDepartamentos(depData);
          setEtnias(etniaData);
          setGeneros(generoData); 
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
      const cargarDatosUsuario = async () => {
        setCargandoDatos(true);
        setError(null);
        try {
          const data = await obtenerUsuario(idUsuarioParaEditar);
          const datosFormulario = {};
          for (const key in estadoInicialForm) {
            if (data[key] !== null && data[key] !== undefined) {
              datosFormulario[key] = data[key];
            } else {
              datosFormulario[key] = '';
            }
          }
          datosFormulario.clave = '';
          setFormData(datosFormulario);
          
          if (data.departamento) {
            const depto = departamentos.find(d => d.nombre === data.departamento);
            if (depto) {
              cargarMunicipios(depto.id);
            }
          }

        } catch (err) {
          setError("No se pudieron cargar los datos del usuario.");
        } finally {
          setCargandoDatos(false);
        }
      };
      if (departamentos.length > 0) {
        cargarDatosUsuario();
      }
    }
  }, [show, modoEdicion, idUsuarioParaEditar, departamentos]);

  const cargarMunicipios = async (idDepto) => {
    if (!idDepto) {
      setMunicipios([]);
      return;
    }
    setCargandoMunicipios(true);
    try {
      const data = await listarMunicipiosPorDepartamento(idDepto);
      setMunicipios(data);
    } catch (err) {
      setError("Error al cargar municipios.");
    } finally {
      setCargandoMunicipios(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const valor = type === 'checkbox' ? checked : value;
    
    setFormData({
      ...formData,
      [name]: valor,
    });
    
    if (name === 'departamento') {
      setFormData(prev => ({ ...prev, municipio: '' }));
      setMunicipios([]); 
      
      const deptoSeleccionado = departamentos.find(d => d.nombre === valor);
      if (deptoSeleccionado) {
        cargarMunicipios(deptoSeleccionado.id);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setEnviando(true);
    setError(null);

    const datosParaEnviar = { ...formData };
    for (const key in datosParaEnviar) {
      if (datosParaEnviar[key] === '') {
        datosParaEnviar[key] = null;
      }
    }

    try {
      if (modoEdicion) {
        delete datosParaEnviar.clave;
        await actualizarUsuario(idUsuarioParaEditar, datosParaEnviar);
      } else {
        if (!datosParaEnviar.clave) {
          setError("La contraseña es obligatoria.");
          setEnviando(false);
          return;
        }
        await crearUsuario(datosParaEnviar);
      }
      onUsuarioGuardado(); 
      handleCerrar();
      
    } catch (err) {
      let errorMsg = 'Error al guardar el usuario.';
      if (err.response && err.response.data && err.response.data.detail) {
          if (Array.isArray(err.response.data.detail)) {
              const primerError = err.response.data.detail[0];
              errorMsg = `${primerError.msg} (Campo: ${primerError.loc[1]})`;
          } else {
              errorMsg = err.response.data.detail;
          }
      }
      setError(errorMsg);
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

  const tituloModal = modoEdicion ? "Editar Usuario" : "Crear Nuevo Usuario";
  const textoBotonGuardar = modoEdicion ? "Guardar Cambios" : "Crear Usuario";

  return (
    <Modal show={show} onHide={handleCerrar} size="lg" backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="fas fa-user-plus m-color"></i> {tituloModal}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {(cargandoCatalogos || cargandoDatos) ? (
            <div className="text-center"><Spinner animation="border" /></div>
          ) : (
            <>
              {error && <Alert variant="danger">{error}</Alert>}
            
              
              <h5 className="mb-3">Información Personal y de Acceso</h5>
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formTipoDoc">
                    <Form.Label>Tipo de Documento:</Form.Label>
                    <Form.Select name="tipo_documento" value={formData.tipo_documento || ''} onChange={handleChange} required>
                      <option value="">Seleccione...</option>
                      {tiposDocumento.map(doc => (
                        <option key={doc.id} value={doc.nombre}>
                          {doc.nombre}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formIdentificacion">
                    <Form.Label>Identificación:</Form.Label>
                    <Form.Control type="text" name="identificacion" value={formData.identificacion || ''} onChange={handleChange} required />
                  </Form.Group>
                </Col>
              </Row>
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formNombres">
                    <Form.Label>Nombres:</Form.Label>
                    <Form.Control type="text" name="nombres" value={formData.nombres || ''} onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formApellidos">
                    <Form.Label>Apellidos:</Form.Label>
                    <Form.Control type="text" name="apellidos" value={formData.apellidos || ''} onChange={handleChange} required />
                  </Form.Group>
                </Col>
              </Row>
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formEmail">
                    <Form.Label>Correo Electrónico:</Form.Label>
                    <Form.Control type="email" name="correo_electronico" value={formData.correo_electronico || ''} onChange={handleChange} required />
                  </Form.Group>
                </Col>
                {!modoEdicion ? (
                  <Col md={6}>
                    <Form.Group className="form-group" controlId="formClave">
                      <Form.Label>Contraseña:</Form.Label>
                      <Form.Control type="password" name="clave" value={formData.clave} onChange={handleChange} required={!modoEdicion} />
                    </Form.Group>
                  </Col>
                ) : (
                  <Col md={6}>
                    <Form.Group className="form-group" controlId="formEstado">
                      <Form.Label>Estado del Usuario:</Form.Label>
                      <Form.Check 
                        type="switch"
                        id="estado-switch"
                        name="estado"
                        label={formData.estado ? "Activo" : "Inactivo"}
                        checked={formData.estado}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>
                )}
              </Row>

              <hr />
              <h5 className="mb-3">Información Adicional (Opcional)</h5>
              
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formTelefono">
                    <Form.Label>Teléfono:</Form.Label>
                    <Form.Control type="tel" name="telefono" value={formData.telefono || ''} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formSexo">
                    <Form.Label>Género:</Form.Label>
                    <Form.Select name="sexo" value={formData.sexo || ''} onChange={handleChange}>
                      <option value="">Seleccione...</option>
                      {generos.map(g => (
                        <option key={g.id} value={g.nombre}>{g.nombre}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              
              <Row className="form-row">
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formFechaNacimiento">
                    <Form.Label>Fecha de Nacimiento:</Form.Label>
                    <Form.Control type="date" name="fecha_nacimiento" value={formData.fecha_nacimiento || ''} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formTelefonoEmergencia">
                    <Form.Label>Teléfono de Emergencia:</Form.Label>
                    <Form.Control type="tel" name="telefono_emergencia" value={formData.telefono_emergencia || ''} onChange={handleChange} />
                  </Form.Group>
                </Col>
              </Row>
              <Row className="form-row">
                 <Col md={6}>
                  <Form.Group className="form-group" controlId="formDepartamento">
                    <Form.Label>Departamento:</Form.Label>
                    <Form.Select 
                      name="departamento" 
                      value={formData.departamento || ''} 
                      onChange={handleChange}
                    >
                      <option value="">Seleccione...</option>
                      {departamentos.map(d => (
                        <option key={d.id} value={d.nombre}>{d.nombre}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formMunicipio">
                    <Form.Label>Municipio:</Form.Label>
                    <Form.Select 
                      name="municipio" 
                      value={formData.municipio || ''} 
                      onChange={handleChange}
                      disabled={!formData.departamento || cargandoMunicipios} 
                    >
                      <option value="">(Seleccione un departamento)</option>
                      {municipios.map(m => (
                        <option key={m.id} value={m.nombre}>{m.nombre}</option>
                      ))}
                    </Form.Select>
                    {cargandoMunicipios && <Spinner size="sm" />}
                  </Form.Group>
                </Col>
              </Row>

              <Row className="form-row">
                 <Col md={6}>
                  <Form.Group className="form-group" controlId="formProgramaAcademico">
                    <Form.Label>Programa Académico:</Form.Label>
                    <Form.Select name="programa_academico" value={formData.programa_academico || ''} onChange={handleChange}>
                      <option value="">Seleccione...</option>
                      {programasAcademicos.map((p) => (
                        <option key={p.id} value={p.nombre}>{p.nombre}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="form-group" controlId="formEtnia">
                    <Form.Label>Etnia:</Form.Label>
                    <Form.Select name="etnia" value={formData.etnia || ''} onChange={handleChange}>
                       <option value="">Seleccione...</option>
                       {etnias.map(etnia => (
                         <option key={etnia.id} value={etnia.nombre}>{etnia.nombre}</option>
                       ))}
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

export default FormularioUsuario;