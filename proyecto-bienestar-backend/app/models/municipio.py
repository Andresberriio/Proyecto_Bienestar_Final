from pydantic import BaseModel
from typing import Optional

class Municipio(BaseModel):
    id: Optional[int] = None
    nombre: str
    descripcion: Optional[str] = None
    departamento_id: int 

class MunicipioDetalle(Municipio):
    """ Modelo para OBTENER la lista (incluye el nombre del depto) """
    departamento_nombre: str