# --- Imports ---
from langchain_ollama import OllamaLLM
from langchain_core.prompts import ChatPromptTemplate
import sqlite3
import re
import os

# --- Part 1: Database Lookup Function (No Changes) ---
db_file = 'indian_foods.db'

def get_nutrition_from_db(user_input):
    if not os.path.exists(db_file):
        return None
    clean_input = re.sub(r'\s+', ' ', re.sub(r'[^a-z\s]', '', user_input.lower()).strip())
    try:
        conn = sqlite3.connect(db_file)
        cursor = conn.cursor()
        query = "SELECT food_name, energy_kcal, protein_g, carb_g, fat_g FROM nutrition_data WHERE clean_name = ?"
        cursor.execute(query, (clean_input,))
        result = cursor.fetchone()
        conn.close()
        if result:
            response = (
                f"✅ Nutrition for {result[0]}:\n"
                f"  - Calories: {result[1]:.2f} kcal\n"
                f"  - Protein: {result[2]:.2f} g\n"
                f"  - Carbs: {result[3]:.2f} g\n"
                f"  - Fat: {result[4]:.2f} g"
            )
            return response
        else:
            return None
    except Exception as e:
        print(f"[ERROR] Database lookup failed: {e}")
        return None

# --- MAJOR UPGRADE: The New, More Patient Prompt ---
template = """
You are NutriChat AI, an expert nutritionist. Your goal is to create personalized diet plans.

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

**Your Response:**
"""

# --- Part 3: LangChain and Ollama Setup (No Changes) ---
model = OllamaLLM(model="llama3")
prompt = ChatPromptTemplate.from_template(template)
chain = prompt | model

# --- Part 4: Main Conversation Loop (No Changes) ---
def handle_conversation():
    context = ""
    print("\nWelcome to the NutriChat AI! Ask for a diet plan or nutrition info. Type 'exit' to quit.")
    while True:
        user_input = input("You: ")
        if user_input.lower() == 'exit':
            print("Goodbye!")
            break

        nutrition_response = get_nutrition_from_db(user_input)

        if nutrition_response:
            print("NutriChat AI:", nutrition_response)
        else:
            result = chain.invoke({"context": context, "question": user_input})
            print("NutriChat AI:", result)
            context += f"\nUser: {user_input}\nAI: {result}"

if __name__ == "__main__":
    handle_conversation()