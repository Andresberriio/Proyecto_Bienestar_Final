from fastapi import APIRouter, HTTPException, status, Form, Depends
from app.models.autenticacion import Token
from app.models.usuario import Usuario
from app.core.seguridad import verificar_contrasena, crear_token_acceso
from app.data.usuarios_data import obtener_usuario_por_identificacion, obtener_roles_de_usuario, actualizar_clave 
from app.models.autenticacion import Token, CambioClave 
from app.core.seguridad import obtener_usuario_actual 

router = APIRouter(
    prefix="/autenticacion",
    tags=["Autenticación"] 
)

@router.post("/cambiar-clave", status_code=204)
def cambiar_clave(
    datos: CambioClave,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Permite al usuario actual cambiar su contraseña.
    Requiere la contraseña actual para validación.
    """
    
    usuario_bd = obtener_usuario_por_identificacion(usuario_actual.identificacion)
    
    if not usuario_bd:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
        
    if not verificar_contrasena(datos.clave_actual, usuario_bd.clave):
        raise HTTPException(status_code=401, detail="La contraseña actual es incorrecta.")
        
    nueva_clave_hash = encriptar_contrasena(datos.nueva_clave)
    
    if not actualizar_clave(usuario_actual.id, nueva_clave_hash):
        raise HTTPException(status_code=500, detail="Error al actualizar la contraseña en la BD.")
        
    return

@router.post("/iniciar-sesion", response_model=Token)
def iniciar_sesion(
    username: str = Form(...),  
    password: str = Form(...)   
):
    usuario = obtener_usuario_por_identificacion(username)
    
    if not usuario or not verificar_contrasena(password, usuario.clave):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Identificación o contraseña incorrectos"
        )
        
    roles = obtener_roles_de_usuario(usuario.id)
    
    access_token = crear_token_acceso(
        nombre_usuario=usuario.identificacion,
        id_usuario=usuario.id
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        es_administrador="Administrador" in roles,
        es_secretaria="Secretaria" in roles,
        es_responsable="Responsable" in roles,
        es_docente="Docente" in roles,
        es_estudiante="Estudiante" in roles,
        es_egresado="Egresado" in roles
    )


@router.get("/mi-perfil", response_model=Usuario)
def obtener_mi_perfil(
    usuario_actual: Usuario = Depends(obtener_usuario_actual) 
):
    """
    Devuelve los datos del usuario que está autenticado actualmente (basado en el token).
    """
    return usuario_actual
