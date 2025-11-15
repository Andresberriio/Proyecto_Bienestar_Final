import { cliente } from "../config/cliente";


export async function listarEntrenamientos(idActividad) {
  const { data } = await cliente.get(`/entrenamientos/actividad/${idActividad}`);
  return data;
}

/**
 * @param {object} datosEntrenamiento - Objeto con los datos del formulario
 */
export async function crearEntrenamiento(datosEntrenamiento) {
  const { data } = await cliente.post("/entrenamientos/", datosEntrenamiento);
  return data;
}

export async function eliminarEntrenamiento(idEntrenamiento) {
  await cliente.delete(`/entrenamientos/${idEntrenamiento}`);
}


export async function obtenerEntrenamiento(id) {
  const { data } = await cliente.get(`/entrenamientos/${id}`);
  return data;
}


export async function actualizarEntrenamiento(id, datosEntrenamiento) {
  const { data } = await cliente.put(`/entrenamientos/${id}`, datosEntrenamiento);
  return data;
}