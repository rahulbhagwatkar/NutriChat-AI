# NutriChat AI - Frontend & Backend Integration Guide

## Overview

This integration creates a comprehensive offline nutrition dashboard that connects your existing frontend with the NutriChat_AI backend. The system provides:

1. **Analytics Dashboard** - Data visualization of calories and macros
2. **AI Chat Interface** - Direct integration with your main.py chatbot
3. **Food Logging System** - Search and log food items from indian_foods.db
4. **Local Data Management** - User consumption tracking with SQLite

## Technology Stack Used for Integration

### Backend Integration
- **Flask** - Web server to bridge frontend and Python backend
- **Flask-CORS** - Handle cross-origin requests
- **LangChain + Ollama** - Your existing AI model integration
- **SQLite** - Local user data storage

### Frontend Components
- **Vanilla JavaScript** - Maintains your existing tech stack
- **Chart.js** - Dynamic data visualization
- **CSS Grid/Flexbox** - Responsive dashboard layout
- **Font Awesome** - Icons for consistent UI

## System Architecture

```
Frontend (HTML/CSS/JS) 
    ↕ HTTP API calls
Flask Backend Server (backend_server.py)
    ↕ Database queries
SQLite Databases (indian_foods.db + user_data.db)
    ↕ LangChain integration
NutriChat_AI main.py (Ollama AI)
```

## Files Created/Modified

### New Files:
- `backend_server.py` - Main Flask server integrating everything
- `frontend/dashboard.html` - Comprehensive dashboard interface
- `frontend/dashboard.css` - Dashboard-specific styling
- `frontend/dashboard.js` - Dashboard functionality and API integration
- `run_nutrichat.py` - Setup and run script
- `requirements.txt` - Python dependencies

### Database Structure:

#### indian_foods.db (existing)
- Table: `nutrition_data`
- Columns: food_name, clean_name, energy_kcal, protein_g, carb_g, fat_g, etc.

#### user_data.db (new)
- Table: `user_consumption` - Tracks user's food intake
- Table: `user_profiles` - Stores user profile data

## How to Run the System

### Prerequisites
1. **Python Environment**: Python 3.8+ with pip
2. **Ollama**: AI model server (for chatbot functionality)
3. **Database**: indian_foods.db in NutriChat_AI folder

### Installation Steps

1. **Install Dependencies**:
```bash
pip install -r requirements.txt
```

2. **Install Ollama** (for AI chat):
```bash
# Download from https://ollama.ai/
ollama pull llama3
```

3. **Run the System**:
```bash
python run_nutrichat.py
```

4. **Access the Dashboard**:
- Open browser to: http://localhost:5000
- Login with demo credentials or create new account
- Navigate to dashboard for full functionality

## Dashboard Sections Explained

### 1. Analytics Dashboard
**Features:**
- **Summary Cards**: Display daily totals for calories, protein, carbs, fats
- **Progress Bars**: Visual progress toward daily goals
- **Macro Breakdown Chart**: Pie chart showing macro distribution
- **Food Consumption Chart**: Bar chart of logged food items
- **Recent Activity**: List of recently logged foods

**Data Management:**
- Data pulled from `user_consumption` table
- Supports day/week/year periods
- Updates dynamically when new food is logged

### 2. AI Chat Interface
**Features:**
- **Direct Integration**: Uses your main.py AI logic and prompts
- **Context Preservation**: Maintains conversation history
- **Nutrition Search**: Automatically searches database for nutrition info
- **Food Logging Integration**: Offers to log foods mentioned in chat

**Backend Connection:**
- Uses same LangChain setup as main.py
- Identical prompt template and Ollama model
- Seamless integration with existing chatbot logic

### 3. Food Logging System
**Features:**
- **Food Search**: Search indian_foods.db by name or keywords
- **Nutrition Display**: Shows calories, protein, carbs, fats
- **Quantity Selection**: Adjust serving size before logging
- **Log Management**: View and manage logged foods
- **Visual Charts**: Pie charts showing macro breakdown

**Database Integration:**
- Searches `nutrition_data` table in indian_foods.db
- Logs consumption data to `user_consumption` table
- Real-time updates to dashboard visualizations

## API Endpoints

The Flask server provides these endpoints:

### Chat & AI
- `POST /api/chat` - Chat with AI assistant
- `GET /api/search-food` - Search food items
- `POST /api/log-food` - Log food consumption

### Data Management
- `GET /api/dashboard-data` - Get user consumption data
- `GET /api/user-profile` - Get user profile
- `POST /api/user-profile` - Save user profile

### Frontend Serving
- `GET /` - Serve main login page
- `GET /dashboard.html` - Serve dashboard
- `GET /<path>` - Serve static files

## How Food Search Works for Diet Planning

When users search for food items for diet planning:

1. **Database Query**: Searches `indian_foods.db` using LIKE queries on `food_name` and `clean_name`
2. **Fuzzy Matching**: Handles variations in food names and spellings
3. **Nutrition Data**: Returns complete nutritional information for each match
4. **User Selection**: Displays results with calories, macros for easy comparison
5. **Logging**: Selected foods are logged to user's consumption history

**Search Implementation**:
```python
# In backend_server.py /api/search-food endpoint
search_query = f"SELECT food_name, energy_kcal, protein_g, carb_g, fat_g 
                FROM nutrition_data 
                WHERE food_name LIKE ? OR clean_name LIKE ? 
                LIMIT 20"
cursor.execute(search_query, (f'%{query}%', f'%{query}%'))
```

## Offline Operation

The entire system works offline because:

1. **Local Database**: All food data stored in SQLite (indian_foods.db)
2. **Local AI**: Ollama runs locally with llama3 model
3. **No External APIs**: All functionality uses local data and processing
4. **Self-Contained**: Frontend served by local Flask server

## Customization Options

### Adding New Features
1. **New Dashboard Sections**: Add to `dashboard.html` and handle in `dashboard.js`
2. **Additional API Endpoints**: Extend `backend_server.py`
3. **Database Schema**: Modify `init_user_db()` function
4. **UI Styling**: Update `dashboard.css`

### Modifying Goals and Calculations
Update the goals in `dashboard.js`:
```javascript
const goals = { calories: 2000, protein: 150, carbs: 250, fats: 65 };
```

### Extending AI Functionality
Modify the prompt template in `backend_server.py` to add new capabilities.

## Troubleshooting

### Common Issues:

1. **AI Not Working**: Ensure Ollama is running with `ollama pull llama3`
2. **Database Errors**: Check indian_foods.db exists in NutriChat_AI folder
3. **CORS Issues**: Flask-CORS should handle this automatically
4. **Port Conflicts**: Change port in `app.run()` if 5000 is busy

### Debug Mode:
```bash
# Run with debug mode for detailed logging
export FLASK_DEBUG=1
python backend_server.py
```

## Performance Considerations

- **Database Indexing**: Consider adding indexes for large food databases
- **Chart Performance**: Charts rendered client-side for responsiveness
- **AI Response Time**: Ollama model loading may cause initial delays
- **Memory Usage**: SQLite keeps data in memory for fast queries

This integrated system provides a complete offline nutrition tracking and AI assistance platform while maintaining the existing technology stack and database structure.
