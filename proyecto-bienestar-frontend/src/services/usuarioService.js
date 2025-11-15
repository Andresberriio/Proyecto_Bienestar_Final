import { cliente } from "../config/cliente";

export async function listarUsuarios() {
  const { data } = await cliente.get("/usuarios/");
  return data;
}

export async function crearUsuario(datosUsuario) {
  const { data } = await cliente.post("/usuarios/", datosUsuario);
  return data;
}

export async function registrarUsuarioPublico(datosUsuario) {
  const { data } = await cliente.post("/usuarios/registro", datosUsuario);
  return data;
}


export async function eliminarUsuario(idUsuario) {
  await cliente.delete(`/usuarios/${idUsuario}`);
}

export async function obtenerUsuario(id) {
  const { data } = await cliente.get(`/usuarios/${id}`);
  return data;
}


export async function actualizarUsuario(id, datosUsuario) {
  const { data } = await cliente.put(`/usuarios/${id}`, datosUsuario);
  return data;
}

