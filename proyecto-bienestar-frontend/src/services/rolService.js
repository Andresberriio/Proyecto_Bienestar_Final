import { cliente } from "../config/cliente";

export async function listarRoles() {
  const { data } = await cliente.get("/roles/");
  return data;
}

export async function obtenerRolesDeUsuario(idUsuario) {
  const { data } = await cliente.get(`/roles/usuario/${idUsuario}`);
  return data;
}

export async function asignarRol(idUsuario, idRol) {
  const datosAsignacion = { usuario_id: idUsuario, rol_id: idRol };
  const { data } = await cliente.post("/roles/asignar", datosAsignacion);
  return data;
}

export async function removerRol(idUsuario, idRol) {
  await cliente.delete(`/roles/remover/${idUsuario}/${idRol}`);
}