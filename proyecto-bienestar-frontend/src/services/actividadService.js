import { cliente } from "../config/cliente";

export async function listarActividades() {
  const { data } = await cliente.get("/actividades/");
  return data;
}

export async function crearActividad(actividadData) {
  const { data } = await cliente.post("/actividades/", actividadData);
  return data;
}

export async function eliminarActividad(id) {
  await cliente.delete(`/actividades/${id}`);
}

export async function obtenerActividad(id) {
  const { data } = await cliente.get(`/actividades/${id}`);
  return data;
}

export async function actualizarActividad(id, actividadData) {
  const { data } = await cliente.put(`/actividades/${id}`, actividadData);
  return data;
}
export async function listarMisActividades() {
  const { data } = await cliente.get("/actividades/mis-actividades");
  return data;
}