#!/usr/bin/env python3
"""
NutriChat AI - Setup and Run Script
This script helps you set up and run the complete NutriChat system
"""

import subprocess
import sys
import os
import sqlite3
from pathlib import Path

def check_requirements():
    """Check if required packages are installed"""
    print("🔍 Checking Python requirements...")
    
    required_packages = [
        'flask', 'flask_cors', 'langchain', 'langchain_ollama', 'pandas'
    ]
    
    missing_packages = []
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"✅ {package}")
        except ImportError:
            missing_packages.append(package)
            print(f"❌ {package}")
    
    if missing_packages:
        print(f"\n⚠️  Missing packages: {', '.join(missing_packages)}")
        print("Installing missing packages...")
        subprocess.check_call([sys.executable, '-m', 'pip', 'install'] + missing_packages)
        print("✅ All packages installed successfully!")
    else:
        print("✅ All required packages are installed!")

def check_database():
    """Check if the Indian foods database exists"""
    print("\n🔍 Checking database files...")
    
    main_db_path = 'NutriChat_AI/indian_foods.db'
    if os.path.exists(main_db_path):
        print(f"✅ Main database found: {main_db_path}")
        
        # Test database connection
        try:
            conn = sqlite3.connect(main_db_path)
            cursor = conn.cursor()
            cursor.execute("SELECT COUNT(*) FROM nutrition_data")
            count = cursor.fetchone()[0]
            conn.close()
            print(f"✅ Database contains {count} food items")
        except Exception as e:
            print(f"⚠️  Database error: {e}")
            
    else:
        print(f"❌ Main database not found: {main_db_path}")
        print("Please make sure you have run the database creation script in NutriChat_AI folder")

def check_ollama():
    """Check if Ollama is running and has llama3 model"""
    print("\n🔍 Checking Ollama AI model...")
    
    try:
        result = subprocess.run(['ollama', 'list'], capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            if 'llama3' in result.stdout:
                print("✅ Ollama is running with llama3 model")
                return True
            else:
                print("⚠️  Ollama is running but llama3 model not found")
                print("Run: ollama pull llama3")
                return False
        else:
            print("❌ Ollama is not running")
            return False
    except (subprocess.TimeoutExpired, FileNotFoundError):
        print("❌ Ollama is not installed or not running")
        print("Install Ollama from: https://ollama.ai/")
        return False

def setup_user_database():
    """Initialize user database"""
    print("\n🔧 Setting up user database...")
    
    try:
        from backend_server import init_user_db
        init_user_db()
        print("✅ User database initialized")
    except Exception as e:
        print(f"❌ Failed to initialize user database: {e}")

def run_server():
    """Start the Flask server"""
    print("\n🚀 Starting NutriChat AI Server...")
    print("=" * 50)
    print("Frontend: http://localhost:5000")
    print("Dashboard: http://localhost:5000/dashboard.html")
    print("API: http://localhost:5000/api/")
    print("=" * 50)
    print("Press Ctrl+C to stop the server")
    print()
    
    try:
        from backend_server import app
        app.run(debug=False, host='0.0.0.0', port=5000)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"\n❌ Server error: {e}")

def main():
    print("🍎 NutriChat AI - Setup & Run Script")
    print("=" * 40)
    
    # Check if we're in the right directory
    if not os.path.exists('frontend') or not os.path.exists('NutriChat_AI'):
        print("❌ Please run this script from the main project directory")
        print("The directory should contain 'frontend' and 'NutriChat_AI' folders")
        return
    
    try:
        # Run checks
        check_requirements()
        check_database()
        ollama_available = check_ollama()
        setup_user_database()
        
        if not ollama_available:
            print("\n⚠️  WARNING: Ollama AI model is not available")
            print("The system will run but AI chat features will be limited")
            print("To enable full AI features:")
            print("1. Install Ollama from https://ollama.ai/")
            print("2. Run: ollama pull llama3")
            print()
            
            response = input("Continue anyway? (y/n): ")
            if response.lower() != 'y':
                return
        
        # Start the server
        run_server()
        
    except Exception as e:
        print(f"\n❌ Setup failed: {e}")
        return

if __name__ == "__main__":
    main()
