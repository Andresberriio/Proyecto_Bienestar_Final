from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.db import get_conn
from app.models.usuario import Usuario
from app.models.entrenamiento import Entrenamiento, EntrenamientoBase, EntrenamientoDetalle
from app.core.seguridad import obtener_usuario_actual 
from datetime import datetime, timedelta 
import mysql.connector

router = APIRouter(
    prefix="/entrenamientos",
    tags=["Entrenamientos"],
    dependencies=[Depends(obtener_usuario_actual)]
)

@router.get("/actividad/{id_actividad}", response_model=List[EntrenamientoDetalle])
def listar_entrenamientos_por_actividad(
    id_actividad: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene la lista de todos los entrenamientos asociados a una actividad.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                e.*,
                CONCAT(u.nombres, ' ', u.apellidos) AS responsable_nombre
            FROM entrenamientos e
            LEFT JOIN usuarios u ON e.responsable_id = u.id
            WHERE e.actividad_id = %s
            ORDER BY e.fecha_sesion, e.hora_inicio
        """
        
        cursor.execute(consulta, (id_actividad,))
        entrenamientos_db = cursor.fetchall()

        entrenamientos_procesados = []
        for e in entrenamientos_db:
            if e['hora_inicio'] and isinstance(e['hora_inicio'], timedelta):
                e['hora_inicio'] = (datetime.min + e['hora_inicio']).time()
            entrenamientos_procesados.append(e)

        return entrenamientos_procesados
        
    except Exception as e:
        print(f"Error al listar entrenamientos: {e}")
        raise HTTPException(status_code=500, detail=f"Error al listar entrenamientos: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/", response_model=Entrenamiento, status_code=201)
def crear_entrenamiento(
    entrenamiento: EntrenamientoBase, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Crea una nueva sesión de entrenamiento para una actividad.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = """
            INSERT INTO entrenamientos 
            (actividad_id, nombre, descripcion, fecha_sesion, hora_inicio, 
            duracion_horas, lugar, responsable_id, cupo_maximo) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        val = (
            entrenamiento.actividad_id,
            entrenamiento.nombre,
            entrenamiento.descripcion,
            entrenamiento.fecha_sesion,
            entrenamiento.hora_inicio,
            entrenamiento.duracion_horas,
            entrenamiento.lugar,
            entrenamiento.responsable_id,
            entrenamiento.cupo_maximo
        )
        
        cursor.execute(sql, val)
        conn.commit()
        
        nuevo_id = cursor.lastrowid
        return Entrenamiento(id=nuevo_id, **entrenamiento.model_dump())
        
    except mysql.connector.Error as err:
        conn.rollback()
        print(f"Error de BD al crear entrenamiento: {err}")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        print(f"Error inesperado al crear entrenamiento: {e}")
        raise HTTPException(status_code=500, detail=f"Error inesperado: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.delete("/{id_entrenamiento}", status_code=204) 
def eliminar_entrenamiento(
    id_entrenamiento: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = "DELETE FROM entrenamientos WHERE id = %s"
        val = (id_entrenamiento,)
        
        cursor.execute(sql, val)
        conn.commit()
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Entrenamiento no encontrado")
            
        return 
        
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el entrenamiento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/{id_entrenamiento}", response_model=Entrenamiento)
def obtener_entrenamiento(
    id_entrenamiento: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        sql = "SELECT * FROM entrenamientos WHERE id = %s"
        val = (id_entrenamiento,)
        
        cursor.execute(sql, val)
        entrenamiento = cursor.fetchone()
        
        if not entrenamiento:
            raise HTTPException(status_code=404, detail="Entrenamiento no encontrado")
        
        if entrenamiento['hora_inicio'] and isinstance(entrenamiento['hora_inicio'], timedelta):
            entrenamiento['hora_inicio'] = (datetime.min + entrenamiento['hora_inicio']).time()
            
        return entrenamiento
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener el entrenamiento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.put("/{id_entrenamiento}", response_model=Entrenamiento)
def actualizar_entrenamiento(
    id_entrenamiento: int,
    entrenamiento: EntrenamientoBase, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = """
            UPDATE entrenamientos SET
                nombre = %s,
                descripcion = %s,
                fecha_sesion = %s,
                hora_inicio = %s,
                duracion_horas = %s,
                lugar = %s,
                responsable_id = %s,
                cupo_maximo = %s
            WHERE id = %s AND actividad_id = %s
        """
        val = (
            entrenamiento.nombre,
            entrenamiento.descripcion,
            entrenamiento.fecha_sesion,
            entrenamiento.hora_inicio,
            entrenamiento.duracion_horas,
            entrenamiento.lugar,
            entrenamiento.responsable_id,
            entrenamiento.cupo_maximo,
            id_entrenamiento, 
            entrenamiento.actividad_id 
        )
        
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Entrenamiento no encontrado, no se pudo actualizar")

        conn.commit()
        
        return Entrenamiento(id=id_entrenamiento, **entrenamiento.model_dump())
        
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el entrenamiento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()