from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date

class AsistenciaBase(BaseModel):
    inscripcion_id: int
    fecha_sesion: date
    estado: str = Field(default='Ausente', max_length=20)
    observaciones: Optional[str] = None

class Asistencia(AsistenciaBase):
    id: int

class AsistenciaDetalle(BaseModel):
    """ Modelo para OBTENER la lista de asistencia """
    inscripcion_id: int
    usuario_nombre: str
    usuario_documento: str
    estado: str
    observaciones: Optional[str] = None

class AsistenciaRegistro(BaseModel):
    """ Modelo para ENVIAR una actualización de asistencia """
    inscripcion_id: int
    estado: str
    observaciones: Optional[str] = None

class AsistenciaDia(BaseModel):
    """ Modelo para recibir la lista completa de un día """
    fecha_sesion: date
    asistencias: List[AsistenciaRegistro]