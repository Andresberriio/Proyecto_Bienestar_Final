import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Form, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { registrarUsuarioPublico } from '../../services/usuarioService'; 
import { 
  listarProgramasAcademicos, 
  listarTiposDocumento,
  listarDepartamentos,
  listarMunicipiosPorDepartamento,
  listarEtnias,
  listarGeneros
} from '../../services/catalogosService'; 

function PaginaRegistro() {
  const navigate = useNavigate();
  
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
    fecha_nacimiento: '',
    sexo: '', 
    tipo_documento: '',
    departamento: '', 
    municipio: '',
    programa_academico: '',
    etnia: '',
  };
  
  const [formData, setFormData] = useState(estadoInicialForm);
  const [cargandoCatalogos, setCargandoCatalogos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [registroExitoso, setRegistroExitoso] = useState(false);

  useEffect(() => {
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
  }, []); 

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
    const { name, value } = e.target;
    
    setFormData({
      ...formData,
      [name]: value === '' ? null : value, 
    });
    
    if (name === 'departamento') {
      setFormData(prev => ({ ...prev, municipio: null }));
      setMunicipios([]); 
      
      const deptoSeleccionado = departamentos.find(d => d.nombre === value);
      if (deptoSeleccionado) {
        cargarMunicipios(deptoSeleccionado.id);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setEnviando(true);
    setError(null);
    setRegistroExitoso(false);

    if (!formData.clave) {
        setError("La contraseña es obligatoria.");
        setEnviando(false);
        return;
    }
    if (!formData.tipo_documento || !formData.identificacion) {
        setError("Documento y número de identificación son obligatorios.");
        setEnviando(false);
        return;
    }

    try {
      await registrarUsuarioPublico(formData); 
      setRegistroExitoso(true);
      
      setTimeout(() => {
        navigate('/iniciar-sesion');
      }, 3000);
      
    } catch (err) {
      let errorMsg = 'Error al intentar registrar el usuario.';
      if (err.response && err.response.data && err.response.data.detail) {
          errorMsg = err.response.data.detail;
      }
      setError(errorMsg);
      console.error(err);
    } finally {
      setEnviando(false);
    }
  };
  

  return (
    <div className="login-page">
      <div className="login-container" style={{ maxWidth: '800px', padding: '30px' }}>
        <div className="login-header">
          <i className="fas fa-user-plus fa-3x m-color"></i>
          <h1>Registro de Nuevo Usuario</h1>
          <p>Completa la información para crear tu cuenta de estudiante.</p>
        </div>
        
        {(cargandoCatalogos) ? (
            <div className="text-center"><Spinner animation="border" /></div>
        ) : (
          <Form onSubmit={handleSubmit}>
            {error && <Alert variant="danger">{error}</Alert>}
            {registroExitoso && <Alert variant="success">¡Registro exitoso! Serás redirigido para iniciar sesión.</Alert>}

            <h5 className="mb-3">Información de Acceso y Personal</h5>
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
                <Form.Group className="form-group" controlId="formEmail">
                  <Form.Label>Correo Electrónico:</Form.Label>
                  <Form.Control type="email" name="correo_electronico" value={formData.correo_electronico || ''} onChange={handleChange} required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="form-group" controlId="formClave">
                  <Form.Label>Contraseña:</Form.Label>
                  <Form.Control type="password" name="clave" value={formData.clave} onChange={handleChange} required />
                </Form.Group>
              </Col>
            </Row>

            <hr />
            <h5 className="mb-3">Información Académica y Residencia</h5>
            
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
                <Form.Group className="form-group" controlId="formFechaNacimiento">
                  <Form.Label>Fecha de Nacimiento:</Form.Label>
                  <Form.Control type="date" name="fecha_nacimiento" value={formData.fecha_nacimiento || ''} onChange={handleChange} />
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

            <div className="text-center mt-4">
              <Button variant="primary" type="submit" disabled={enviando || registroExitoso}>
                {enviando ? (
                  <Spinner as="span" animation="border" size="sm" />
                ) : (
                  <i className="fas fa-user-plus"></i>
                )}
                {enviando ? ' Registrando...' : ' Crear Cuenta'}
              </Button>
              <Button variant="link" onClick={() => navigate('/iniciar-sesion')} disabled={enviando || registroExitoso}>
                Volver a Iniciar Sesión
              </Button>
            </div>
          </Form>
        )}
      </div>
    </div>
  );
}

export default PaginaRegistro;