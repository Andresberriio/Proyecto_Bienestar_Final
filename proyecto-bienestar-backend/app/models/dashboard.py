from pydantic import BaseModel
from typing import List, Optional 
from datetime import date 

class EstadisticasDashboard(BaseModel):
    """
    Define la estructura de los datos para las tarjetas de estadísticas.
    """
    total_usuarios: int
    total_actividades: int
    total_inscripciones: int
    actividades_activas: int

class ActividadesPorPrograma(BaseModel):
    """
    Define la estructura para el gráfico de barras:
    Ej: [ { "nombre": "Deportes", "total": 5 }, { "nombre": "Cultura", "total": 2 } ]
    """
    nombre: str
    total: int

class ProximaActividad(BaseModel):
    """
    Define la estructura para la lista de próximas actividades
    """
    id: int
    nombre: str
    fecha_inicio: Optional[date] = None