import { cliente } from "../config/cliente";

/**
 * @param {object} filtros - Objeto con { fecha_inicio, fecha_fin, programa_id, etc. }
 */
export async function generarReporteActividades(filtros) {
  const { data } = await cliente.post("/reportes/actividades-detallado", filtros);
  return data;
}

export async function getReportePorEstado() {
  const { data } = await cliente.get("/reportes/actividades-por-estado");
  return data;
}
export async function descargarReporteActividadesPDF(filtros) {
  const { data } = await cliente.post("/reportes/actividades-pdf", filtros, {
    responseType: 'blob' 
  });
  return data; 
}