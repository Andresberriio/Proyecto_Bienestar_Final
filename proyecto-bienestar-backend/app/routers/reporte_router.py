from fastapi.responses import StreamingResponse
import io
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.units import inch
from reportlab.lib import colors
from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.db import get_conn
from app.models.usuario import Usuario
from app.models.reporte import FiltrosReporte, ReporteActividadDetalle, ReporteEstadoActividad
from app.core.seguridad import obtener_usuario_actual 
from datetime import date

router = APIRouter(
    prefix="/reportes",
    tags=["Reportes"],
    dependencies=[Depends(obtener_usuario_actual)]
)

@router.post("/actividades-detallado", response_model=List[ReporteActividadDetalle])
def generar_reporte_actividades(
    filtros: FiltrosReporte, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Genera un reporte detallado de actividades con conteo de
    inscritos y asistentes, aplicando filtros opcionales.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        sql = """
            SELECT 
                a.id,
                a.nombre,
                a.fecha_inicio,
                a.estado,
                p.nombre AS programa_nombre,
                CONCAT(u.nombres, ' ', u.apellidos) AS responsable_nombre,
                
                -- Subconsulta para contar inscritos
                (SELECT COUNT(i.id) 
                 FROM inscripciones i 
                 WHERE i.actividad_id = a.id) AS total_inscritos,
                 
                -- Subconsulta para contar asistencia
                (SELECT COUNT(DISTINCT asis.inscripcion_id) 
                 FROM asistencia asis
                 JOIN inscripciones i2 ON asis.inscripcion_id = i2.id
                 WHERE i2.actividad_id = a.id AND asis.estado = 'Presente') AS total_asistentes
                 
            FROM actividades a
            LEFT JOIN programas p ON a.programa_id = p.id
            LEFT JOIN usuarios u ON a.responsable_id = u.id
        """
        
        condiciones = []
        valores = []
        
        if filtros.fecha_inicio:
            condiciones.append("a.fecha_inicio >= %s")
            valores.append(filtros.fecha_inicio)
            
        if filtros.fecha_fin:
            condiciones.append("a.fecha_inicio <= %s")
            valores.append(filtros.fecha_fin)
            
        if filtros.programa_id:
            condiciones.append("a.programa_id = %s")
            valores.append(filtros.programa_id)
            
        if filtros.tipo_actividad_id:
            condiciones.append("a.tipo_actividad_id = %s")
            valores.append(filtros.tipo_actividad_id)
            
        if filtros.estado:
            condiciones.append("a.estado = %s")
            valores.append(filtros.estado)
            
        if condiciones:
            sql += " WHERE " + " AND ".join(condiciones)
            
        sql += " ORDER BY a.fecha_inicio DESC"
        
        cursor.execute(sql, tuple(valores))
        reporte = cursor.fetchall()
        
        return reporte
        
    except Exception as e:

        
        raise HTTPException(status_code=500, detail=f"Error al generar el reporte: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.get("/actividades-por-estado", response_model=List[ReporteEstadoActividad])
def obtener_reporte_por_estado(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Obtiene el conteo de actividades agrupadas por su estado
    para el gráfico de pastel del dashboard de reportes.
    """
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        consulta = """
            SELECT 
                estado, 
                COUNT(id) AS total
            FROM actividades
            WHERE estado IS NOT NULL AND estado != ''
            GROUP BY estado
            ORDER BY total DESC
        """
        
        cursor.execute(consulta)
        datos_grafico = cursor.fetchall()
        
        return datos_grafico
        
    except Exception as e:
        print(f"Error al obtener reporte por estado: {e}")
        raise HTTPException(status_code=500, detail=f"Error al obtener datos del gráfico: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

@router.post("/actividades-pdf", response_class=StreamingResponse)
def generar_reporte_actividades_pdf(
    filtros: FiltrosReporte, 
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    """
    Genera un reporte detallado de actividades en PDF,
    aplicando los mismos filtros que el reporte web.
    """
    
    try:
        conn = get_conn()
        cursor = conn.cursor(dictionary=True)
        
        sql = """
            SELECT 
                a.id, a.nombre, a.fecha_inicio, a.estado,
                p.nombre AS programa_nombre,
                CONCAT(u.nombres, ' ', u.apellidos) AS responsable_nombre,
                (SELECT COUNT(i.id) FROM inscripciones i WHERE i.actividad_id = a.id) AS total_inscritos,
                (SELECT COUNT(DISTINCT asis.inscripcion_id) 
                 FROM asistencia asis
                 JOIN inscripciones i2 ON asis.inscripcion_id = i2.id
                 WHERE i2.actividad_id = a.id AND asis.estado = 'Presente') AS total_asistentes
            FROM actividades a
            LEFT JOIN programas p ON a.programa_id = p.id
            LEFT JOIN usuarios u ON a.responsable_id = u.id
        """
        
        condiciones = []
        valores = []
        
        if filtros.fecha_inicio:
            condiciones.append("a.fecha_inicio >= %s")
            valores.append(filtros.fecha_inicio)
        if filtros.fecha_fin:
            condiciones.append("a.fecha_inicio <= %s")
            valores.append(filtros.fecha_fin)
        if filtros.programa_id:
            condiciones.append("a.programa_id = %s")
            valores.append(filtros.programa_id)
        if filtros.tipo_actividad_id:
            condiciones.append("a.tipo_actividad_id = %s")
            valores.append(filtros.tipo_actividad_id)
        if filtros.estado:
            condiciones.append("a.estado = %s")
            valores.append(filtros.estado)
            
        if condiciones:
            sql += " WHERE " + " AND ".join(condiciones)
        sql += " ORDER BY a.fecha_inicio DESC"
        
        cursor.execute(sql, tuple(valores))
        reporte_data = cursor.fetchall()
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener datos del reporte: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

    if not reporte_data:
        raise HTTPException(status_code=404, detail="No se encontraron datos para los filtros seleccionados")

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(letter), topMargin=inch, bottomMargin=inch)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("Reporte Detallado de Actividades", styles['h1']))
    
    table_data = [
        ["Actividad", "Programa", "Fecha Inicio", "Estado", "Responsable", "Inscritos", "Asistentes"]
    ]
    
    for item in reporte_data:
        table_data.append([
            item['nombre'],
            item['programa_nombre'] or 'N/A',
            str(item['fecha_inicio']) if item['fecha_inicio'] else 'N/A',
            item['estado'] or 'N/A',
            item['responsable_nombre'] or 'N/A',
            str(item['total_inscritos']),
            str(item['total_asistentes'])
        ])
    
    col_widths = [2.5*inch, 1.5*inch, 1*inch, 1*inch, 2*inch, 0.7*inch, 0.7*inch]
    
    t = Table(table_data, colWidths=col_widths)
    
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#1d9546")), 
        ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0,0), (-1,0), 12),
        ('BACKGROUND', (0,1), (-1,-1), colors.HexColor("#f4f4f4")),
        ('GRID', (0,0), (-1,-1), 1, colors.black),
        ('BOX', (0,0), (-1,-1), 1, colors.black),
    ]))
    
    story.append(t)
    doc.build(story)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer, 
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=reporte_actividades.pdf"}
    )