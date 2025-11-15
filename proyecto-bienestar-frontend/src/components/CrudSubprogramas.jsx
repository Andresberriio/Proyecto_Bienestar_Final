import React, { useState, useEffect } from 'react';
import { Table, Button, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { 
  listarSubprogramas, 
  crearSubprograma, 
  actualizarSubprograma, 
  eliminarSubprograma,
  listarProgramas 
} from '../services/catalogosService'; 

function CrudSubprogramas() {
  const [items, setItems] = useState([]);
  const [programas, setProgramas] = useState([]); 
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [recargar, setRecargar] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [itemActual, setItemActual] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '', programa_id: '' });
  const [enviando, setEnviando] = useState(false);
  const [errorModal, setErrorModal] = useState(null);

  useEffect(() => {
    async function cargarDatos() {
      setCargando(true);
      setError(null);
      try {
        const [subprogramasData, programasData] = await Promise.all([
          listarSubprogramas(),
          listarProgramas()
        ]);
        setItems(subprogramasData);
        setProgramas(programasData);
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
    setFormData({ nombre: '', descripcion: '', programa_id: '' });
    setErrorModal(null);
    setShowModal(true);
  };

  const handleMostrarModalEditar = (item) => {
    setItemActual(item);
    setFormData({ 
      nombre: item.nombre, 
      descripcion: item.descripcion || '', 
      programa_id: item.programa_id 
    });
    setErrorModal(null);
    setShowModal(true);
  };

  const handleCerrarModal = () => setShowModal(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.programa_id) {
      setErrorModal("Debe seleccionar un programa.");
      return;
    }
    
    setEnviando(true);
    setErrorModal(null);
    
    const datosParaApi = {
      ...formData,
      programa_id: parseInt(formData.programa_id)
    };

    try {
      if (itemActual) {
        await actualizarSubprograma(itemActual.id, datosParaApi);
      } else {
        await crearSubprograma(datosParaApi);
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
    if (window.confirm("¿Está seguro de eliminar este subprograma?")) {
      try {
        setError(null);
        await eliminarSubprograma(id);
        setRecargar(prev => prev + 1);
      } catch (err) {
        const msg = err.response?.data?.detail || "Error al eliminar el registro.";
        setError(msg);
      }
    }
  };

  const tituloModal = itemActual ? "Editar Subprograma" : "Nuevo Subprograma";

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4><i className="fas fa-list-ol m-color"></i> Subprogramas</h4>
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
                <th>Programa Padre</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.nombre}</td>
                  <td>{item.programa_nombre}</td>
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
            
            <Form.Group className="form-group" controlId="formProgramaPadre">
              <Form.Label>Programa Padre:</Form.Label>
              <Form.Select 
                name="programa_id" 
                value={formData.programa_id} 
                onChange={handleChange} 
                required
              >
                <option value="">Seleccione...</option>
                {programas.map(prog => (
                  <option key={prog.id} value={prog.id}>{prog.nombre}</option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="form-group" controlId="formNombre">
              <Form.Label>Nombre del Subprograma:</Form.Label>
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

export default CrudSubprogramas;