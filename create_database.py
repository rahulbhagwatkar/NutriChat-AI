import pandas as pd
import sqlite3
import os

# --- Define the file paths ---
csv_file = 'INDB_cleaned.csv'    # The clean data source
db_file = 'indian_foods.db'      # The database file we will create/overwrite

print(f"--- Starting: Creating database from '{csv_file}' ---")

# --- Check if the source CSV file exists ---
if not os.path.exists(csv_file):
    print(f"\n❌ ERROR: Source file not found: '{csv_file}'.")
    print("Please make sure you have run the data cleaning script first to create this file.")
    exit()

try:
    # --- Read the data from your clean CSV ---
    print(f"Reading data from '{csv_file}'...")
    df = pd.read_csv(csv_file)

    # --- Connect to SQLite and write the data ---
    print(f"Connecting to '{db_file}' and writing data...")
    conn = sqlite3.connect(db_file)
    
    # This is the crucial step: It writes the DataFrame to a table named 'nutrition_data'
    df.to_sql('nutrition_data', conn, if_exists='replace', index=False)
    
    conn.close()

    print("\n✅ --- SUCCESS! --- ✅")
    print(f"The database '{db_file}' has been created successfully with the 'nutrition_data' table.")

except Exception as e:
    print(f"\n❌ AN ERROR OCCURRED: {e}")