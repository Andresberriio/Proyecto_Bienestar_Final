from pydantic import BaseModel
from typing import Optional, List
from datetime import date

class ConstanciaBase(BaseModel):
    inscripcion_id: int
    fecha_emision: date
    horas_certificadas: int
    estado: Optional[str] = 'Generada'
    observaciones: Optional[str] = None

class Constancia(ConstanciaBase):
    id: int
    codigo_verificacion: str 

class ConstanciaDetalle(BaseModel):
    """ Modelo para OBTENER la lista de constancias """
    id: int
    fecha_emision: date
    codigo_verificacion: str
    horas_certificadas: int
    estado: str
    
    usuario_nombre: str
    usuario_documento: str
    
    actividad_nombre: str