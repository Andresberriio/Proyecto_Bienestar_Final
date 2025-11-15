from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.db import get_conn
from app.models.usuario import Usuario
from app.models.constancia import Constancia, ConstanciaBase, ConstanciaDetalle
from app.core.seguridad import obtener_usuario_actual 
from datetime import date
import mysql.connector
import uuid 
from fastapi.responses import StreamingResponse
import io
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch

router = APIRouter(
    prefix="/constancias",
    tags=["Constancias"],
    dependencies=[Depends(obtener_usuario_actual)]
)

@router.get("/", response_model=List[ConstanciaDetalle])
def listar_constancias(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                c.id, c.fecha_emision, c.codigo_verificacion, c.horas_certificadas, c.estado,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre,
                u.identificacion AS usuario_documento,
                a.nombre AS actividad_nombre
            FROM constancias c
            JOIN inscripciones i ON c.inscripcion_id = i.id
            JOIN usuarios u ON i.usuario_id = u.id
            JOIN actividades a ON i.actividad_id = a.id
            ORDER BY c.fecha_emision DESC
        """
        
        cursor.execute(consulta)
        constancias = cursor.fetchall()
        
        return constancias
        
    except Exception as e:
        print(f"Error al listar constancias: {e}")
        raise HTTPException(status_code=500, detail=f"Error al listar constancias: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/", response_model=Constancia, status_code=201)
def generar_constancia(
    constancia_base: ConstanciaBase,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    try:
        conn = get_conn()
        cursor = conn.cursor()
        
        codigo_unico = str(uuid.uuid4())
        
        sql = """
            INSERT INTO constancias 
            (inscripcion_id, fecha_emision, codigo_verificacion, horas_certificadas, estado, observaciones) 
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        val = (
            constancia_base.inscripcion_id,
            constancia_base.fecha_emision,
            codigo_unico, 
            constancia_base.horas_certificadas,
            constancia_base.estado or 'Generada',
            constancia_base.observaciones
        )
        
        cursor.execute(sql, val)
        conn.commit()
        
        nuevo_id = cursor.lastrowid
        
        return Constancia(
            id=nuevo_id,
            codigo_verificacion=codigo_unico, 
            **constancia_base.model_dump()
        )
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
            raise HTTPException(status_code=409, detail="Ya existe una constancia para esta inscripción.")
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error inesperado: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()


def get_constancia_detalle(id_constancia: int):
    conn = get_conn()
    cursor = conn.cursor(dictionary=True)
    try:
        consulta = """
            SELECT 
                c.id, c.fecha_emision, c.codigo_verificacion, c.horas_certificadas, c.estado,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre,
                u.identificacion AS usuario_documento,
                a.nombre AS actividad_nombre,
                c.observaciones
            FROM constancias c
            JOIN inscripciones i ON c.inscripcion_id = i.id
            JOIN usuarios u ON i.usuario_id = u.id
            JOIN actividades a ON i.actividad_id = a.id
            WHERE c.id = %s
        """
        cursor.execute(consulta, (id_constancia,))
        constancia = cursor.fetchone()
        return constancia
    finally:
        cursor.close()
        conn.close()

@router.get(
    "/{id_constancia}/pdf", 
    response_class=StreamingResponse,
    tags=["Constancias"] 
)
def generar_constancia_pdf(
    id_constancia: int,
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Genera y devuelve un archivo PDF para una constancia específica.
    """
    try:
        constancia = get_constancia_detalle(id_constancia)
        
        if not constancia:
            raise HTTPException(status_code=404, detail="Constancia no encontrada")

        buffer = io.BytesIO()
        p = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter 

        p.setFont("Helvetica-Bold", 16)
        p.drawCentredString(width / 2.0, height - inch, "UNIVERSIDAD TECNOLÓGICA DEL CHOCÓ")
        
        p.setFont("Helvetica-Bold", 14)
        p.drawCentredString(width / 2.0, height - 1.5 * inch, "OFICINA DE BIENESTAR UNIVERSITARIO")
        
        p.setFont("Helvetica-Bold", 18)
        p.drawCentredString(width / 2.0, height - 2.5 * inch, "CONSTANCIA DE PARTICIPACIÓN")

        p.setFont("Helvetica", 12)
        y_position = height - 4 * inch
        
        text = p.beginText()
        text.setTextOrigin(1.25 * inch, y_position)
        text.setFont("Helvetica", 12)
        text.setLeading(18) 
        
        text.textLine(f"El Jefe de la Oficina de Bienestar Universitario de la UTCH hace constar que:")
        text.textLine("")
        
        text.setFont("Helvetica-Bold", 14)
        text.textLine(f"     {constancia['usuario_nombre'].upper()}")
        
        text.setFont("Helvetica", 12)
        text.textLine(f"     Identificado(a) con documento N° {constancia['usuario_documento']}")
        text.textLine("")
        text.textLine(f"Participó en la actividad extracurricular:")
        
        text.setFont("Helvetica-Bold", 14)
        text.textLine(f"     '{constancia['actividad_nombre'].upper()}'")
        
        text.setFont("Helvetica", 12)
        text.textLine(f"Cumpliendo con una intensidad horaria de {constancia['horas_certificadas']} horas.")
        text.textLine("")
        
        fecha_str = constancia['fecha_emision'].strftime("%d de %m de %Y") 
        text.textLine(f"Se expide en Quibdó, a los {fecha_str}.")
        
        p.drawText(text)
        
        p.setFont("Helvetica-Oblique", 9)
        p.drawString(1.25 * inch, 1.5 * inch, f"Observaciones: {constancia.get('observaciones') or 'Ninguna'}")
        p.drawString(1.25 * inch, 1 * inch, f"Código de Verificación: {constancia['codigo_verificacion']}")
        p.drawString(1.25 * inch, 0.8 * inch, "Verifique este documento en www.utch.edu.co/bienestar/verificar")

        p.showPage()
        p.save()
        buffer.seek(0)
        
        filename = f"constancia_{constancia['usuario_documento']}.pdf"
        return StreamingResponse(
            buffer, 
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )

    except Exception as e:
        print(f"Error al generar PDF: {e}")
        raise HTTPException(status_code=500, detail=f"Error al generar el PDF: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()