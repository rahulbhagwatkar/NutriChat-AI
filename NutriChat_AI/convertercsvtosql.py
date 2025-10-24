import pandas as pd
import sqlite3
import os

# --- Define the file paths ---
csv_file = 'INDB_cleaned.csv'    # The input CSV file
db_file = 'indian_foodsss.db'      # The output database file

print(f"--- Starting CSV to SQLite Conversion ---")

# --- Step 1: Check if the CSV file exists ---
if not os.path.exists(csv_file):
    print(f"\n❌ ERROR: Cannot find the file '{csv_file}'.")
    print("Please make sure your cleaned CSV file is in the same folder as this script.")
    exit()

try:
    # --- Step 2: Read the CSV file into a Pandas DataFrame ---
    print(f"Reading data from '{csv_file}'...")
    df = pd.read_csv(csv_file)
    print("CSV data loaded successfully.")

    # --- Step 3: Connect to the SQLite database ---
    # A new .db file will be created if it doesn't exist.
    print(f"Connecting to database and creating table...")
    conn = sqlite3.connect(db_file)

    # --- Step 4: Write the DataFrame to a SQL table ---
    # - 'nutrition_data' will be the name of the table inside the database.
    # - 'if_exists='replace'' will overwrite the table if you run the script again.
    # - 'index=False' prevents writing the DataFrame's row numbers into the table.
    df.to_sql('nutrition_data', conn, if_exists='replace', index=False)

    # --- Step 5: Close the connection ---
    conn.close()

    print("\n✅ --- SUCCESS! --- ✅")
    print(f"The data from '{csv_file}' has been saved to the '{db_file}' database.")

except Exception as e:
    print(f"\n❌ AN UNEXPECTED ERROR OCCURRED: {e}")