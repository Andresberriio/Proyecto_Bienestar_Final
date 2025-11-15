from pydantic import BaseModel
from typing import Optional

class Rol(BaseModel):
    id: int
    nombre: str

class AsignacionRol(BaseModel):
    """ Modelo para recibir la petición de asignar un rol """
    usuario_id: int
    rol_id: int