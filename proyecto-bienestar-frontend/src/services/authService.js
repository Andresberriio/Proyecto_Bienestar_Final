import { cliente } from "../config/cliente";

export async function iniciarSesion(identificacion, clave) {
  const form = new FormData();
  form.append("username", identificacion);
  form.append("password", clave);

  const { data } = await cliente.post("/autenticacion/iniciar-sesion", form, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  if (data?.access_token) {
    localStorage.setItem("token", data.access_token);
    
    localStorage.setItem("es_administrador", data.es_administrador ? '1' : '0');
    localStorage.setItem("es_secretaria", data.es_secretaria ? '1' : '0');
    localStorage.setItem("es_responsable", data.es_responsable ? '1' : '0');
    localStorage.setItem("es_docente", data.es_docente ? '1' : '0');
    localStorage.setItem("es_estudiante", data.es_estudiante ? '1' : '0');
    localStorage.setItem("es_egresado", data.es_egresado ? '1' : '0');
  }
  return data;
}

export function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("es_administrador");
  localStorage.removeItem("es_secretaria");
  localStorage.removeItem("es_responsable");
  localStorage.removeItem("es_docente");
  localStorage.removeItem("es_estudiante");
  localStorage.removeItem("es_egresado");
}

export function estaAutenticado() {
  const token = localStorage.getItem("token");
  return !!token; 
}

export async function obtenerPerfil() {
  const { data } = await cliente.get("/autenticacion/mi-perfil");
  return data;
}

export function esAdministrador() {
  return localStorage.getItem("es_administrador") === '1';
}

export function esSecretaria() {
  return localStorage.getItem("es_secretaria") === '1';
}

export function esResponsable() {
  return localStorage.getItem("es_responsable") === '1';
}

export function esDocente() {
  return localStorage.getItem("es_docente") === '1';
}

export function esEstudiante() {
  return localStorage.getItem("es_estudiante") === '1';
}

export function esEgresado() {
  return localStorage.getItem("es_egresado") === '1';
}