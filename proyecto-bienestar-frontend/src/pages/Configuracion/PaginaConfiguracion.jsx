import React from 'react';
import { Accordion } from 'react-bootstrap';
import CrudCatalogo from '../../components/CrudCatalogo';
import CrudMunicipios from '../../components/CrudMunicipios'; 
import CrudSubprogramas from '../../components/CrudSubprogramas'; 

import {
  listarProgramas,
  crearPrograma,
  actualizarPrograma,
  eliminarPrograma,
  listarTiposActividad,
  crearTipoActividad,
  actualizarTipoActividad,
  eliminarTipoActividad,
  listarProgramasAcademicos,
  crearProgramaAcademico,
  actualizarProgramaAcademico,
  eliminarProgramaAcademico,
  listarTiposDocumento,
  crearTipoDocumento,
  actualizarTipoDocumento,
  eliminarTipoDocumento,
  listarDepartamentos,
  crearDepartamento,
  actualizarDepartamento,
  eliminarDepartamento,
  listarEtnias,
  crearEtnia,
  actualizarEtnia,
  eliminarEtnia,
  listarGeneros,
  crearGenero,
  actualizarGenero,
  eliminarGenero
} from '../../services/catalogosService';

function PaginaConfiguracion() {
  return (
    <div className="page-container">
      <Accordion defaultActiveKey="0" className="shadow-sm">

        <Accordion.Item eventKey="0">
          <Accordion.Header>
            <i className="fas fa-list-alt m-color me-2"></i> 
            <strong>Programas de Bienestar</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudCatalogo
              titulo="Programa"
              icono="fas fa-list-alt"
              fnListar={listarProgramas}
              fnCrear={crearPrograma}
              fnActualizar={actualizarPrograma}
              fnEliminar={eliminarPrograma}
            />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="1">
          <Accordion.Header>
            <i className="fas fa-tasks m-color me-2"></i> 
            <strong>Tipos de Actividad</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudCatalogo
              titulo="Tipo de Actividad"
              icono="fas fa-tasks"
              fnListar={listarTiposActividad}
              fnCrear={crearTipoActividad}
              fnActualizar={actualizarTipoActividad}
              fnEliminar={eliminarTipoActividad}
            />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="2">
          <Accordion.Header>
            <i className="fas fa-graduation-cap m-color me-2"></i> 
            <strong>Programas Académicos</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudCatalogo
              titulo="Programa Académico"
              icono="fas fa-graduation-cap"
              fnListar={listarProgramasAcademicos}
              fnCrear={crearProgramaAcademico}
              fnActualizar={actualizarProgramaAcademico}
              fnEliminar={eliminarProgramaAcademico}
            />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="3">
          <Accordion.Header>
            <i className="fas fa-id-card m-color me-2"></i> 
            <strong>Tipos de Documento</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudCatalogo
              titulo="Tipo de Documento"
              icono="fas fa-id-card"
              fnListar={listarTiposDocumento}
              fnCrear={crearTipoDocumento}
              fnActualizar={actualizarTipoDocumento}
              fnEliminar={eliminarTipoDocumento}
            />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="4">
          <Accordion.Header>
            <i className="fas fa-map m-color me-2"></i> 
            <strong>Departamentos</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudCatalogo
              titulo="Departamento"
              icono="fas fa-map"
              fnListar={listarDepartamentos}
              fnCrear={crearDepartamento}
              fnActualizar={actualizarDepartamento}
              fnEliminar={eliminarDepartamento}
            />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="5">
          <Accordion.Header>
            <i className="fas fa-city m-color me-2"></i> 
            <strong>Municipios</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudMunicipios />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="6">
          <Accordion.Header>
            <i className="fas fa-users m-color me-2"></i> 
            <strong>Etnias</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudCatalogo
              titulo="Etnia"
              icono="fas fa-users"
              fnListar={listarEtnias}
              fnCrear={crearEtnia}
              fnActualizar={actualizarEtnia}
              fnEliminar={eliminarEtnia}
            />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="7">
          <Accordion.Header>
            <i className="fas fa-venus-mars m-color me-2"></i> 
            <strong>Géneros</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudCatalogo
              titulo="Género"
              icono="fas fa-venus-mars"
              fnListar={listarGeneros}
              fnCrear={crearGenero}
              fnActualizar={actualizarGenero}
              fnEliminar={eliminarGenero}
            />
          </Accordion.Body>
        </Accordion.Item>
        
        <Accordion.Item eventKey="8">
          <Accordion.Header>
            <i className="fas fa-list-ol m-color me-2"></i> 
            <strong>Subprogramas</strong>
          </Accordion.Header>
          <Accordion.Body>
            <CrudSubprogramas />
          </Accordion.Body>
        </Accordion.Item>

      </Accordion>
    </div>
  );
}

export default PaginaConfiguracion;