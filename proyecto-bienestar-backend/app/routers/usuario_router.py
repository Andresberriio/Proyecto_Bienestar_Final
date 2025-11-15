from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from app.core.db import get_conn
from app.core.seguridad import encriptar_contrasena, obtener_usuario_actual
from app.models.usuario import Usuario, UsuarioCrear, UsuarioEnBD
from app.data.usuarios_data import crear_usuario_con_rol, obtener_rol_por_nombre # Funciones DB
import mysql.connector

router = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"],
    dependencies=[Depends(obtener_usuario_actual)] 
)

router_publico = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"]
)


@router_publico.post("/registro", response_model=Usuario, status_code=201)
def registro_usuario_publico(
    usuario_crear: UsuarioCrear, 
):
    """
    Permite a cualquier persona crear una cuenta de usuario.
    Asigna automáticamente el rol de 'Estudiante'.
    """
    try:
        clave_hasheada = encriptar_contrasena(usuario_crear.clave)
        
        rol_id = obtener_rol_por_nombre("Estudiante")
        
        if not rol_id:
             raise HTTPException(status_code=500, detail="Error de configuración: El rol 'Estudiante' no existe en la BD.")

        usuario_id = crear_usuario_con_rol(usuario_crear, clave_hasheada, rol_id)
        
        return Usuario(id=usuario_id, **usuario_crear.model_dump(exclude={"clave"}))
        
    except mysql.connector.Error as err:
        if err.errno == 1062: 
            raise HTTPException(status_code=409, detail="La identificación o el correo electrónico ya existen.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error inesperado: {e}")



@router.get("/", response_model=List[Usuario])
def listar_usuarios(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("""
            SELECT id, identificacion, nombres, apellidos, correo_electronico, 
                   telefono, direccion, fecha_nacimiento, sexo, telefono_emergencia, 
                   estado, tipo_documento, departamento, municipio, 
                   programa_academico, etnia
            FROM usuarios
            ORDER BY nombres, apellidos
        """)
        usuarios_db = cursor.fetchall()
        
        usuarios_pydantic = []
        for user_data in usuarios_db:
            usuarios_pydantic.append(Usuario(**user_data))
        
        return usuarios_pydantic
        
    except Exception as e:
        print(f"Error al listar usuarios: {e}")
        raise HTTPException(status_code=500, detail=f"Error al listar usuarios: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/", response_model=Usuario, status_code=201)
def crear_usuario(
    usuario_crear: UsuarioCrear, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        clave_hasheada = encriptar_contrasena(usuario_crear.clave)
        
        sql = """
            INSERT INTO usuarios 
            (identificacion, nombres, apellidos, correo_electronico, clave, estado,
             telefono, direccion, fecha_nacimiento, sexo, telefono_emergencia,
             tipo_documento, departamento, municipio, programa_academico, etnia)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        val = (
            usuario_crear.identificacion, usuario_crear.nombres, usuario_crear.apellidos,
            usuario_crear.correo_electronico, clave_hasheada, True, 
            usuario_crear.telefono, usuario_crear.direccion, usuario_crear.fecha_nacimiento,
            usuario_crear.sexo, usuario_crear.telefono_emergencia,
            usuario_crear.tipo_documento, usuario_crear.departamento,
            usuario_crear.municipio, usuario_crear.programa_academico, usuario_crear.etnia
        )
        
        cursor.execute(sql, val)
        conn.commit()
        
        nuevo_id = cursor.lastrowid
        
        return Usuario(id=nuevo_id, **usuario_crear.model_dump(exclude={"clave"}))
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
            raise HTTPException(status_code=409, detail="La identificación o el correo electrónico ya existen.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error inesperado: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.delete("/{id_usuario}", status_code=204) 
def eliminar_usuario(
    id_usuario: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        if id_usuario == usuario_actual.id:
            raise HTTPException(status_code=403, detail="No puedes eliminar tu propia cuenta")


        cursor.execute("DELETE FROM usuario_roles WHERE usuario_id = %s", (id_usuario,))
        

        sql = "DELETE FROM usuarios WHERE id = %s"
        val = (id_usuario,)
        
        cursor.execute(sql, val)
        conn.commit()
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
            
        return 
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar el usuario porque está asignado como responsable de una actividad.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el usuario: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/{id_usuario}", response_model=Usuario)
def obtener_usuario(
    id_usuario: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        sql = """
            SELECT id, identificacion, nombres, apellidos, correo_electronico, 
                   telefono, direccion, fecha_nacimiento, sexo, telefono_emergencia, 
                   estado, tipo_documento, departamento, municipio, 
                   programa_academico, etnia
            FROM usuarios 
            WHERE id = %s
        """
        val = (id_usuario,)
        
        cursor.execute(sql, val)
        usuario = cursor.fetchone()
        
        if not usuario:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
            
        return usuario
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener el usuario: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/{id_usuario}", response_model=Usuario)
def actualizar_usuario(
    id_usuario: int,
    usuario: Usuario, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        sql = """
            UPDATE usuarios SET
                identificacion = %s,
                nombres = %s,
                apellidos = %s,
                correo_electronico = %s,
                estado = %s,
                telefono = %s,
                direccion = %s,
                fecha_nacimiento = %s,
                sexo = %s,
                telefono_emergencia = %s,
                tipo_documento = %s,
                departamento = %s,
                municipio = %s,
                programa_academico = %s,
                etnia = %s
            WHERE id = %s
        """
        val = (
            usuario.identificacion, usuario.nombres, usuario.apellidos,
            usuario.correo_electronico, usuario.estado,
            usuario.telefono, usuario.direccion, usuario.fecha_nacimiento,
            usuario.sexo, usuario.telefono_emergencia,
            usuario.tipo_documento, usuario.departamento,
            usuario.municipio, usuario.programa_academico, usuario.etnia,
            id_usuario 
        )
        
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Usuario no encontrado, no se pudo actualizar")

        conn.commit()
        
        usuario.id = id_usuario
        return usuario
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
            raise HTTPException(status_code=409, detail="La identificación o el correo electrónico ya existen.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el usuario: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()