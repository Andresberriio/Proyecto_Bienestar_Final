from pydantic import BaseModel
from typing import Optional

class Token(BaseModel):
    access_token: str
    token_type: str
    es_administrador: Optional[bool] = False
    es_secretaria: Optional[bool] = False
    es_responsable: Optional[bool] = False
    es_docente: Optional[bool] = False
    es_estudiante: Optional[bool] = False
    es_egresado: Optional[bool] = False

class TokenData(BaseModel):
    sub: Optional[str] = None 
    uid: Optional[int] = None 


class CambioClave(BaseModel):
    """Modelo para la petición de cambio de contraseña."""
    clave_actual: str
    nueva_clave: str