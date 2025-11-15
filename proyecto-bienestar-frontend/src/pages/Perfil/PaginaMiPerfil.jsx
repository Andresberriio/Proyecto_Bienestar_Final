import React, { useState } from 'react';
import { Card, Button, Form, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { FaLock } from 'react-icons/fa';
import { cliente } from '../../config/cliente'; 

function PaginaMiPerfil() {
  
  const [formData, setFormData] = useState({
    clave_actual: '',
    nueva_clave: '',
    confirmar_clave: ''
  });

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [mensajeExito, setMensajeExito] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMensajeExito(null);

    if (formData.nueva_clave.length < 5) {
      setError("La nueva contraseña debe tener al menos 5 caracteres.");
      return;
    }

    if (formData.nueva_clave !== formData.confirmar_clave) {
      setError("La nueva contraseña y la confirmación no coinciden.");
      return;
    }
    
    setEnviando(true);

    try {
      await cliente.post("/autenticacion/cambiar-clave", {
        clave_actual: formData.clave_actual,
        nueva_clave: formData.nueva_clave
      });

      setMensajeExito("¡Contraseña actualizada con éxito!");
      setFormData({ clave_actual: '', nueva_clave: '', confirmar_clave: '' });

    } catch (err) {
      let errorMsg = "Error al intentar cambiar la contraseña.";
      if (err.response && err.response.data && err.response.data.detail) {
        errorMsg = err.response.data.detail;
      }
      setError(errorMsg);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="page-container">
      <h2 className="mb-4">Mi Perfil</h2>
      
      <Row>
        <Col md={12} lg={6}>
            <Card className="shadow-sm">
                <Card.Header>
                    <h4><FaLock className="m-color me-2" /> Cambiar Contraseña</h4>
                </Card.Header>
                <Card.Body>
                    {error && <Alert variant="danger">{error}</Alert>}
                    {mensajeExito && <Alert variant="success">{mensajeExito}</Alert>}
                    
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="form-group" controlId="claveActual">
                            <Form.Label>Contraseña Actual:</Form.Label>
                            <Form.Control
                                type="password"
                                name="clave_actual"
                                value={formData.clave_actual}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>
                        
                        <Form.Group className="form-group" controlId="nuevaClave">
                            <Form.Label>Nueva Contraseña:</Form.Label>
                            <Form.Control
                                type="password"
                                name="nueva_clave"
                                value={formData.nueva_clave}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="form-group" controlId="confirmarClave">
                            <Form.Label>Confirmar Nueva Contraseña:</Form.Label>
                            <Form.Control
                                type="password"
                                name="confirmar_clave"
                                value={formData.confirmar_clave}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>

                        <Button variant="primary" type="submit" className="mt-3" disabled={enviando}>
                            {enviando ? <Spinner size="sm" /> : 'Actualizar Contraseña'}
                        </Button>
                    </Form>
                </Card.Body>
            </Card>
        </Col>
      </Row>
    </div>
  );
}

export default PaginaMiPerfil;