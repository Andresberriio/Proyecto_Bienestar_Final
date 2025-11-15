from pydantic import BaseModel
from typing import Optional
from datetime import date, time

class Actividad(BaseModel):
    id: Optional[int] = None
    nombre: str
    descripcion: Optional[str] = None
    fecha_inicio: Optional[date] = None
    fecha_fin: Optional[date] = None
    hora_inicio: Optional[time] = None
    lugar: Optional[str] = None
    cupo_maximo: Optional[int] = 0
    cupo_minimo: Optional[int] = 0
    estado: Optional[str] = None

    tipo_actividad_id: Optional[int] = None
    programa_id: Optional[int] = None
    subprograma_id: Optional[int] = None 
    responsable_id: Optional[int] = None

class ActividadInfo(Actividad):
    tipo_actividad_nombre: Optional[str] = None
    programa_nombre: Optional[str] = None
    subprograma_nombre: Optional[str] = None 
    responsable_nombre: Optional[str] = None