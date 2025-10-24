#!/usr/bin/env python3
"""
Quick test script to verify NutriChat integration setup
"""

import sqlite3
import os
import sys

def test_database_connection():
    """Test if the main database is accessible"""
    print("🔍 Testing database connections...")
    
    # Test main database
    main_db = 'NutriChat_AI/indian_foods.db'
    if os.path.exists(main_db):
        try:
            conn = sqlite3.connect(main_db)
            cursor = conn.cursor()
            cursor.execute("SELECT COUNT(*) FROM nutrition_data")
            count = cursor.fetchone()[0]
            conn.close()
            print(f"✅ Main database: {count} food items found")
            return True
        except Exception as e:
            print(f"❌ Main database error: {e}")
            return False
    else:
        print(f"❌ Main database not found: {main_db}")
        return False

def test_food_search():
    """Test food search functionality"""
    print("\n🔍 Testing food search...")
    
    main_db = 'NutriChat_AI/indian_foods.db'
    if not os.path.exists(main_db):
        print("❌ Cannot test food search - database not found")
        return False
    
    try:
        conn = sqlite3.connect(main_db)
        cursor = conn.cursor()
        
        # Test search for "rice"
        cursor.execute("SELECT food_name, energy_kcal FROM nutrition_data WHERE food_name LIKE ? LIMIT 5", ('%rice%',))
        results = cursor.fetchall()
        conn.close()
        
        if results:
            print(f"✅ Food search working: Found {len(results)} items for 'rice'")
            for item in results[:3]:
                print(f"   - {item[0]}: {item[1]} kcal")
            return True
        else:
            print("⚠️  No results found for 'rice' search")
            return False
            
    except Exception as e:
        print(f"❌ Food search test failed: {e}")
        return False

def test_imports():
    """Test if all required modules can be imported"""
    print("\n🔍 Testing Python imports...")
    
    modules_to_test = [
        ('flask', 'Flask'),
        ('flask_cors', 'CORS'),
        ('sqlite3', 'sqlite3'),
        ('pandas', 'pandas')
    ]
    
    all_good = True
    for module_name, class_name in modules_to_test:
        try:
            if module_name == 'sqlite3':
                import sqlite3
                print(f"✅ {module_name}")
            else:
                __import__(module_name)
                print(f"✅ {module_name}")
        except ImportError:
            print(f"❌ {module_name}")
            all_good = False
    
    return all_good

def test_ai_imports():
    """Test AI-related imports"""
    print("\n🔍 Testing AI module imports...")
    
    try:
        from langchain_ollama import OllamaLLM
        from langchain_core.prompts import ChatPromptTemplate
        print("✅ LangChain imports successful")
        return True
    except ImportError as e:
        print(f"❌ LangChain import failed: {e}")
        print("   This is expected if LangChain is not installed")
        return False

def main():
    print("🧪 NutriChat Integration Test")
    print("=" * 30)
    
    # Run tests
    db_ok = test_database_connection()
    search_ok = test_food_search() if db_ok else False
    imports_ok = test_imports()
    ai_ok = test_ai_imports()
    
    print("\n📊 Test Results:")
    print(f"Database: {'✅' if db_ok else '❌'}")
    print(f"Food Search: {'✅' if search_ok else '❌'}")
    print(f"Basic Imports: {'✅' if imports_ok else '❌'}")
    print(f"AI Imports: {'✅' if ai_ok else '❌'}")
    
    if db_ok and imports_ok:
        print("\n🎉 Basic integration should work!")
        print("Run: python run_nutrichat.py")
    else:
        print("\n⚠️  Some issues found. Check the errors above.")
        
        if not db_ok:
            print("- Make sure indian_foods.db exists in NutriChat_AI folder")
        if not imports_ok:
            print("- Run: pip install -r requirements.txt")

if __name__ == "__main__":
    main()
