from pydantic import BaseModel
from typing import Optional, List
from datetime import date, time

class FiltrosReporte(BaseModel):
    """ Define los filtros que el usuario puede enviar """
    fecha_inicio: Optional[date] = None
    fecha_fin: Optional[date] = None
    programa_id: Optional[int] = None
    tipo_actividad_id: Optional[int] = None
    estado: Optional[str] = None

class ReporteActividadDetalle(BaseModel):
    """ Define la estructura de cada fila en la tabla de reporte """
    id: int
    nombre: str
    fecha_inicio: Optional[date] = None
    estado: Optional[str] = None
    programa_nombre: Optional[str] = None
    responsable_nombre: Optional[str] = None
    total_inscritos: int
    total_asistentes: int

class ReporteEstadoActividad(BaseModel):
    """
    Define la estructura para el gráfico de pastel de estados:
    Ej: [ { "estado": "Finalizada", "total": 10 }, { "estado": "Activa", "total": 5 } ]
    """
    estado: str
    total: int