import sqlite3

DB_FILE = 'indian_foods.db'
TABLE_NAME = 'foods'
# **CRITICAL FIX**: Using the CORRECT column name
COLUMN_TO_INDEX = 'serving_energy_kcal'

print(f"--- Adding index to '{DB_FILE}' on column '{COLUMN_TO_INDEX}' ---")

try:
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    index_name = f'idx_{COLUMN_TO_INDEX}'
    cursor.execute(f"CREATE INDEX IF NOT EXISTS {index_name} ON {TABLE_NAME}({COLUMN_TO_INDEX});")
    
    conn.commit()
    print("✅ --- SUCCESS! --- ✅")
    print("Index has been created. The database is now optimized.")

except Exception as e:
    print(f"❌ ERROR: Could not create index: {e}")

finally:
    if 'conn' in locals() and conn:
        conn.close()