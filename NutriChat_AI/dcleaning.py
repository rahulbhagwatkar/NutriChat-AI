import pandas as pd
import re
import os

# --- 1. DEFINE FILE PATHS ---
excel_file = 'INDB.xlsx'        # <-- Your original Excel file
output_csv = 'INDB_cleaned.csv' # <-- The clean CSV file we will create

print(f"--- Starting Data Cleaning ---")
print(f"Looking for Excel file: '{excel_file}'")

# --- 2. CHECK IF THE EXCEL FILE EXISTS ---
if not os.path.exists(excel_file):
    print(f"\n❌ ERROR: Cannot find the file '{excel_file}'.")
    print("Please make sure your Excel file is in the SAME folder as this script.")
    exit()

# --- 3. LOAD, CLEAN, AND NORMALIZE THE DATA ---
try:
    print("File found! Loading into Pandas...")
    df = pd.read_excel(excel_file)

    print("Normalizing food names...")
    df.dropna(subset=['food_name'], inplace=True)
    df['clean_name'] = df['food_name'].astype(str).apply(lambda name:
        re.sub(r'\s+', ' ', re.sub(r'[^a-z\s]', '', name.lower()).strip())
    )
    df = df[df['clean_name'] != '']
    df.drop_duplicates(subset=['clean_name'], keep='first', inplace=True)
    print("Cleaning complete.")

    # --- 4. SELECT FINAL COLUMNS and SAVE TO CSV ---
    final_df = df[[
        'food_name',
        'clean_name',
        'energy_kcal',
        'unit_serving_protein_g',
        'carb_g',
        'fat_g',
        'fibre_g',
        'unit_serving_freesugar_g',
        'cholesterol_mg',
        'unit_serving_energy_kcal',
    ]]

    # This is the key change! We use .to_csv() here.
    # index=False prevents Pandas from writing the row numbers into the file.
    final_df.to_csv(output_csv, index=False)

    print("\n✅ --- SUCCESS! --- ✅")
    print(f"Your clean data has been saved to '{output_csv}' in this folder.")

except Exception as e:
    print(f"\n❌ AN UNEXPECTED ERROR OCCURRED: {e}")
    print("Please check that 'pandas' and 'openpyxl' are installed.")