from fastapi import APIRouter, Depends, HTTPException
from typing import List 
from app.core.db import get_conn
from app.models.usuario import Usuario
from app.models.dashboard import EstadisticasDashboard, ActividadesPorPrograma, ProximaActividad
from app.core.seguridad import obtener_usuario_actual
router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
    dependencies=[Depends(obtener_usuario_actual)]
)

@router.get("/estadisticas", response_model=EstadisticasDashboard)
def obtener_estadisticas(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Recopila y devuelve estadísticas clave para el panel principal.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("SELECT COUNT(id) AS total FROM usuarios")
        total_usuarios = cursor.fetchone()['total']
        cursor.execute("SELECT COUNT(id) AS total FROM actividades")
        total_actividades = cursor.fetchone()['total']
        cursor.execute("SELECT COUNT(id) AS total FROM inscripciones")
        total_inscripciones = cursor.fetchone()['total']
        cursor.execute("SELECT COUNT(id) AS total FROM actividades WHERE estado = 'Activa'")
        actividades_activas = cursor.fetchone()['total']
        
        return EstadisticasDashboard(
            total_usuarios=total_usuarios,
            total_actividades=total_actividades,
            total_inscripciones=total_inscripciones,
            actividades_activas=actividades_activas
        )
    
    except Exception as e:

        raise HTTPException(status_code=500, detail="Error al obtener estadísticas")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/actividades-por-programa", response_model=List[ActividadesPorPrograma])
def obtener_actividades_por_programa(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene el conteo de actividades agrupadas por programa
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                p.nombre, 
                COUNT(a.id) AS total
            FROM programas p
            LEFT JOIN actividades a ON p.id = a.programa_id
            GROUP BY p.nombre
            ORDER BY total DESC
        """
        
        cursor.execute(consulta)
        datos_grafico = cursor.fetchall()
        
        return datos_grafico
        
    except Exception as e:

        raise HTTPException(status_code=500, detail="Error al obtener datos del gráfico")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/proximas-actividades", response_model=List[ProximaActividad])
def obtener_proximas_actividades(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene las próximas 5 actividades que están en estado 'Próxima'.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                id, 
                nombre, 
                fecha_inicio
            FROM actividades
            WHERE estado = 'Próxima'
            ORDER BY fecha_inicio ASC
            LIMIT 5
        """
        
        cursor.execute(consulta)
        actividades = cursor.fetchall()
        
        return actividades
        
    except Exception as e:

        raise HTTPException(status_code=500, detail="Error al obtener próximas actividades")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()