from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.db import get_conn
from app.models.usuario import Usuario
from app.models.rol import Rol, AsignacionRol
from app.core.seguridad import obtener_usuario_actual 
import mysql.connector
import traceback 

router = APIRouter(
    prefix="/roles",
    tags=["Roles"],
    dependencies=[Depends(obtener_usuario_actual)]
)

@router.get("/", response_model=List[Rol])
def listar_roles(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """ Obtiene la lista de todos los roles del sistema """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, nombre FROM roles ORDER BY nombre")
        roles = cursor.fetchall()
        return roles
    except Exception as e:
        print("\n!!!!!!!!!! OCURRIÓ UN ERROR EN 'listar_roles' !!!!!!!!!!!")
        traceback.print_exc() 
        print("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!\n")
        raise HTTPException(status_code=500, detail=f"Error al listar roles: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/usuario/{id_usuario}", response_model=List[Rol])
def obtener_roles_de_usuario(
    id_usuario: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """ Obtiene la lista de roles asignados a un usuario específico """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        sql = """
            SELECT r.id, r.nombre
            FROM roles r
            JOIN usuario_roles ur ON r.id = ur.rol_id
            WHERE ur.usuario_id = %s
        """
        cursor.execute(sql, (id_usuario,))
        roles = cursor.fetchall()
        return roles
    except Exception as e:
        print("\n!!!!!!!!!! OCURRIÓ UN ERROR EN 'obtener_roles_de_usuario' !!!!!!!!!!!")
        traceback.print_exc()
        print("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!\n")
        raise HTTPException(status_code=500, detail=f"Error al obtener roles del usuario: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.post("/asignar", status_code=201)
def asignar_rol(
    asignacion: AsignacionRol,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """ Asigna un rol a un usuario """
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO usuario_roles (usuario_id, rol_id) VALUES (%s, %s)"
        val = (asignacion.usuario_id, asignacion.rol_id)
        
        cursor.execute(sql, val)
        conn.commit()
        return {"detail": "Rol asignado correctamente"}
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
            raise HTTPException(status_code=409, detail="El usuario ya tiene este rol asignado.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/remover/{id_usuario}/{id_rol}", status_code=204)
def remover_rol(
    id_usuario: int,
    id_rol: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """ Remueve un rol de un usuario """
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "DELETE FROM usuario_roles WHERE usuario_id = %s AND rol_id = %s"
        val = (id_usuario, id_rol)
        
        cursor.execute(sql, val)
        conn.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Asignación de rol no encontrada.")
            
        return 
        
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al remover el rol: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()