import pandas as pd
import sqlite3
import os

CSV_FILE = 'INDB_cleaned.csv'
DB_FILE = 'indian_foods_sample.db' # New sample database file
TABLE_NAME = 'foods'
SAMPLE_SIZE = 150 # Number of random food items to include

print(f"--- Creating SAMPLE Database ---")

if not os.path.exists(CSV_FILE):
    print(f"❌ ERROR: Input file '{CSV_FILE}' not found.")
    exit()

try:
    df = pd.read_csv(CSV_FILE)
    if len(df) < SAMPLE_SIZE:
        print(f"❌ WARNING: The source CSV has fewer than {SAMPLE_SIZE} rows.")
        sample_df = df
    else:
        sample_df = df.sample(n=SAMPLE_SIZE, random_state=42) # random_state for consistency

    print(f"Successfully loaded a random sample of {len(sample_df)} rows.")

    conn = sqlite3.connect(DB_FILE)
    sample_df.to_sql(TABLE_NAME, conn, if_exists='replace', index=False)
    conn.commit()

    print(f"✅ --- SUCCESS! --- ✅")
    print(f"Sample database '{DB_FILE}' with {len(sample_df)} items has been created.")

except Exception as e:
    print(f"❌ ERROR: An error occurred: {e}")

finally:
    if 'conn' in locals() and conn:
        conn.close()