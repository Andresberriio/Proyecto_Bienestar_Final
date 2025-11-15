from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.db import get_conn
from app.models.usuario import Usuario
from app.models.inscripcion import InscripcionDetalle, Inscripcion, InscripcionTabla, InscripcionUpdate 
from app.core.seguridad import obtener_usuario_actual 
from datetime import datetime 
import mysql.connector

router = APIRouter(
    prefix="/inscripciones",
    tags=["Inscripciones"],
    dependencies=[Depends(obtener_usuario_actual)]
)

@router.get("/actividad/{id_actividad}", response_model=List[InscripcionDetalle])
def listar_inscripciones_por_actividad(
    id_actividad: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                i.id, i.fecha_inscripcion, i.estado,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre,
                u.identificacion AS usuario_documento,
                u.programa_academico AS usuario_programa
            FROM inscripciones i
            JOIN usuarios u ON i.usuario_id = u.id
            WHERE i.actividad_id = %s
            ORDER BY usuario_nombre
        """
        
        cursor.execute(consulta, (id_actividad,))
        inscripciones = cursor.fetchall()
        
        return inscripciones
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al listar inscripciones: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.post("/", response_model=Inscripcion, status_code=201)
def crear_inscripcion(
    inscripcion: Inscripcion, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = """
            INSERT INTO inscripciones 
            (actividad_id, usuario_id, estado, observaciones) 
            VALUES (%s, %s, %s, %s)
        """
        val = (
            inscripcion.actividad_id,
            inscripcion.usuario_id,
            inscripcion.estado or 'Pendiente', 
            inscripcion.observaciones
        )
        
        cursor.execute(sql, val)
        conn.commit()
        
        inscripcion.id = cursor.lastrowid
        inscripcion.fecha_inscripcion = datetime.now() 
        return inscripcion
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
            raise HTTPException(status_code=409, detail="El usuario ya está inscrito en esta actividad.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos al crear la inscripcion: {err}")
    except Exception as e:
        conn.rollback()
        print(f"Error inesperado al crear inscripcion: {e}") 
        raise HTTPException(status_code=500, detail=f"Error inesperado: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/", response_model=List[InscripcionTabla])
def listar_todas_las_inscripciones(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene una lista de TODAS las inscripciones en el sistema,
    uniendo los datos del usuario y de la actividad.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                i.id, i.fecha_inscripcion, i.estado,
                a.id AS actividad_id,
                a.nombre AS actividad_nombre,
                u.id AS usuario_id,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre,
                u.identificacion AS usuario_documento,
                u.programa_academico AS usuario_programa
            FROM inscripciones i
            JOIN usuarios u ON i.usuario_id = u.id
            JOIN actividades a ON i.actividad_id = a.id
            ORDER BY i.fecha_inscripcion DESC
        """
        
        cursor.execute(consulta)
        inscripciones = cursor.fetchall()
        
        return inscripciones
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al listar todas las inscripciones: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.put("/{id_inscripcion}", response_model=Inscripcion)
def actualizar_estado_inscripcion(
    id_inscripcion: int,
    datos_update: InscripcionUpdate, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Actualiza el estado y/o las observaciones de una inscripción existente.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("SELECT * FROM inscripciones WHERE id = %s", (id_inscripcion,))
        inscripcion_db = cursor.fetchone()
        
        if not inscripcion_db:
            raise HTTPException(status_code=404, detail="Inscripción no encontrada")

        sql_update = """
            UPDATE inscripciones SET
                estado = %s,
                observaciones = %s
            WHERE id = %s
        """
        val_update = (
            datos_update.estado,
            datos_update.observaciones,
            id_inscripcion
        )
        
        cursor.execute(sql_update, val_update)
        conn.commit()
        
        inscripcion_db.update(datos_update.model_dump())
        return inscripcion_db
        
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar la inscripción: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.delete("/{id_inscripcion}", status_code=204) 
def eliminar_inscripcion(
    id_inscripcion: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = "DELETE FROM inscripciones WHERE id = %s"
        val = (id_inscripcion,)
        
        cursor.execute(sql, val)
        conn.commit()
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Inscripción no encontrada")
            
        return 
        
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar la inscripción: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/sin-constancia/", response_model=List[InscripcionTabla])
def listar_inscripciones_sin_constancia(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene una lista de TODAS las inscripciones que AÚN NO tienen
    una constancia generada.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        

        consulta = """
            SELECT 
                i.id, i.fecha_inscripcion, i.estado,
                a.id AS actividad_id,
                a.nombre AS actividad_nombre,
                u.id AS usuario_id,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre,
                u.identificacion AS usuario_documento,
                u.programa_academico AS usuario_programa
            FROM inscripciones i
            JOIN usuarios u ON i.usuario_id = u.id
            JOIN actividades a ON i.actividad_id = a.id
            LEFT JOIN constancias c ON i.id = c.inscripcion_id
            WHERE c.id IS NULL
            ORDER BY i.fecha_inscripcion DESC
        """
        
        cursor.execute(consulta)
        inscripciones = cursor.fetchall()
        
        return inscripciones
        
    except Exception as e:
        print(f"Error al listar inscripciones sin constancia: {e}")
        raise HTTPException(status_code=500, detail=f"Error al listar inscripciones sin constancia: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/mis-inscripciones", response_model=List[InscripcionTabla])
def listar_mis_inscripciones(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene una lista de las inscripciones del usuario actualmente logueado.
    (Vista para Estudiantes)
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                i.id, i.fecha_inscripcion, i.estado,
                a.id AS actividad_id,
                a.nombre AS actividad_nombre,
                u.id AS usuario_id,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre,
                u.identificacion AS usuario_documento,
                u.programa_academico AS usuario_programa
            FROM inscripciones i
            JOIN usuarios u ON i.usuario_id = u.id
            JOIN actividades a ON i.actividad_id = a.id
            WHERE i.usuario_id = %s
            ORDER BY i.fecha_inscripcion DESC
        """
        
        cursor.execute(consulta, (usuario_actual.id,))
        inscripciones = cursor.fetchall()
        
        return inscripciones
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al listar mis inscripciones: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/de-mis-actividades", response_model=List[InscripcionTabla])
def listar_inscripciones_de_mis_actividades(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene una lista de las inscripciones de las actividades
    donde el usuario actual es el responsable.
    (Vista para Responsables)
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        consulta = """
            SELECT 
                i.id, i.fecha_inscripcion, i.estado,
                a.id AS actividad_id,
                a.nombre AS actividad_nombre,
                u.id AS usuario_id,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre,
                u.identificacion AS usuario_documento,
                u.programa_academico AS usuario_programa
            FROM inscripciones i
            JOIN usuarios u ON i.usuario_id = u.id
            JOIN actividades a ON i.actividad_id = a.id
            WHERE a.responsable_id = %s
            ORDER BY a.nombre, i.fecha_inscripcion DESC
        """
        
        cursor.execute(consulta, (usuario_actual.id,))
        inscripciones = cursor.fetchall()
        
        return inscripciones
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al listar inscripciones de mis actividades: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()