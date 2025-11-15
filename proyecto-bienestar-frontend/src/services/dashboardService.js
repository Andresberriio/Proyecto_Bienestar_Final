import { cliente } from "../config/cliente";

export async function obtenerEstadisticas() {
  const { data } = await cliente.get("/dashboard/estadisticas");
  return data;
}

export async function getActividadesPorPrograma() {
  const { data } = await cliente.get("/dashboard/actividades-por-programa");
  return data;
}

export async function getProximasActividades() {
  const { data } = await cliente.get("/dashboard/proximas-actividades");
  return data;
}