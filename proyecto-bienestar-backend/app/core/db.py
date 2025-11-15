import mysql.connector
from mysql.connector import pooling # 1. Importa el 'pooling'

# La configuración sigue siendo la misma (¡déjala con 'localhost'!)
db_config = {
    'host': 'localhost',
    'user': 'bienestar_user',     
    'password': 'Andres123',     
    'database': 'bienestar_db'        
}

try:
    # 2. Crea un "pool" de conexiones cuando el servidor arranca
    print("Creando pool de conexiones MySQL...")
    pool = mysql.connector.pooling.MySQLConnectionPool(
        pool_name="bienestar_pool",
        pool_size=5,  # Crea 5 conexiones listas para usar
        pool_reset_session=True,
        **db_config
    )
    print("Pool de conexiones creado con éxito.")

except mysql.connector.Error as err:
    print(f"Error al crear el pool de conexiones: {err}")
    pool = None # Si falla, el pool será None

def get_conn():
    """
    Obtiene una conexión del pool.
    Esta función ahora es 'thread-safe'.
    """
    if pool is None:
        print("Error: El pool de conexiones no está inicializado.")
        return None
        
    try:
        # 3. Pide una conexión prestada del pool
        return pool.get_connection()
    except mysql.connector.Error as err:
        print(f"Error al obtener una conexión del pool: {err}")
        return None