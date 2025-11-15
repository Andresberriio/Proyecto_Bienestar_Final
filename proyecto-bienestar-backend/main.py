
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import autenticacion_router
from app.routers import actividad_router
from app.routers import catalogos_router  
from app.routers import inscripcion_router
from app.routers import asistencia_router
from app.routers import entrenamiento_router
from app.routers import usuario_router
from app.routers import rol_router
from app.routers import dashboard_router
from app.routers import reporte_router
from app.routers import constancia_router

app = FastAPI(
    title="API de Bienestar Universitario UTCH",
)

app.add_middleware(
    CORSMiddleware,  
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"], 
)
app.include_router(autenticacion_router.router)
app.include_router(actividad_router.router)
app.include_router(catalogos_router.router) 
app.include_router(inscripcion_router.router)
app.include_router(asistencia_router.router)
app.include_router(entrenamiento_router.router)
app.include_router(usuario_router.router)
app.include_router(usuario_router.router_publico)  
app.include_router(rol_router.router)
app.include_router(dashboard_router.router)
app.include_router(reporte_router.router)
app.include_router(constancia_router.router)

@app.get("/")
def read_root():
    return {"bienvenido": "API de Bienestar Universitario UTCH funcionando"}