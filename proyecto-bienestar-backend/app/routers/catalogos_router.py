from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.db import get_conn
from app.models.usuario import Usuario
from app.models.programa import Programa
from app.models.tipo_actividad import TipoActividad
from app.models.programa_academico import ProgramaAcademico
from app.models.tipo_documento import TipoDocumento
from app.models.departamento import Departamento
from app.models.municipio import Municipio, MunicipioDetalle
from app.models.etnia import Etnia 
from app.models.genero import Genero 
from app.models.subprograma import Subprograma, SubprogramaDetalle
from app.core.seguridad import obtener_usuario_actual 
import mysql.connector

router = APIRouter(
    prefix="/catalogos", 
    tags=["Catálogos"],
)


@router.get("/programas", response_model=List[Programa])
def listar_programas(): 
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM programas ORDER BY nombre")
        programas = cursor.fetchall()
        return programas
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar programas")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/tipos-actividad", response_model=List[TipoActividad])
def listar_tipos_actividad(): 
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM tipos_actividad ORDER BY nombre")
        tipos = cursor.fetchall()
        return tipos
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar tipos de actividad")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/responsables", response_model=List[Usuario]) 
def listar_responsables():
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        sql = """
            SELECT id, identificacion, nombres, apellidos, correo_electronico, 
                   telefono, direccion, fecha_nacimiento, sexo, telefono_emergencia, 
                   estado, tipo_documento, departamento, municipio, 
                   programa_academico, etnia
            FROM usuarios
            WHERE estado = 1
            ORDER BY nombres
        """
        cursor.execute(sql)
        responsables = cursor.fetchall()
        return responsables
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar responsables")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/programas-academicos", response_model=List[ProgramaAcademico])
def listar_programas_academicos(): 
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM programas_academicos ORDER BY nombre")
        programas_db = cursor.fetchall() 
        
        programas_pydantic = [ProgramaAcademico(**prog) for prog in programas_db]
        return programas_pydantic
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar programas académicos")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/tipos-documento", response_model=List[TipoDocumento])
def listar_tipos_documento(): 
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM tipos_documento ORDER BY nombre")
        documentos_db = cursor.fetchall() 
        documentos_pydantic = [TipoDocumento(**doc) for doc in documentos_db]
        return documentos_pydantic
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar tipos de documento")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/departamentos", response_model=List[Departamento])
def listar_departamentos(): 
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM departamentos ORDER BY nombre")
        departamentos_db = cursor.fetchall()
        
        departamentos_pydantic = [Departamento(**dep) for dep in departamentos_db]
        return departamentos_pydantic
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar departamentos")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/municipios", response_model=List[MunicipioDetalle])
def listar_municipios(): 
    """ Lista TODOS los municipios con el nombre de su departamento """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        consulta = """
            SELECT m.*, d.nombre AS departamento_nombre
            FROM municipios m
            JOIN departamentos d ON m.departamento_id = d.id
            ORDER BY d.nombre, m.nombre
        """
        cursor.execute(consulta)
        municipios = cursor.fetchall()
        return municipios
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar municipios")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/municipios/por-departamento/{id_depto}", response_model=List[Municipio])
def listar_municipios_por_departamento( 
    id_depto: int,
):
    """ 
    Ruta especial: Lista solo los municipios de un departamento específico.
    Usado para el formulario de usuarios.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM municipios WHERE departamento_id = %s ORDER BY nombre", (id_depto,))
        municipios = cursor.fetchall()
        return municipios
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar municipios por departamento")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/etnias", response_model=List[Etnia])
def listar_etnias(): 
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM etnias ORDER BY nombre")
        etnias_db = cursor.fetchall()
        
        etnias_pydantic = [Etnia(**etnia) for etnia in etnias_db]
        return etnias_pydantic
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar etnias")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/generos", response_model=List[Genero])
def listar_generos(): 
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM generos ORDER BY nombre")
        generos_db = cursor.fetchall()
        
        generos_pydantic = [Genero(**gen) for gen in generos_db]
        return generos_pydantic
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar géneros")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/subprogramas", response_model=List[SubprogramaDetalle])
def listar_subprogramas(): 
    """ Lista TODOS los subprogramas con el nombre de su programa padre """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        consulta = """
            SELECT s.*, p.nombre AS programa_nombre
            FROM subprogramas s
            JOIN programas p ON s.programa_id = p.id
            ORDER BY p.nombre, s.nombre
        """
        cursor.execute(consulta)
        subprogramas = cursor.fetchall()
        return subprogramas
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar subprogramas")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/subprogramas/por-programa/{id_programa}", response_model=List[Subprograma])
def listar_subprogramas_por_programa( 
    id_programa: int,
):
    """ 
    Ruta especial: Lista solo los subprogramas de un programa específico.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM subprogramas WHERE programa_id = %s ORDER BY nombre", (id_programa,))
        subprogramas = cursor.fetchall()
        return subprogramas
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al listar subprogramas por programa")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


@router.post("/programas", response_model=Programa, status_code=201)
def crear_programa(
    programa: Programa,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO programas (nombre, descripcion) VALUES (%s, %s)"
        val = (programa.nombre, programa.descripcion)
        cursor.execute(sql, val)
        conn.commit()
        programa.id = cursor.lastrowid
        return programa
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear el programa: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/programas/{id_programa}", response_model=Programa)
def actualizar_programa(
    id_programa: int,
    programa: Programa,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE programas SET nombre = %s, descripcion = %s WHERE id = %s"
        val = (programa.nombre, programa.descripcion, id_programa)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Programa no encontrado")
            
        conn.commit()
        programa.id = id_programa
        return programa
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el programa: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/programas/{id_programa}", status_code=204)
def eliminar_programa(
    id_programa: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM programas WHERE id = %s", (id_programa,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Programa no encontrado")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar el programa porque está siendo usado por una actividad.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el programa: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/tipos-actividad", response_model=TipoActividad, status_code=201)
def crear_tipo_actividad(
    tipo: TipoActividad,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO tipos_actividad (nombre, descripcion) VALUES (%s, %s)"
        val = (tipo.nombre, tipo.descripcion)
        cursor.execute(sql, val)
        conn.commit()
        tipo.id = cursor.lastrowid
        return tipo
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear el tipo de actividad: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/tipos-actividad/{id_tipo}", response_model=TipoActividad)
def actualizar_tipo_actividad(
    id_tipo: int,
    tipo: TipoActividad,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE tipos_actividad SET nombre = %s, descripcion = %s WHERE id = %s"
        val = (tipo.nombre, tipo.descripcion, id_tipo)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Tipo de actividad no encontrado")
            
        conn.commit()
        tipo.id = id_tipo
        return tipo
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el tipo de actividad: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/tipos-actividad/{id_tipo}", status_code=204)
def eliminar_tipo_actividad(
    id_tipo: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM tipos_actividad WHERE id = %s", (id_tipo,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Tipo de actividad no encontrado")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar porque está siendo usado por una actividad.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el tipo de actividad: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/programas-academicos", response_model=ProgramaAcademico, status_code=201)
def crear_programa_academico(
    programa: ProgramaAcademico,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO programas_academicos (nombre, descripcion) VALUES (%s, %s)"
        val = (programa.nombre, programa.descripcion)
        cursor.execute(sql, val)
        conn.commit()
        programa.id = cursor.lastrowid
        return programa
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062:
             raise HTTPException(status_code=409, detail="El nombre del programa académico ya existe.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear el programa académico: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/programas-academicos/{id_programa}", response_model=ProgramaAcademico)
def actualizar_programa_academico(
    id_programa: int,
    programa: ProgramaAcademico,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE programas_academicos SET nombre = %s, descripcion = %s WHERE id = %s"
        val = (programa.nombre, programa.descripcion, id_programa)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Programa académico no encontrado")
            
        conn.commit()
        programa.id = id_programa
        return programa
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el programa académico: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/programas-academicos/{id_programa}", status_code=204)
def eliminar_programa_academico(
    id_programa: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM programas_academicos WHERE id = %s", (id_programa,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Programa académico no encontrado")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar porque está siendo usado por un usuario.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el programa académico: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/tipos-documento", response_model=TipoDocumento, status_code=201)
def crear_tipo_documento(
    documento: TipoDocumento,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO tipos_documento (nombre, descripcion) VALUES (%s, %s)"
        val = (documento.nombre, documento.descripcion)
        cursor.execute(sql, val)
        conn.commit()
        documento.id = cursor.lastrowid
        return documento
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
             raise HTTPException(status_code=409, detail="El nombre del tipo de documento ya existe.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear el tipo de documento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/tipos-documento/{id_documento}", response_model=TipoDocumento)
def actualizar_tipo_documento(
    id_documento: int,
    documento: TipoDocumento,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE tipos_documento SET nombre = %s, descripcion = %s WHERE id = %s"
        val = (documento.nombre, documento.descripcion, id_documento)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Tipo de documento no encontrado")
            
        conn.commit()
        documento.id = id_documento
        return documento
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el tipo de documento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/tipos-documento/{id_documento}", status_code=204)
def eliminar_tipo_documento(
    id_documento: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM tipos_documento WHERE id = %s", (id_documento,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Tipo de documento no encontrado")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar porque está siendo usado por un usuario.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el tipo de documento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/departamentos", response_model=Departamento, status_code=201)
def crear_departamento(
    departamento: Departamento,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO departamentos (nombre, descripcion) VALUES (%s, %s)"
        val = (departamento.nombre, departamento.descripcion)
        cursor.execute(sql, val)
        conn.commit()
        departamento.id = cursor.lastrowid
        return departamento
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
             raise HTTPException(status_code=409, detail="El nombre del departamento ya existe.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear el departamento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/departamentos/{id_departamento}", response_model=Departamento)
def actualizar_departamento(
    id_departamento: int,
    departamento: Departamento,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE departamentos SET nombre = %s, descripcion = %s WHERE id = %s"
        val = (departamento.nombre, departamento.descripcion, id_departamento)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Departamento no encontrado")
            
        conn.commit()
        departamento.id = id_departamento
        return departamento
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el departamento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/departamentos/{id_departamento}", status_code=204)
def eliminar_departamento(
    id_departamento: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM departamentos WHERE id = %s", (id_departamento,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Departamento no encontrado")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar porque está siendo usado por un usuario o municipio.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el departamento: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/municipios", response_model=Municipio, status_code=201)
def crear_municipio(
    municipio: Municipio,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO municipios (nombre, descripcion, departamento_id) VALUES (%s, %s, %s)"
        val = (municipio.nombre, municipio.descripcion, municipio.departamento_id)
        cursor.execute(sql, val)
        conn.commit()
        municipio.id = cursor.lastrowid
        return municipio
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
             raise HTTPException(status_code=409, detail="El nombre del municipio ya existe para ese departamento.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear el municipio: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/municipios/{id_municipio}", response_model=Municipio)
def actualizar_municipio(
    id_municipio: int,
    municipio: Municipio,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE municipios SET nombre = %s, descripcion = %s, departamento_id = %s WHERE id = %s"
        val = (municipio.nombre, municipio.descripcion, municipio.departamento_id, id_municipio)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Municipio no encontrado")
            
        conn.commit()
        municipio.id = id_municipio
        return municipio
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el municipio: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/municipios/{id_municipio}", status_code=204)
def eliminar_municipio(
    id_municipio: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM municipios WHERE id = %s", (id_municipio,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Municipio no encontrado")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar porque está siendo usado por un usuario.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el municipio: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/etnias", response_model=Etnia, status_code=201)
def crear_etnia(
    etnia: Etnia,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO etnias (nombre, descripcion) VALUES (%s, %s)"
        val = (etnia.nombre, etnia.descripcion)
        cursor.execute(sql, val)
        conn.commit()
        etnia.id = cursor.lastrowid
        return etnia
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
             raise HTTPException(status_code=409, detail="El nombre de la etnia ya existe.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear la etnia: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/etnias/{id_etnia}", response_model=Etnia)
def actualizar_etnia(
    id_etnia: int,
    etnia: Etnia,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE etnias SET nombre = %s, descripcion = %s WHERE id = %s"
        val = (etnia.nombre, etnia.descripcion, id_etnia)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Etnia no encontrada")
            
        conn.commit()
        etnia.id = id_etnia
        return etnia
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar la etnia: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/etnias/{id_etnia}", status_code=204)
def eliminar_etnia(
    id_etnia: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM etnias WHERE id = %s", (id_etnia,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Etnia no encontrada")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar porque está siendo usada por un usuario.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar la etnia: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/generos", response_model=Genero, status_code=201)
def crear_genero(
    genero: Genero,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO generos (nombre, descripcion) VALUES (%s, %s)"
        val = (genero.nombre, genero.descripcion)
        cursor.execute(sql, val)
        conn.commit()
        genero.id = cursor.lastrowid
        return genero
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
             raise HTTPException(status_code=409, detail="El nombre del género ya existe.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear el género: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/generos/{id_genero}", response_model=Genero)
def actualizar_genero(
    id_genero: int,
    genero: Genero,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE generos SET nombre = %s, descripcion = %s WHERE id = %s"
        val = (genero.nombre, genero.descripcion, id_genero)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Género no encontrado")
            
        conn.commit()
        genero.id = id_genero
        return genero
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el género: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/generos/{id_genero}", status_code=204)
def eliminar_genero(
    id_genero: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM generos WHERE id = %s", (id_genero,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Género no encontrado")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar porque está siendo usado por un usuario.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el género: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/subprogramas", response_model=Subprograma, status_code=201)
def crear_subprograma(
    subprograma: Subprograma,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "INSERT INTO subprogramas (nombre, descripcion, programa_id) VALUES (%s, %s, %s)"
        val = (subprograma.nombre, subprograma.descripcion, subprograma.programa_id)
        cursor.execute(sql, val)
        conn.commit()
        subprograma.id = cursor.lastrowid
        return subprograma
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
             raise HTTPException(status_code=409, detail="El nombre del subprograma ya existe para ese programa.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear el subprograma: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.put("/subprogramas/{id_subprograma}", response_model=Subprograma)
def actualizar_subprograma(
    id_subprograma: int,
    subprograma: Subprograma,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        sql = "UPDATE subprogramas SET nombre = %s, descripcion = %s, programa_id = %s WHERE id = %s"
        val = (subprograma.nombre, subprograma.descripcion, subprograma.programa_id, id_subprograma)
        cursor.execute(sql, val)
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Subprograma no encontrado")
            
        conn.commit()
        subprograma.id = id_subprograma
        return subprograma
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar el subprograma: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.delete("/subprogramas/{id_subprograma}", status_code=204)
def eliminar_subprograma(
    id_subprograma: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM subprogramas WHERE id = %s", (id_subprograma,))
        
        if cursor.rowcount == 0:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Subprograma no encontrado")
        
        conn.commit()
        return
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1451: 
            raise HTTPException(status_code=409, detail="No se puede eliminar porque está siendo usado por una actividad.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar el subprograma: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()