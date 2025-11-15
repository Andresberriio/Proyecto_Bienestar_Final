from pydantic import BaseModel
from typing import Optional
from datetime import date, time

class EntrenamientoBase(BaseModel):
    actividad_id: int
    nombre: str
    descripcion: Optional[str] = None
    fecha_sesion: Optional[date] = None
    hora_inicio: Optional[time] = None
    duracion_horas: Optional[float] = None
    lugar: Optional[str] = None
    responsable_id: Optional[int] = None
    cupo_maximo: Optional[int] = 0

class Entrenamiento(EntrenamientoBase):
    id: int

class EntrenamientoDetalle(Entrenamiento):
    """ Modelo para OBTENER la lista de entrenamientos """
    responsable_nombre: Optional[str] = None