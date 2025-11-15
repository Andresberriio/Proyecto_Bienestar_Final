import React, { useState, useEffect } from 'react';
import { Card, Form, Row, Col, Button, Spinner, Alert, Table, Badge } from 'react-bootstrap';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { FaDownload } from 'react-icons/fa'; 

import { 
  generarReporteActividades, 
  getReportePorEstado,
  descargarReporteActividadesPDF 
} from '../../services/reporteService';
import { listarProgramas, listarTiposActividad } from '../../services/catalogosService';

const COLORS = {
  'Finalizada': '#6c757d', 
  'Activa': '#28a745',     
  'Próxima': '#ffc107',    
  'Cancelada': '#dc3545', 
};

function PaginaReportes() {
  const [filtros, setFiltros] = useState({
    fecha_inicio: '',
    fecha_fin: '',
    programa_id: '',
    tipo_actividad_id: '',
    estado: ''
  });
  
  const [programas, setProgramas] = useState([]);
  const [tiposActividad, setTiposActividad] = useState([]);
  
  const [reporteData, setReporteData] = useState([]);
  const [pieChartData, setPieChartData] = useState([]);
  
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [cargandoReporte, setCargandoReporte] = useState(false);
  const [descargando, setDescargando] = useState(false); 
  const [error, setError] = useState(null);

  useEffect(() => {
    async function cargarDatosIniciales() {
      try {
        setCargandoCatalogos(true);
        const [progData, tiposData, pieData] = await Promise.all([
          listarProgramas(),
          listarTiposActividad(),
          getReportePorEstado() 
        ]);
        setProgramas(progData);
        setTiposActividad(tiposData);
        setPieChartData(pieData); 
      } catch (err) {
        setError("No se pudieron cargar los filtros o el gráfico.");
      } finally {
        setCargandoCatalogos(false);
      }
    }
    cargarDatosIniciales();
  }, []); 

  const handleChangeFiltro = (e) => {
    const { name, value } = e.target;
    setFiltros({
      ...filtros,
      [name]: value
    });
  };

  const getFiltrosLimpios = () => {
    const filtrosLimpios = { ...filtros };
    for (const key in filtrosLimpios) {
      if (filtrosLimpios[key] === '') {
        filtrosLimpios[key] = null;
      }
    }
    return filtrosLimpios;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargandoReporte(true);
    setError(null);
    setReporteData([]);
    
    const filtrosLimpios = getFiltrosLimpios();

    try {
      const data = await generarReporteActividades(filtrosLimpios); 
      setReporteData(data);
      if (data.length === 0) {
        setError("No se encontraron resultados para los filtros seleccionados.");
      }
    } catch (err) {
      setError("Error al generar el reporte.");
      console.error(err);
    } finally {
      setCargandoReporte(false);
    }
  };

  const handleDescargarPDF = async () => {
    setDescargando(true);
    setError(null);
    const filtrosLimpios = getFiltrosLimpios();

    try {
      const blob = await descargarReporteActividadesPDF(filtrosLimpios);
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'reporte_actividades.pdf');
      document.body.appendChild(link);
      link.click();
      
      link.remove();
      URL.revokeObjectURL(url);

    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError("No se encontraron datos para generar el PDF con esos filtros.");
      } else {
        setError("Error al descargar el PDF.");
      }
      console.error(err);
    } finally {
      setDescargando(false);
    }
  };

  const handleLimpiarFiltros = () => {
    setFiltros({
      fecha_inicio: '',
      fecha_fin: '',
      programa_id: '',
      tipo_actividad_id: '',
      estado: ''
    });
    setReporteData([]);
    setError(null);
  };
  
  const renderizarEstado = (estado) => {
    switch (estado) {
      case 'Activa':
        return <Badge bg="success" className="badge-active">{estado}</Badge>;
      case 'Próxima':
        return <Badge bg="warning" className="badge-upcoming">{estado}</Badge>;
      case 'Finalizada':
        return <Badge bg="secondary" className="badge-completed">{estado}</Badge>;
      case 'Cancelada':
        return <Badge bg="danger" className="badge-canceled">{estado}</Badge>;
      default:
        return <Badge bg="light" text="dark">{estado}</Badge>;
    }
  };

  return (
    <div className="page-container">
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Card.Title>
            <h4><i className="fas fa-filter m-color"></i> Filtros del Reporte</h4>
          </Card.Title>
          {cargandoCatalogos ? (
            <div className="text-center"><Spinner animation="border" /></div>
          ) : (
            <Form onSubmit={handleSubmit}>
              <Row className="filter-row">
                <Col md={4}>
                  <Form.Group className="form-group" controlId="filtroFechaInicio">
                    <Form.Label>Fecha Desde:</Form.Label>
                    <Form.Control 
                      type="date" 
                      name="fecha_inicio" 
                      value={filtros.fecha_inicio} 
                      onChange={handleChangeFiltro}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="form-group" controlId="filtroFechaFin">
                    <Form.Label>Fecha Hasta:</Form.Label>
                    <Form.Control 
                      type="date" 
                      name="fecha_fin" 
                      value={filtros.fecha_fin} 
                      onChange={handleChangeFiltro}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="form-group" controlId="filtroEstado">
                    <Form.Label>Estado:</Form.Label>
                    <Form.Select name="estado" value={filtros.estado} onChange={handleChangeFiltro}>
                      <option value="">Todos</option>
                      <option value="Próxima">Próxima</option>
                      <option value="Activa">Activa</option>
                      <option value="Finalizada">Finalizada</option>
                      <option value="Cancelada">Cancelada</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Row className="filter-row mt-3">
                <Col md={4}>
                  <Form.Group className="form-group" controlId="filtroPrograma">
                    <Form.Label>Programa:</Form.Label>
                    <Form.Select name="programa_id" value={filtros.programa_id} onChange={handleChangeFiltro}>
                      <option value="">Todos</option>
                      {programas.map(p => (
                        <option key={p.id} value={p.id}>{p.nombre}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="form-group" controlId="filtroTipo">
                    <Form.Label>Tipo de Actividad:</Form.Label>
                    <Form.Select name="tipo_actividad_id" value={filtros.tipo_actividad_id} onChange={handleChangeFiltro}>
                      <option value="">Todos</option>
                      {tiposActividad.map(t => (
                        <option key={t.id} value={t.id}>{t.nombre}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              
              <div className="filter-actions mt-4 text-end">
                <Button variant="link" onClick={handleLimpiarFiltros}>
                  <i className="fas fa-undo"></i> Limpiar
                </Button>
                
                <Button 
                  variant="danger" 
                  className="me-2"
                  onClick={handleDescargarPDF} 
                  disabled={descargando}
                >
                  {descargando ? <Spinner size="sm" /> : <FaDownload />}
                  {descargando ? ' Descargando...' : ' PDF'}
                </Button>
                
                <Button variant="primary" type="submit" disabled={cargandoReporte}>
                  {cargandoReporte ? <Spinner size="sm" /> : <i className="fas fa-search"></i>}
                  {cargandoReporte ? ' Generando...' : ' Generar Reporte'}
                </Button>
              </div>
            </Form>
          )}
        </Card.Body>
      </Card>

      <Row>
        <Col lg={8} className="mb-3">
          <Card className="shadow-sm">
            <Card.Header>
              <h3><i className="fas fa-table m-color"></i> Resultados del Reporte</h3>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="warning" onClose={() => setError(null)} dismissible>{error}</Alert>}
              
              <div className="table-container">
                <Table className="data-table" striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Actividad</th>
                      <th>Programa</th>
                      <th>Fecha Inicio</th>
                      <th>Estado</th>
                      <th>Responsable</th>
                      <th>Total Inscritos</th>
                      <th>Total Asistentes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cargandoReporte ? (
                      <tr>
                        <td colSpan="7" className="text-center"><Spinner animation="border" /></td>
                      </tr>
                    ) : (
                      reporteData.length > 0 ? (
                        reporteData.map(item => (
                          <tr key={item.id}>
                            <td>{item.nombre}</td>
                            <td>{item.programa_nombre || 'N/A'}</td>
                            <td>{item.fecha_inicio}</td>
                            <td>{renderizarEstado(item.estado)}</td>
                            <td>{item.responsable_nombre || 'N/A'}</td>
                            <td>{item.total_inscritos}</td>
                            <td>{item.total_asistentes}</td>
                          </tr>
                        ))
                      ) : (
                        !error && <tr><td colSpan="7" className="text-center text-muted">Genere un reporte para ver los resultados.</td></tr>
                      )
                    )}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4} className="mb-3">
          <Card className="shadow-sm">
            <Card.Header>
              <h3><i className="fas fa-chart-pie m-color"></i> Actividades por Estado</h3>
            </Card.Header>
            <Card.Body style={{ height: '400px' }}>
              {cargandoCatalogos ? (
                <div className="text-center"><Spinner animation="border" /></div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      dataKey="total"
                      nameKey="estado"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.estado] || '#8884d8'} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default PaginaReportes;