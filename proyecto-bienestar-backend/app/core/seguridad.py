from datetime import datetime, timedelta, UTC
from typing import Optional
from jose import jwt, JWTError
from .configuracion import CLAVE_SECRETA, ALGORITMO, MINUTOS_EXPIRACION_TOKEN
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status, Query
from fastapi.security import OAuth2PasswordBearer
from app.models.usuario import Usuario
from app.data.usuarios_data import obtener_usuario_por_identificacion


contexto = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

def encriptar_contrasena(contrasena: str) -> str:
    """Encripta una contraseña usando passlib, truncando a 72 bytes."""
    contrasena_truncada_bytes = contrasena.encode('utf-8')[:72]
    return contexto.hash(contrasena_truncada_bytes)

def verificar_contrasena(contrasena: str, hash_guardado: str) -> bool:
    """Verifica si una contraseña coincide con su hash, truncando a 72 bytes."""
    try:
        contrasena_truncada_bytes = contrasena.encode('utf-8')[:72]
        
        return contexto.verify(contrasena_truncada_bytes, hash_guardado)
    except Exception as e:
        print(f"Error al verificar hash (passlib con truncamiento): {e}")
        return False

    
def crear_token_acceso(nombre_usuario: str, id_usuario: int, minutos: Optional[int] = None) -> str:
    ahora = datetime.now(UTC)
    expira = ahora + timedelta(minutes=minutos or MINUTOS_EXPIRACION_TOKEN)
    carga = {"sub": nombre_usuario, "uid": id_usuario, "exp": expira, "iat": ahora}
    return jwt.encode(carga, CLAVE_SECRETA, algorithm=ALGORITMO)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/autenticacion/iniciar-sesion", auto_error=False)

def obtener_token_flexible(
    token_header: Optional[str] = Depends(oauth2_scheme, use_cache=False),
    token_query: Optional[str] = Query(None, alias="auth_token") 
) -> str:
    if token_header:
        return token_header
    if token_query:
        return token_query
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se proporcionó token de autenticación"
    )

def obtener_usuario_actual(token: str = Depends(obtener_token_flexible)) -> Usuario:
    error_credenciales = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token inválido o expirado",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        datos = jwt.decode(token, CLAVE_SECRETA, algorithms=[ALGORITMO])
        identificacion = datos.get("sub")
        uid = datos.get("uid")
        if not identificacion or not uid:
            raise error_credenciales
    except JWTError:
        raise error_credenciales
    usuario_bd = obtener_usuario_por_identificacion(identificacion)
    if not usuario_bd:
        raise error_credenciales
    return Usuario(**usuario_bd.model_dump())