from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Inscripcion(BaseModel): 
    id: Optional[int] = None
    actividad_id: int
    usuario_id: int
    fecha_inscripcion: Optional[datetime] = None
    estado: Optional[str] = 'Pendiente'
    observaciones: Optional[str] = None

class InscripcionDetalle(BaseModel): 
    id: int
    fecha_inscripcion: Optional[datetime] = None
    estado: str
    usuario_nombre: str
    usuario_documento: str
    usuario_programa: Optional[str] = None

class InscripcionTabla(BaseModel):
    """ Modelo para la tabla principal de Inscripciones """
    id: int
    fecha_inscripcion: Optional[datetime] = None
    estado: str
    actividad_id: int
    actividad_nombre: str
    usuario_id: int
    usuario_nombre: str
    usuario_documento: str
    usuario_programa: Optional[str] = None

class InscripcionUpdate(BaseModel):
    """ Modelo para actualizar el estado de una inscripción """
    estado: str
    observaciones: Optional[str] = None