import { cliente } from "../config/cliente";

export async function listarProgramas() {
  const { data } = await cliente.get("/catalogos/programas");
  return data;
}

export async function crearPrograma(datosPrograma) {
  const { data } = await cliente.post("/catalogos/programas", datosPrograma);
  return data;
}

export async function actualizarPrograma(id, datosPrograma) {
  const { data } = await cliente.put(`/catalogos/programas/${id}`, datosPrograma);
  return data;
}

export async function eliminarPrograma(id) {
  await cliente.delete(`/catalogos/programas/${id}`);
}

export async function listarTiposActividad() {
  const { data } = await cliente.get("/catalogos/tipos-actividad");
  return data;
}

export async function crearTipoActividad(datosTipo) {
  const { data } = await cliente.post("/catalogos/tipos-actividad", datosTipo);
  return data;
}

export async function actualizarTipoActividad(id, datosTipo) {
  const { data } = await cliente.put(`/catalogos/tipos-actividad/${id}`, datosTipo);
  return data;
}

export async function eliminarTipoActividad(id) {
  await cliente.delete(`/catalogos/tipos-actividad/${id}`);
}

export async function listarProgramasAcademicos() {
  const { data } = await cliente.get("/catalogos/programas-academicos");
  return data;
}

export async function crearProgramaAcademico(datosPrograma) {
  const { data } = await cliente.post("/catalogos/programas-academicos", datosPrograma);
  return data;
}

export async function actualizarProgramaAcademico(id, datosPrograma) {
  const { data } = await cliente.put(`/catalogos/programas-academicos/${id}`, datosPrograma);
  return data;
}

export async function eliminarProgramaAcademico(id) {
  await cliente.delete(`/catalogos/programas-academicos/${id}`);
}

export async function listarTiposDocumento() {
  const { data } = await cliente.get("/catalogos/tipos-documento");
  return data;
}

export async function crearTipoDocumento(datosDocumento) {
  const { data } = await cliente.post("/catalogos/tipos-documento", datosDocumento);
  return data;
}

export async function actualizarTipoDocumento(id, datosDocumento) {
  const { data } = await cliente.put(`/catalogos/tipos-documento/${id}`, datosDocumento);
  return data;
}

export async function eliminarTipoDocumento(id) {
  await cliente.delete(`/catalogos/tipos-documento/${id}`);
}

export async function listarDepartamentos() {
  const { data } = await cliente.get("/catalogos/departamentos");
  return data;
}

export async function crearDepartamento(datosDepto) {
  const { data } = await cliente.post("/catalogos/departamentos", datosDepto);
  return data;
}

export async function actualizarDepartamento(id, datosDepto) {
  const { data } = await cliente.put(`/catalogos/departamentos/${id}`, datosDepto);
  return data;
}

export async function eliminarDepartamento(id) {
  await cliente.delete(`/catalogos/departamentos/${id}`);
}

export async function listarMunicipios() {
  const { data } = await cliente.get("/catalogos/municipios");
  return data;
}

export async function listarMunicipiosPorDepartamento(idDepto) {
  const { data } = await cliente.get(`/catalogos/municipios/por-departamento/${idDepto}`);
  return data;
}

export async function crearMunicipio(datosMunicipio) {
  const { data } = await cliente.post("/catalogos/municipios", datosMunicipio);
  return data;
}

export async function actualizarMunicipio(id, datosMunicipio) {
  const { data } = await cliente.put(`/catalogos/municipios/${id}`, datosMunicipio);
  return data;
}

export async function eliminarMunicipio(id) {
  await cliente.delete(`/catalogos/municipios/${id}`);
}

export async function listarEtnias() {
  const { data } = await cliente.get("/catalogos/etnias");
  return data;
}

export async function crearEtnia(datosEtnia) {
  const { data } = await cliente.post("/catalogos/etnias", datosEtnia);
  return data;
}

export async function actualizarEtnia(id, datosEtnia) {
  const { data } = await cliente.put(`/catalogos/etnias/${id}`, datosEtnia);
  return data;
}

export async function eliminarEtnia(id) {
  await cliente.delete(`/catalogos/etnias/${id}`);
}

export async function listarGeneros() {
  const { data } = await cliente.get("/catalogos/generos");
  return data;
}

export async function crearGenero(datosGenero) {
  const { data } = await cliente.post("/catalogos/generos", datosGenero);
  return data;
}

export async function actualizarGenero(id, datosGenero) {
  const { data } = await cliente.put(`/catalogos/generos/${id}`, datosGenero);
  return data;
}

export async function eliminarGenero(id) {
  await cliente.delete(`/catalogos/generos/${id}`);
}

export async function listarSubprogramas() {
  const { data } = await cliente.get("/catalogos/subprogramas");
  return data;
}

export async function listarSubprogramasPorPrograma(idPrograma) {
  const { data } = await cliente.get(`/catalogos/subprogramas/por-programa/${idPrograma}`);
  return data;
}

export async function crearSubprograma(datosSubprograma) {
  const { data } = await cliente.post("/catalogos/subprogramas", datosSubprograma);
  return data;
}

export async function actualizarSubprograma(id, datosSubprograma) {
  const { data } = await cliente.put(`/catalogos/subprogramas/${id}`, datosSubprograma);
  return data;
}

export async function eliminarSubprograma(id) {
  await cliente.delete(`/catalogos/subprogramas/${id}`);
}

export async function listarResponsables() {
  const { data } = await cliente.get("/catalogos/responsables");
  return data;
}