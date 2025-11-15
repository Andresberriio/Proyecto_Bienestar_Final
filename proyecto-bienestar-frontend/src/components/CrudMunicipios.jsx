import React, { useState, useEffect } from 'react';
import { Table, Button, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { 
  listarMunicipios, 
  crearMunicipio, 
  actualizarMunicipio, 
  eliminarMunicipio 
} from '../services/catalogosService';
import { listarDepartamentos } from '../services/catalogosService'; 

function CrudMunicipios() {

  const [items, setItems] = useState([]);
  const [departamentos, setDepartamentos] = useState([]); 
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [recargar, setRecargar] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [itemActual, setItemActual] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '', departamento_id: '' });
  const [enviando, setEnviando] = useState(false);
  const [errorModal, setErrorModal] = useState(null);

  useEffect(() => {
    async function cargarDatos() {
      setCargando(true);
      setError(null);
      try {
        const [municipiosData, deptosData] = await Promise.all([
          listarMunicipios(),
          listarDepartamentos()
        ]);
        setItems(municipiosData);
        setDepartamentos(deptosData);
      } catch (err) {
        setError("No se pudieron cargar los datos.");
      } finally {
        setCargando(false);
      }
    }
    cargarDatos();
  }, [recargar]); 

  const handleMostrarModalCrear = () => {
    setItemActual(null);
    setFormData({ nombre: '', descripcion: '', departamento_id: '' });
    setErrorModal(null);
    setShowModal(true);
  };

  const handleMostrarModalEditar = (item) => {
    setItemActual(item);
    setFormData({ 
      nombre: item.nombre, 
      descripcion: item.descripcion || '', 
      departamento_id: item.departamento_id 
    });
    setErrorModal(null);
    setShowModal(true);
  };

  const handleCerrarModal = () => {
    setShowModal(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.departamento_id) {
      setErrorModal("Debe seleccionar un departamento.");
      return;
    }
    
    setEnviando(true);
    setErrorModal(null);
    
    const datosParaApi = {
      ...formData,
      departamento_id: parseInt(formData.departamento_id)
    };

    try {
      if (itemActual) {
        await actualizarMunicipio(itemActual.id, datosParaApi);
      } else {
        await crearMunicipio(datosParaApi);
      }
      setRecargar(prev => prev + 1);
      handleCerrarModal();
    } catch (err) {
      const msg = err.response?.data?.detail || `Error al guardar.`;
      setErrorModal(msg);
    } finally {
      setEnviando(false);
    }
  };

  const handleEliminar = async (id) => {
    if (window.confirm("¿Está seguro de eliminar este municipio?")) {
      try {
        setError(null);
        await eliminarMunicipio(id);
        setRecargar(prev => prev + 1);
      } catch (err) {
        const msg = err.response?.data?.detail || "Error al eliminar el registro.";
        setError(msg);
      }
    }
  };

  const tituloModal = itemActual ? "Editar Municipio" : "Nuevo Municipio";

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4><i className="fas fa-city m-color"></i> Municipios</h4>
        <Button variant="primary" size="sm" onClick={handleMostrarModalCrear}>
          <FaPlus /> Agregar
        </Button>
      </div>

      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}

      {cargando ? (
        <div className="text-center"><Spinner animation="border" /></div>
      ) : (
        <div className="table-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
          <Table striped bordered hover size="sm" className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Departamento</th> 
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.nombre}</td>
                  <td>{item.departamento_nombre}</td> 
                  <td>
                    <div className="action-buttons">
                      <Button variant="light" size="sm" className="btn-action btn-edit" onClick={() => handleMostrarModalEditar(item)}>
                        <FaEdit />
                      </Button>
                      <Button variant="light" size="sm" className="btn-action btn-delete" onClick={() => handleEliminar(item.id)}>
                        <FaTrash />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center">No hay registros.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      )}

      <Modal show={showModal} onHide={handleCerrarModal} backdrop="static" centered>
        <Modal.Header closeButton>
          <Modal.Title>{tituloModal}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {errorModal && <Alert variant="danger">{errorModal}</Alert>}
            
            <Form.Group className="form-group" controlId="formDepartamento">
              <Form.Label>Departamento:</Form.Label>
              <Form.Select 
                name="departamento_id" 
                value={formData.departamento_id} 
                onChange={handleChange} 
                required
              >
                <option value="">Seleccione...</option>
                {departamentos.map(depto => (
                  <option key={depto.id} value={depto.id}>{depto.nombre}</option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="form-group" controlId="formNombre">
              <Form.Label>Nombre:</Form.Label>
              <Form.Control
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
              />
            </Form.Group>
            
            <Form.Group className="form-group" controlId="formDescripcion">
              <Form.Label>Descripción (Opcional):</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCerrarModal} disabled={enviando}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={enviando}>
              {enviando ? <Spinner size="sm" /> : 'Guardar'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}

export default CrudMunicipios;