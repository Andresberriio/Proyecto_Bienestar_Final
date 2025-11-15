from app.core.db import get_conn
from app.core.seguridad import encriptar_contrasena
import mysql.connector

print("--- Iniciando script para CREAR O ACTUALIZAR admin ---")

try:
    conn = get_conn()
    cursor = conn.cursor(dictionary=True) 

    identificacion = "123456"
    nombres = "Usuario"
    apellidos = "Administrador"
    correo = "admin@utch.edu.co"
    contrasena_plana = "admin"
    contrasena_hash = encriptar_contrasena(contrasena_plana)
    print("Contraseña 'admin' encriptada.")

    cursor.execute("SELECT id FROM usuarios WHERE identificacion = %s", (identificacion,))
    usuario_existente = cursor.fetchone()

    usuario_id = None

    if usuario_existente:
        usuario_id = usuario_existente['id']
        print(f"Usuario con ID: {usuario_id} ya existe. Actualizando contraseña...")
        
        sql_update = "UPDATE usuarios SET clave = %s WHERE id = %s"
        val_update = (contrasena_hash, usuario_id)
        cursor.execute(sql_update, val_update)
        conn.commit()
        print(f"¡Éxito! Contraseña del usuario '{identificacion}' actualizada.")

    else:
        print(f"Usuario '{identificacion}' no encontrado. Creando nuevo usuario...")
        sql_usuario = """
        INSERT INTO usuarios 
        (identificacion, nombres, apellidos, correo_electronico, clave, estado) 
        VALUES (%s, %s, %s, %s, %s, %s)
        """
        val_usuario = (identificacion, nombres, apellidos, correo, contrasena_hash, True)
        
        cursor.execute(sql_usuario, val_usuario)
        usuario_id = cursor.lastrowid
        print(f"Usuario 'admin' creado con ID: {usuario_id}")
        conn.commit() 

    cursor.execute("SELECT id FROM roles WHERE nombre = 'Administrador'")
    rol = cursor.fetchone()
    
    if not rol:
        print("ERROR: El rol 'Administrador' no se encontró.")
        raise Exception("Rol no encontrado")

    rol_id = rol['id']

    try:
        sql_rol = "INSERT INTO usuario_roles (usuario_id, rol_id) VALUES (%s, %s)"
        val_rol = (usuario_id, rol_id)
        cursor.execute(sql_rol, val_rol)
        conn.commit()
        print("Rol 'Administrador' asignado al usuario.")
    except mysql.connector.Error as err:
        if err.errno == 1062: 
             print("El usuario ya tenía el rol 'Administrador' asignado.")
        else:
             raise

    print("¡Proceso completado!")

except mysql.connector.Error as err:
    print(f"Error de base de datos: {err}")
    conn.rollback()
except Exception as e:
    print(f"Ocurrió un error inesperado: {e}")
finally:
    if 'conn' in locals() and conn.is_connected():
        cursor.close()
        conn.close()
        print("--- Conexión cerrada ---")