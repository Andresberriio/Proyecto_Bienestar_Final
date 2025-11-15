import { cliente } from "../config/cliente";


export async function listarInscritosPorActividad(idActividad) {
  const { data } = await cliente.get(`/inscripciones/actividad/${idActividad}`);
  return data;
}


export async function crearInscripcion(datosInscripcion) {
  const { data } = await cliente.post("/inscripciones/", datosInscripcion);
  return data;
}


export async function eliminarInscripcion(idInscripcion) {
  await cliente.delete(`/inscripciones/${idInscripcion}`);
}


export async function listarTodasLasInscripciones() {
  const { data } = await cliente.get("/inscripciones/");
  return data;
}


export async function actualizarInscripcion(idInscripcion, datosUpdate) {
  const { data } = await cliente.put(`/inscripciones/${idInscripcion}`, datosUpdate);
  return data;
}

export async function listarInscripcionesSinConstancia() {
  const { data } = await cliente.get("/inscripciones/sin-constancia/");
  return data;
}

export async function listarMisInscripciones() {
  const { data } = await cliente.get("/inscripciones/mis-inscripciones");
  return data;
}
export async function listarInscripcionesDeMisActividades() {
  const { data } = await cliente.get("/inscripciones/de-mis-actividades");
  return data;
}