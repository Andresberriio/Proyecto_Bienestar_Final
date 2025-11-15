from typing import Optional
from app.core.db import get_conn
from app.models.usuario import UsuarioEnBD, UsuarioCrear 
import mysql.connector

def obtener_rol_por_nombre(nombre_rol: str) -> Optional[int]:
    """
    Busca el ID de un rol por su nombre.
    """
    conn = get_conn()
    cursor = conn.cursor(dictionary=True)
    
    try:
        consulta = "SELECT id FROM roles WHERE nombre = %s LIMIT 1"
        cursor.execute(consulta, (nombre_rol,))
        fila = cursor.fetchone()
        
        return fila['id'] if fila else None
    except Exception as e:
        print(f"Error al obtener ID del rol: {e}")
        return None
    finally:
        cursor.close()
        conn.close()

def crear_usuario_con_rol(usuario: UsuarioCrear, clave_hasheada: str, rol_id: int) -> Optional[int]:
    """
    Inserta un nuevo usuario y le asigna un rol en una única transacción.
    Retorna el ID del usuario creado o None si falla.
    """
    conn = get_conn()
    cursor = conn.cursor()
    
    try:
        sql_usuario = """
            INSERT INTO usuarios 
            (identificacion, nombres, apellidos, correo_electronico, clave, estado,
             telefono, direccion, fecha_nacimiento, sexo, telefono_emergencia,
             tipo_documento, departamento, municipio, programa_academico, etnia)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        val_usuario = (
            usuario.identificacion, usuario.nombres, usuario.apellidos,
            usuario.correo_electronico, clave_hasheada, True, 
            usuario.telefono, usuario.direccion, usuario.fecha_nacimiento,
            usuario.sexo, usuario.telefono_emergencia,
            usuario.tipo_documento, usuario.departamento,
            usuario.municipio, usuario.programa_academico, usuario.etnia
        )
        
        cursor.execute(sql_usuario, val_usuario)
        usuario_id = cursor.lastrowid
        
        sql_rol = "INSERT INTO usuario_roles (usuario_id, rol_id) VALUES (%s, %s)"
        val_rol = (usuario_id, rol_id)
        cursor.execute(sql_rol, val_rol)
        
        conn.commit()
        return usuario_id
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
            raise
        print(f"Error de base de datos al crear usuario y rol: {err}")
        return None
    except Exception as e:
        conn.rollback()
        print(f"Error inesperado al crear usuario y rol: {e}")
        return None
    finally:
        cursor.close()
        conn.close()


def obtener_usuario_por_identificacion(identificacion: str) -> Optional[UsuarioEnBD]:
    """
    Busca un usuario en la base de datos usando su número de identificación.
    """
    conn = get_conn()
    cursor = conn.cursor(dictionary=True) 
    
    try:
        consulta = """
            SELECT id, identificacion, nombres, apellidos, correo_electronico, clave,
                   telefono, direccion, fecha_nacimiento, sexo, telefono_emergencia,
                   estado, tipo_documento, departamento, municipio, programa_academico, etnia
            FROM usuarios
            WHERE identificacion = %s
            LIMIT 1
        """
        cursor.execute(consulta, (identificacion,))
        fila = cursor.fetchone()
        
        if not fila:
            return None

        return UsuarioEnBD(**fila)
        
    except Exception as e:
        print(f"Error al obtener usuario por identificación: {e}")
        return None
    finally:
        cursor.close()
        conn.close()

def obtener_roles_de_usuario(usuario_id: int) -> list[str]:
    """
    Obtiene la lista de nombres de roles de un usuario.
    """
    conn = get_conn()
    cursor = conn.cursor(dictionary=True)
    
    try:
        consulta = """
            SELECT r.nombre
            FROM roles r
            INNER JOIN usuario_roles ur ON r.id = ur.rol_id
            WHERE ur.usuario_id = %s
        """
        cursor.execute(consulta, (usuario_id,))
        filas = cursor.fetchall()
        
        return [fila['nombre'] for fila in filas]
        
    except Exception as e:
        print(f"Error al obtener roles de usuario: {e}")
        return []
    finally:
        cursor.close()
        conn.close()

def actualizar_clave(usuario_id: int, nueva_clave_hash: str) -> bool:
    """
    Actualiza la clave hasheada del usuario en la base de datos.
    Retorna True si la actualización fue exitosa.
    """
    conn = get_conn()
    cursor = conn.cursor()
    
    try:
        sql = "UPDATE usuarios SET clave = %s WHERE id = %s"
        val = (nueva_clave_hash, usuario_id)
        cursor.execute(sql, val)
        conn.commit()
        
        return cursor.rowcount > 0
    except Exception as e:
        conn.rollback()
        print(f"Error al actualizar la clave: {e}")
        return False
    finally:
        cursor.close()
        conn.close()