from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date


class Usuario(BaseModel):
    id: Optional[int] = None
    identificacion: str
    nombres: str
    apellidos: str
    correo_electronico: EmailStr  
    telefono: Optional[str] = None
    direccion: Optional[str] = None
    fecha_nacimiento: Optional[date] = None
    sexo: Optional[str] = None
    telefono_emergencia: Optional[str] = None
    estado: Optional[bool] = True

    tipo_documento: Optional[str] = None
    departamento: Optional[str] = None
    municipio: Optional[str] = None
    programa_academico: Optional[str] = None
    etnia: Optional[str] = None


class UsuarioCrear(BaseModel):
    identificacion: str
    nombres: str
    apellidos: str
    correo_electronico: EmailStr
    clave: str 
    telefono: Optional[str] = None
    direccion: Optional[str] = None
    fecha_nacimiento: Optional[date] = None
    sexo: Optional[str] = None
    telefono_emergencia: Optional[str] = None
    tipo_documento: Optional[str] = None
    departamento: Optional[str] = None
    municipio: Optional[str] = None
    programa_academico: Optional[str] = None
    etnia: Optional[str] = None


class UsuarioEnBD(Usuario):
    clave: str