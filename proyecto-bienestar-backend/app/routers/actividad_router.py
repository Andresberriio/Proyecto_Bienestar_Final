from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.db import get_conn
from app.models.actividad import Actividad, ActividadInfo
from app.models.usuario import Usuario
from app.core.seguridad import obtener_usuario_actual 
from datetime import datetime, timedelta 
import mysql.connector

router = APIRouter(
    prefix="/actividades",
    tags=["Actividades"]
)

@router.get("/", response_model=List[ActividadInfo])
def listar_actividades(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                a.*, 
                t.nombre AS tipo_actividad_nombre,
                p.nombre AS programa_nombre,
                s.nombre AS subprograma_nombre, 
                CONCAT(u.nombres, ' ', u.apellidos) AS responsable_nombre
            FROM actividades a
            LEFT JOIN tipos_actividad t ON a.tipo_actividad_id = t.id
            LEFT JOIN programas p ON a.programa_id = p.id
            LEFT JOIN subprogramas s ON a.subprograma_id = s.id 
            LEFT JOIN usuarios u ON a.responsable_id = u.id
        """
        cursor.execute(consulta)
        actividades_db = cursor.fetchall()
        
        actividades_procesadas = []
        for a in actividades_db:
            if a['hora_inicio'] and isinstance(a['hora_inicio'], timedelta):
                a['hora_inicio'] = (datetime.min + a['hora_inicio']).time()
            actividades_procesadas.append(a)
        
        return actividades_procesadas
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al listar actividades: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()
@router.get("/mis-actividades", response_model=List[ActividadInfo])
def listar_mis_actividades(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene la lista de actividades donde el usuario actual es el responsable.
    (Vista para Responsables)
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                a.*, 
                t.nombre AS tipo_actividad_nombre,
                p.nombre AS programa_nombre,
                s.nombre AS subprograma_nombre, 
                CONCAT(u.nombres, ' ', u.apellidos) AS responsable_nombre
            FROM actividades a
            LEFT JOIN tipos_actividad t ON a.tipo_actividad_id = t.id
            LEFT JOIN programas p ON a.programa_id = p.id
            LEFT JOIN subprogramas s ON a.subprograma_id = s.id 
            LEFT JOIN usuarios u ON a.responsable_id = u.id
            WHERE a.responsable_id = %s
            ORDER BY a.fecha_inicio DESC
        """
        
        cursor.execute(consulta, (usuario_actual.id,))
        actividades_db = cursor.fetchall()
        
        actividades_procesadas = []
        for a in actividades_db:
            if a['hora_inicio'] and isinstance(a['hora_inicio'], timedelta):
                a['hora_inicio'] = (datetime.min + a['hora_inicio']).time()
            actividades_procesadas.append(a)
        
        return actividades_procesadas
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al listar mis actividades: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/", response_model=Actividad, status_code=201)
def crear_actividad(
    actividad: Actividad,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = """
            INSERT INTO actividades (
                nombre, descripcion, fecha_inicio, fecha_fin, hora_inicio, lugar, 
                cupo_maximo, cupo_minimo, estado, 
                tipo_actividad_id, programa_id, subprograma_id, responsable_id
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        val = (
            actividad.nombre, actividad.descripcion, actividad.fecha_inicio, actividad.fecha_fin, 
            actividad.hora_inicio, actividad.lugar, actividad.cupo_maximo, actividad.cupo_minimo, 
            actividad.estado, actividad.tipo_actividad_id, actividad.programa_id, 
            actividad.subprograma_id, 
            actividad.responsable_id
        )
        
        cursor.execute(sql, val)
        conn.commit()
        
        actividad.id = cursor.lastrowid
        return actividad
        
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=f"Error al crear la actividad: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/{id_actividad}", status_code=204) 
def eliminar_actividad(
    id_actividad: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = "DELETE FROM actividades WHERE id = %s"
        val = (id_actividad,)
        
        cursor.execute(sql, val)
        conn.commit()
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Actividad no encontrada")
            
        return 
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451:
            raise HTTPException(status_code=409, detail="No se puede eliminar la actividad porque tiene inscripciones asociadas.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar la actividad: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/{id_actividad}", response_model=Actividad)
def obtener_actividad(
    id_actividad: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        sql = "SELECT * FROM actividades WHERE id = %s"
        val = (id_actividad,)
        
        cursor.execute(sql, val)
        actividad = cursor.fetchone()
        
        if not actividad:
            raise HTTPException(status_code=404, detail="Actividad no encontrada")
        
        if actividad['hora_inicio'] and isinstance(actividad['hora_inicio'], timedelta):
            actividad['hora_inicio'] = (datetime.min + actividad['hora_inicio']).time()
            
        return actividad
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener la actividad: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/{id_actividad}", response_model=Actividad)
def actualizar_actividad(
    id_actividad: int,
    actividad: Actividad,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = """
            UPDATE actividades SET
                nombre = %s,
                descripcion = %s,
                fecha_inicio = %s,
                fecha_fin = %s,
                hora_inicio = %s,
                lugar = %s,
                cupo_maximo = %s,
                cupo_minimo = %s,
                estado = %s,
                tipo_actividad_id = %s,
                programa_id = %s,
                subprograma_id = %s, 
                responsable_id = %s
            WHERE id = %s
        """
        val = (
            actividad.nombre, actividad.descripcion, actividad.fecha_inicio, actividad.fecha_fin, 
            actividad.hora_inicio, actividad.lugar, actividad.cupo_maximo, actividad.cupo_minimo, 
            actividad.estado, actividad.tipo_actividad_id, actividad.programa_id, 
            actividad.subprograma_id, 
            actividad.responsable_id,
            id_actividad 
        )
        
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Actividad no encontrada, no se pudo actualizar")

        conn.commit()
        
        actividad.id = id_actividad
        return actividad
        
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar la actividad: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

