#!/usr/bin/env python3
"""
NutriChat AI Backend Server
Integrates the existing main.py with frontend via Flask API
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3
import re
import os
import json
from datetime import datetime, timedelta
from langchain_ollama import OllamaLLM
from langchain_core.prompts import ChatPromptTemplate

app = Flask(__name__)
CORS(app)

# Database file paths
MAIN_DB = 'NutriChat_AI/indian_foods.db'
USER_DB = 'user_data.db'

# Initialize the AI model and template (from main.py)
template = """You are NutriChat AI, an expert nutritionist. Your goal is to create personalized diet plans.

**Your Instructions:**
1.  **Analyze the Request:** Read the user's question and the conversation history carefully.
2.  **Check for Information:** Before creating a diet plan, you MUST have the user's essential stats (age, weight, height) and their primary goal (e.g., muscle gain, weight loss).
3.  **Ask if Necessary:** If the user asks for a diet plan but you do not have their stats and goal, your ONLY response should be to ask for this information. Do not greet them or add conversational filler.
4.  **Act When Ready:** Once you have the necessary information and the user asks for a plan, generate one immediately using the exact format below.
5.  **Be Creative:** Never repeat a diet plan from the conversation history.

**Output Format for Diet Plan:**
**[Diet Plan Title based on user's goal]**

[A brief, encouraging introduction about the diet plan.]

**Macro Breakdown:**
* Calories: [Calculate a suitable daily calorie range]
* Protein: [Calculate a suitable daily protein range in grams]
* Carbohydrates: [Calculate a suitable daily carb range in grams]
* Fat: [Calculate a suitable daily fat range in grams]

**Meal Plan:**

1.  **Breakfast**
    * [Day 1, 3, 5 Option]: [Meal Name] ([Approx. Calories], [Approx. Protein])
    * [Day 2, 4 Option]: [Meal Name] ([Approx. Calories], [Approx. Protein])

2.  **Lunch**
    * [Day 1, 3 Option]: [Meal Name] ([Approx. Calories], [Approx. Protein])
    * [Day 2, 4 Option]: [Meal Name] ([Approx. Calories], [Approx. Protein])

3.  **Dinner**
    * [Day 1, 3 Option]: [Meal Name] ([Approx. Calories], [Approx. Protein])
    * [Day 2, 4 Option]: [Meal Name] ([Approx. Calories], [Approx. Protein])

4.  **Snacks**
    * Mid-morning: [Snack Name] ([Approx. Calories], [Approx. Protein])
    * Pre-workout: [Snack Name] ([Approx. Calories], [Approx. Protein])
    * Post-workout: [Snack Name] ([Approx. Calories], [Approx. Protein])

**Additional Tips:**
1.  [A useful tip related to hydration, meal timing, or cooking.]
2.  [Another useful tip related to nutrients or healthy habits.]
3.  [A final useful tip to encourage the user.]

**Conversation History:**
{context}

**User's Request:**
{question}

**Your Response:**"""

# Initialize AI components
try:
    model = OllamaLLM(model="llama3")
    prompt = ChatPromptTemplate.from_template(template)
    chain = prompt | model
    AI_AVAILABLE = True
    print("✅ AI Model (llama3) initialized successfully")
except Exception as e:
    print(f"⚠️  AI Model initialization failed: {e}")
    print("The system will work without AI features. Make sure Ollama is running with llama3 model.")
    AI_AVAILABLE = False

# Initialize user database
def init_user_db():
    """Initialize user consumption tracking database"""
    conn = sqlite3.connect(USER_DB)
    cursor = conn.cursor()
    
    # Create user consumption table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_consumption (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            food_name TEXT NOT NULL,
            energy_kcal REAL NOT NULL,
            protein_g REAL NOT NULL,
            carb_g REAL NOT NULL,
            fat_g REAL NOT NULL,
            quantity REAL DEFAULT 1.0,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create user profiles table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_profiles (
            user_id TEXT PRIMARY KEY,
            profile_data TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

def get_nutrition_from_db(user_input):
    """Get nutrition data from the main database (from main.py)"""
    if not os.path.exists(MAIN_DB):
        return None
    
    clean_input = re.sub(r'\s+', ' ', re.sub(r'[^a-z\s]', '', user_input.lower()).strip())
    try:
        conn = sqlite3.connect(MAIN_DB)
        cursor = conn.cursor()
        query = "SELECT food_name, energy_kcal, protein_g, carb_g, fat_g FROM nutrition_data WHERE clean_name = ?"
        cursor.execute(query, (clean_input,))
        result = cursor.fetchone()
        conn.close()
        
        if result:
            return {
                'food_name': result[0],
                'energy_kcal': result[1],
                'protein_g': result[2],
                'carb_g': result[3],
                'fat_g': result[4]
            }
        return None
    except Exception as e:
        print(f"Database lookup failed: {e}")
        return None

# API Routes

@app.route('/')
def serve_frontend():
    """Serve the main frontend page"""
    return send_from_directory('frontend', 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    """Serve static files"""
    return send_from_directory('frontend', filename)

@app.route('/api/chat', methods=['POST'])
def chat_with_ai():
    """Chat endpoint that integrates with the main.py AI functionality"""
    try:
        data = request.json
        user_input = data.get('message', '')
        user_id = data.get('user_id', 'default')
        context = data.get('context', '')
        
        if not AI_AVAILABLE:
            return jsonify({'error': 'AI model not available'}), 500
        
        # Check for nutrition information first
        nutrition_data = get_nutrition_from_db(user_input)
        if nutrition_data:
            response = f"✅ Nutrition for {nutrition_data['food_name']}:\n" + \
                      f"  - Calories: {nutrition_data['energy_kcal']:.2f} kcal\n" + \
                      f"  - Protein: {nutrition_data['protein_g']:.2f} g\n" + \
                      f"  - Carbs: {nutrition_data['carb_g']:.2f} g\n" + \
                      f"  - Fat: {nutrition_data['fat_g']:.2f} g"
            return jsonify({'response': response, 'nutrition_data': nutrition_data})
        
        # Use AI for general queries
        result = chain.invoke({"context": context, "question": user_input})
        return jsonify({'response': result, 'nutrition_data': None})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/search-food', methods=['POST'])
def search_food():
    """Search for food items in the database"""
    try:
        data = request.json
        query = data.get('query', '').lower().strip()
        
        if not query or len(query) < 2:
            return jsonify({'foods': []})
        
        conn = sqlite3.connect(MAIN_DB)
        cursor = conn.cursor()
        
        # Search for foods containing the query
        search_query = f"SELECT food_name, energy_kcal, protein_g, carb_g, fat_g FROM nutrition_data WHERE food_name LIKE ? OR clean_name LIKE ? LIMIT 20"
        cursor.execute(search_query, (f'%{query}%', f'%{query}%'))
        results = cursor.fetchall()
        conn.close()
        
        foods = []
        for row in results:
            foods.append({
                'food_name': row[0],
                'energy_kcal': row[1],
                'protein_g': row[2],
                'carb_g': row[3],
                'fat_g': row[4]
            })
        
        return jsonify({'foods': foods})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/log-food', methods=['POST'])
def log_food():
    """Log user's food consumption"""
    try:
        data = request.json
        user_id = data.get('user_id', 'default')
        food_data = data.get('food_data')
        quantity = data.get('quantity', 1.0)
        
        conn = sqlite3.connect(USER_DB)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO user_consumption 
            (user_id, food_name, energy_kcal, protein_g, carb_g, fat_g, quantity)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            food_data['food_name'],
            food_data['energy_kcal'] * quantity,
            food_data['protein_g'] * quantity,
            food_data['carb_g'] * quantity,
            food_data['fat_g'] * quantity,
            quantity
        ))
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/dashboard-data', methods=['GET'])
def get_dashboard_data():
    """Get user's consumption data for dashboard visualization"""
    try:
        user_id = request.args.get('user_id', 'default')
        period = request.args.get('period', 'day')  # day, week, year
        
        conn = sqlite3.connect(USER_DB)
        cursor = conn.cursor()
        
        # Calculate date range based on period
        now = datetime.now()
        if period == 'day':
            date_filter = f"date(timestamp) = date('now')"
        elif period == 'week':
            date_filter = f"date(timestamp) >= date('now', '-7 days')"
        elif period == 'year':
            date_filter = f"date(timestamp) >= date('now', '-365 days')"
        else:
            date_filter = f"date(timestamp) = date('now')"
        
        # Get aggregated consumption data
        query = f'''
            SELECT 
                SUM(energy_kcal) as total_calories,
                SUM(protein_g) as total_protein,
                SUM(carb_g) as total_carbs,
                SUM(fat_g) as total_fat,
                COUNT(*) as food_items_count
            FROM user_consumption 
            WHERE user_id = ? AND {date_filter}
        '''
        
        cursor.execute(query, (user_id,))
        result = cursor.fetchone()
        
        # Get breakdown by food items
        breakdown_query = f'''
            SELECT food_name, SUM(energy_kcal) as calories, SUM(protein_g) as protein,
                   SUM(carb_g) as carbs, SUM(fat_g) as fat
            FROM user_consumption 
            WHERE user_id = ? AND {date_filter}
            GROUP BY food_name
            ORDER BY calories DESC
        '''
        
        cursor.execute(breakdown_query, (user_id,))
        breakdown = cursor.fetchall()
        
        conn.close()
        
        dashboard_data = {
            'summary': {
                'total_calories': result[0] or 0,
                'total_protein': result[1] or 0,
                'total_carbs': result[2] or 0,
                'total_fat': result[3] or 0,
                'food_items_count': result[4] or 0
            },
            'breakdown': [
                {
                    'food_name': row[0],
                    'calories': row[1],
                    'protein': row[2],
                    'carbs': row[3],
                    'fat': row[4]
                } for row in breakdown
            ],
            'period': period
        }
        
        return jsonify(dashboard_data)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/user-profile', methods=['POST'])
def save_user_profile():
    """Save user profile data"""
    try:
        data = request.json
        user_id = data.get('user_id', 'default')
        profile_data = json.dumps(data.get('profile'))
        
        conn = sqlite3.connect(USER_DB)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT OR REPLACE INTO user_profiles (user_id, profile_data)
            VALUES (?, ?)
        ''', (user_id, profile_data))
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/user-profile', methods=['GET'])
def get_user_profile():
    """Get user profile data"""
    try:
        user_id = request.args.get('user_id', 'default')
        
        conn = sqlite3.connect(USER_DB)
        cursor = conn.cursor()
        
        cursor.execute('SELECT profile_data FROM user_profiles WHERE user_id = ?', (user_id,))
        result = cursor.fetchone()
        conn.close()
        
        if result:
            return jsonify(json.loads(result[0]))
        else:
            return jsonify({'profile': None})
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    init_user_db()
    print("Starting NutriChat AI Backend Server...")
    print("Frontend will be available at: http://localhost:5000")
    print("AI Chat available at: http://localhost:5000/api/chat")
    app.run(debug=True, host='0.0.0.0', port=5000)
