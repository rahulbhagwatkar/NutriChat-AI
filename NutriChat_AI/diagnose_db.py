import sqlite3

DB_FILE = 'indian_foods.db'
TABLE_NAME = 'foods'

print(f"--- Running Database Diagnostic ---")
print(f"Attempting to connect to '{DB_FILE}'...")

try:
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    print(f"Successfully connected. Checking for table '{TABLE_NAME}'...")
    
    # This query checks if the table exists in the database's master table list
    cursor.execute(f"SELECT name FROM sqlite_master WHERE type='table' AND name='{TABLE_NAME}';")
    
    if cursor.fetchone() is None:
        print(f"❌ FAILURE: The table '{TABLE_NAME}' does NOT exist in the database.")
        print("You need to run the `create_database.py` script to generate the database file correctly.")
    else:
        print(f"✅ SUCCESS: The table '{TABLE_NAME}' exists.")
        # Let's try to fetch some data to be sure
        cursor.execute(f"SELECT * FROM {TABLE_NAME} LIMIT 5;")
        rows = cursor.fetchall()
        print(f"Successfully fetched {len(rows)} rows of data.")

except Exception as e:
    print(f"❌ AN UNEXPECTED ERROR OCCURRED: {e}")

finally:
    if 'conn' in locals() and conn:
        conn.close()
        print("Database connection closed.")