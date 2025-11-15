from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.db import get_conn
from app.models.usuario import Usuario
from app.models.asistencia import AsistenciaDetalle, AsistenciaDia
from app.core.seguridad import obtener_usuario_actual 
from datetime import date
import mysql.connector

router = APIRouter(
    prefix="/asistencia",
    tags=["Asistencia"],
    dependencies=[Depends(obtener_usuario_actual)]
)

@router.get("/{id_actividad}/{fecha_sesion}", response_model=List[AsistenciaDetalle])
def obtener_asistencia_por_dia(
    id_actividad: int,
    fecha_sesion: date,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene la lista de todos los inscritos a una actividad y su estado de asistencia
    para una fecha de sesión específica.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
 
        consulta = """
            SELECT 
                i.id AS inscripcion_id,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre,
                u.identificacion AS usuario_documento,
                
                -- Si hay un registro de asistencia para ESE día, usa ese estado
                -- Si no (es NULL), significa 'Ausente'
                COALESCE(a.estado, 'Ausente') AS estado,
                a.observaciones
                
            FROM inscripciones i
            JOIN usuarios u ON i.usuario_id = u.id
            LEFT JOIN asistencia a ON i.id = a.inscripcion_id AND a.fecha_sesion = %s
            
            WHERE i.actividad_id = %s
            ORDER BY usuario_nombre
        """
        
        cursor.execute(consulta, (fecha_sesion, id_actividad))
        lista_asistencia = cursor.fetchall()
        
        return lista_asistencia
        
    except Exception as e:
        print(f"Error al obtener asistencia: {e}") 
        raise HTTPException(status_code=500, detail=f"Error al obtener la asistencia: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.post("/registrar", status_code=201)
def registrar_asistencia_dia(
    datos: AsistenciaDia, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Registra (crea o actualiza) la asistencia para múltiples usuarios en un día.
    Usa 'INSERT ... ON DUPLICATE KEY UPDATE' para ser eficiente.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = """
            INSERT INTO asistencia (inscripcion_id, fecha_sesion, estado, observaciones)
            VALUES (%s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE 
                estado = VALUES(estado), 
                observaciones = VALUES(observaciones)
        """
        
        datos_para_db = []
        for asistencia in datos.asistencias:
            datos_para_db.append((
                asistencia.inscripcion_id,
                datos.fecha_sesion,
                asistencia.estado,
                asistencia.observaciones
            ))
            
        cursor.executemany(sql, datos_para_db)
        conn.commit()
        
        return {"detail": f"Asistencia registrada para {cursor.rowcount} usuarios en la fecha {datos.fecha_sesion}."}
        
    except mysql.connector.Error as err:
        conn.rollback()
        print(f"Error de BD al registrar asistencia: {err}")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        print(f"Error inesperado al registrar asistencia: {e}")
        raise HTTPException(status_code=500, detail=f"Error inesperado: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()