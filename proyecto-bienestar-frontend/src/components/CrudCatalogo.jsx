import React, { useState, useEffect } from 'react';
import { Table, Button, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';


function CrudCatalogo({
  titulo, 
  icono, 
  fnListar,
  fnCrear,
  fnActualizar,
  fnEliminar
}) {

  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [recargar, setRecargar] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [itemActual, setItemActual] = useState(null); 
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [enviando, setEnviando] = useState(false);
  const [errorModal, setErrorModal] = useState(null);

  useEffect(() => {
    async function cargarItems() {
      setCargando(true);
      setError(null);
      try {
        const data = await fnListar();
        setItems(data);
      } catch (err) {
        setError(`No se pudieron cargar los ${titulo.toLowerCase()}.`);
      } finally {
        setCargando(false);
      }
    }
    cargarItems();
  }, [recargar, fnListar, titulo]); 

  const handleMostrarModalCrear = () => {
    setItemActual(null);
    setFormData({ nombre: '', descripcion: '' });
    setErrorModal(null);
    setShowModal(true);
  };

  const handleMostrarModalEditar = (item) => {
    setItemActual(item);
    setFormData({ nombre: item.nombre, descripcion: item.descripcion || '' });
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
    setEnviando(true);
    setErrorModal(null);

    try {
      if (itemActual) {
        await fnActualizar(itemActual.id, formData);
      } else {
        await fnCrear(formData);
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
    if (window.confirm("¿Está seguro de eliminar este registro? Esta acción no se puede deshacer.")) {
      try {
        setError(null);
        await fnEliminar(id);
        setRecargar(prev => prev + 1); 
      } catch (err) {
        const msg = err.response?.data?.detail || "Error al eliminar el registro.";
        setError(msg);
      }
    }
  };

  const tituloModal = itemActual ? `Editar ${titulo}` : `Nuevo ${titulo}`;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4><i className={`${icono} m-color`}></i> {titulo}</h4>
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
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.nombre}</td>
                  <td>{item.descripcion}</td>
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

export default CrudCatalogo;