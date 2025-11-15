from pydantic import BaseModel
from typing import Optional

class Subprograma(BaseModel):
    id: Optional[int] = None
    nombre: str
    descripcion: Optional[str] = None
    programa_id: int 

class SubprogramaDetalle(Subprograma):
    """ Modelo para OBTENER la lista (incluye el nombre del programa) """
    programa_nombre: str