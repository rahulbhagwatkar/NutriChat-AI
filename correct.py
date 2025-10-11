
import sqlite3

DB_FILE = 'indian_foods.db'

# These are all the nutritional columns that need to be corrected.
COLUMNS_TO_CORRECT = [
    'serving_energy_kcal'
]

print(f"--- Starting Database Decimal Correction for '{DB_FILE}' ---")
conn = None
try:
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    for column in COLUMNS_TO_CORRECT:
        print(f"Updating column: {column}...")
        # This SQL command divides every value in the column by 10
        sql_update_query = f"UPDATE foods SET {column} = {column} / 10.0 WHERE {column} IS NOT NULL;"
        cursor.execute(sql_update_query)

    conn.commit()
    print("\n✅ --- SUCCESS! --- ✅")
    print("All nutritional values in the database have been corrected.")

except sqlite3.Error as e:
    print(f"❌ DATABASE ERROR: {e}")
    if conn:
        conn.rollback() # Roll back any changes if an error occurs
except Exception as e:
    print(f"❌ AN UNEXPECTED ERROR OCCURRED: {e}")

finally:
    if conn:
        conn.close()
        print("Database connection closed.")