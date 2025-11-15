import { cliente } from "../config/cliente";


export async function getAsistenciaPorDia(idActividad, fechaSesion) {
  const { data } = await cliente.get(`/asistencia/${idActividad}/${fechaSesion}`);
  return data;
}

/**
 * @param {object} datosAsistencia - Objeto con { fecha_sesion, asistencias: [...] }
 */
export async function registrarAsistencia(datosAsistencia) {
  const { data } = await cliente.post("/asistencia/registrar", datosAsistencia);
  return data;
}