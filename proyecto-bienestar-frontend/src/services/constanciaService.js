import { cliente } from "../config/cliente";


export async function listarConstancias() {
  const { data } = await cliente.get("/constancias/");
  return data;
}

/**
 * @param {object} datosConstancia - Objeto { inscripcion_id, fecha_emision, horas_certificadas, ... }
 */
export async function generarConstancia(datosConstancia) {
  const { data } = await cliente.post("/constancias/", datosConstancia);
  return data;
}

