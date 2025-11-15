import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner, Alert, ListGroup, Badge } from 'react-bootstrap';
import { FaUsers, FaCalendarAlt, FaClipboardList, FaTasks } from 'react-icons/fa';
import { 
  BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  obtenerEstadisticas, 
  getActividadesPorPrograma, 
  getProximasActividades 
} from '../../services/dashboardService';

function StatWidget({ icono, valor, titulo, color }) {
  return (
    <Card className="widget stats-widget shadow-sm h-100">
      <Card.Body>
        <div className="d-flex align-items-center">
          <div className={`stat-icon bg-${color} me-3`}>
            {icono}
          </div>
          <div className="stat-info">
            <span className="stat-value">{valor}</span>
            <span className="stat-label">{titulo}</span>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [proximasActividades, setProximasActividades] = useState([]);
  
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function cargarDatosDashboard() {
      try {
        setCargando(true);
        setError(null);
        
        const [statsData, chartData, proximasData] = await Promise.all([
          obtenerEstadisticas(),
          getActividadesPorPrograma(),
          getProximasActividades() 
        ]);
        
        setStats(statsData);
        setChartData(chartData);
        setProximasActividades(proximasData); 
      } catch (err) {
        setError("No se pudo cargar la información del panel.");
        console.error(err);
      } finally {
        setCargando(false);
      }
    }
    cargarDatosDashboard();
  }, []); 

  if (cargando) {
    return (
      <div className="page-container text-center">
        <Spinner animation="border" />
        <p>Cargando panel principal...</p>
      </div>
    );
  }
  
  return (
    <div className="page-container">
      {error && <Alert variant="danger">{error}</Alert>}

      {stats && (
        <Row className="dashboard-widgets mb-4">
          <Col md={6} lg={3} className="mb-3">
            <StatWidget
              icono={<FaUsers />}
              valor={stats.total_usuarios}
              titulo="Usuarios Registrados"
              color="primary"
            />
          </Col>
          <Col md={6} lg={3} className="mb-3">
            <StatWidget
              icono={<FaCalendarAlt />}
              valor={stats.total_actividades}
              titulo="Actividades Totales"
              color="success"
            />
          </Col>
          <Col md={6} lg={3} className="mb-3">
            <StatWidget
              icono={<FaClipboardList />}
              valor={stats.total_inscripciones}
              titulo="Inscripciones"
              color="info"
            />
          </Col>
          <Col md={6} lg={3} className="mb-3">
            <StatWidget
              icono={<FaTasks />}
              valor={stats.actividades_activas}
              titulo="Actividades Activas"
              color="warning"
            />
          </Col>
        </Row>
      )}

      <Row>
        <Col lg={8} className="mb-3">
          <Card className="shadow-sm">
            <Card.Header>
              <h3><i className="fas fa-chart-bar m-color"></i> Actividades por Programa</h3>
            </Card.Header>
            <Card.Body style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nombre" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total" name="Nº Actividades" fill="#1d9546" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4} className="mb-3">
          <Card className="shadow-sm">
            <Card.Header>
              <h3><i className="fas fa-list-alt m-color"></i> Próximas Actividades</h3>
            </Card.Header>
            <Card.Body style={{ minHeight: '300px' }}>
              <ListGroup variant="flush">
                {proximasActividades.length > 0 ? (
                  proximasActividades.map(actividad => (
                    <ListGroup.Item key={actividad.id} className="d-flex justify-content-between align-items-start">
                      <div className="ms-2 me-auto">
                        <div className="fw-bold">{actividad.nombre}</div>
                        <small>{actividad.fecha_inicio}</small>
                      </div>
                      <Badge bg="warning" pill>
                        Próxima
                      </Badge>
                    </ListGroup.Item>
                  ))
                ) : (
                  <p className="text-center text-muted">No hay actividades próximas.</p>
                )}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Dashboard;