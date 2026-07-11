# NutriChat-AI

## Overview
NutriChat-AI is a Python-based application designed to ingest, clean, and manage nutritional data, specifically focusing on Indian cuisine. 

## Repository Structure
This project is structured around data extraction, database construction, and application execution:

* **Data Sources**: Raw and processed nutritional data are stored in `INDB.xlsx` and `INDB_cleaned.csv`.
* **Data Cleaning**: The `dcleaning.py` script handles the sanitization and formatting of the dataset.
* **Database Construction**: The `convertercsvtosql.py` script converts the CSV data into a SQL format. Initial database creation is managed by `create_database.py` and `create_database_sample.py`.
* **Database Files**: The resulting active SQLite databases are stored as `indian_foods.db` and `indian_foodsss.db`.
* **Database Maintenance**: Scripts such as `add_index.py`, `correct.py`, and `diagnose_db.py` are used for database indexing, troubleshooting, and optimization.
* **Core Application**: The primary logic and interface of the application are executed via `main.py`.
* **Environment**: Virtual environment setup and configuration instructions are located in the `venv setup` file.

## Setup & Installation
1. Clone the repository to your local machine.
2. Initialize your virtual environment using the provided `venv setup` instructions.
3. If the database files (`indian_foods.db` or `indian_foodsss.db`) are not present, run `dcleaning.py` followed by `create_database.py` to generate them from the source CSVs.
4. Execute `python main.py` to start the application.
