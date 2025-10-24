// Dashboard Controller
class DashboardController {
    constructor() {
        this.userId = 'default';
        this.currentSection = 'analytics';
        this.charts = {};
        this.chatContext = '';
        this.foodLog = [];
        
        this.init();
    }

    init() {
        this.loadUserProfile();
        this.setupEventListeners();
        this.loadDashboardData();
        this.initializeCharts();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                this.switchSection(e.currentTarget.dataset.section);
            });
        });

        // Period selector
        document.getElementById('periodSelector').addEventListener('change', () => {
            this.loadDashboardData();
        });

        // Refresh button
        document.getElementById('refreshData').addEventListener('click', () => {
            this.loadDashboardData();
        });

        // Chat functionality
        document.getElementById('sendMessage').addEventListener('click', () => {
            this.sendChatMessage();
        });

        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendChatMessage();
            }
        });

        // Food search and logging
        document.getElementById('searchFood').addEventListener('click', () => {
            this.searchFoodItems();
        });

        document.getElementById('foodSearchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchFoodItems();
            }
        });

        // Modal functionality
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeFoodModal();
        });

        document.getElementById('cancelLog').addEventListener('click', () => {
            this.closeFoodModal();
        });

        document.getElementById('confirmLog').addEventListener('click', () => {
            this.logSelectedFood();
        });
    }

    loadUserProfile() {
        fetch(`/api/user-profile?user_id=${this.userId}`)
            .then(response => response.json())
            .then(data => {
                if (data.profile) {
                    this.updateUserInfo(data.profile);
                }
            })
            .catch(error => {
                console.error('Error loading user profile:', error);
            });
    }

    updateUserInfo(profile) {
        const userNameEl = document.getElementById('userName');
        const userGoalEl = document.getElementById('userGoal');
        
        if (userNameEl && profile.name) {
            userNameEl.textContent = profile.name;
        }
        
        if (userGoalEl && profile.primaryGoal) {
            const goalMap = {
                'weight-loss': 'Weight Loss',
                'weight-gain': 'Weight Gain',
                'muscle-gain': 'Muscle Gain',
                'maintenance': 'Weight Maintenance',
                'general-health': 'General Health'
            };
            userGoalEl.textContent = goalMap[profile.primaryGoal] || 'General Health';
        }
    }

    switchSection(section) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.dashboard-section').forEach(sectionEl => {
            sectionEl.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        // Update header
        const titles = {
            'analytics': 'Analytics Dashboard',
            'ai-chat': 'AI Assistant',
            'food-log': 'Food Logging'
        };
        const subtitles = {
            'analytics': 'Track your nutrition progress',
            'ai-chat': 'Chat with your nutrition AI',
            'food-log': 'Log and track your meals'
        };

        document.getElementById('currentSectionTitle').textContent = titles[section];
        document.getElementById('currentSectionSubtitle').textContent = subtitles[section];

        this.currentSection = section;

        // Load section-specific data
        if (section === 'analytics') {
            this.loadDashboardData();
        } else if (section === 'food-log') {
            this.loadFoodLogData();
        }
    }

    async loadDashboardData() {
        const period = document.getElementById('periodSelector').value;
        
        try {
            const response = await fetch(`/api/dashboard-data?user_id=${this.userId}&period=${period}`);
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }

            this.updateDashboardSummary(data.summary);
            this.updateRecentActivity(data.breakdown);
            this.updateCharts(data);
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showNotification('Failed to load dashboard data', 'error');
        }
    }

    updateDashboardSummary(summary) {
        // Update summary cards
        document.getElementById('totalCalories').textContent = Math.round(summary.total_calories);
        document.getElementById('totalProtein').textContent = Math.round(summary.total_protein);
        document.getElementById('totalCarbs').textContent = Math.round(summary.total_carbs);
        document.getElementById('totalFats').textContent = Math.round(summary.total_fat);

        // Update progress bars
        const goals = { calories: 2000, protein: 150, carbs: 250, fats: 65 };
        const totals = {
            calories: summary.total_calories,
            protein: summary.total_protein,
            carbs: summary.total_carbs,
            fats: summary.total_fat
        };

        Object.keys(goals).forEach(key => {
            const progress = Math.min((totals[key] / goals[key]) * 100, 100);
            document.getElementById(`${key}Progress`).style.width = `${progress}%`;
        });
    }

    updateRecentActivity(breakdown) {
        const activityList = document.getElementById('recentActivity');
        activityList.innerHTML = '';

        if (breakdown.length === 0) {
            activityList.innerHTML = '<p style="text-align: center; color: #718096; padding: 2rem;">No food logged yet for this period.</p>';
            return;
        }

        breakdown.forEach(item => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="icon">
                    <i class="fas fa-utensils"></i>
                </div>
                <div class="content">
                    <div class="food-name">${item.food_name}</div>
                    <div class="food-details">${Math.round(item.calories)} cal • ${Math.round(item.protein)}g protein</div>
                </div>
            `;
            activityList.appendChild(activityItem);
        });
    }

    updateCharts(data) {
        this.updateMacroChart(data.summary);
        this.updateFoodChart(data.breakdown);
    }

    updateMacroChart(summary) {
        const ctx = document.getElementById('macroChart').getContext('2d');
        
        if (this.charts.macroChart) {
            this.charts.macroChart.destroy();
        }

        this.charts.macroChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Protein', 'Carbs', 'Fats'],
                datasets: [{
                    data: [
                        summary.total_protein * 4, // Convert to calories
                        summary.total_carbs * 4,
                        summary.total_fat * 9
                    ],
                    backgroundColor: [
                        '#4ecdc4',
                        '#ffd93d',
                        '#a8edea'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    updateFoodChart(breakdown) {
        const ctx = document.getElementById('foodChart').getContext('2d');
        
        if (this.charts.foodChart) {
            this.charts.foodChart.destroy();
        }

        const topFoods = breakdown.slice(0, 5);
        const labels = topFoods.map(item => item.food_name.length > 15 ? 
            item.food_name.substring(0, 15) + '...' : item.food_name);

        this.charts.foodChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Calories',
                    data: topFoods.map(item => Math.round(item.calories)),
                    backgroundColor: '#4CAF50',
                    borderColor: '#45a049',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    initializeCharts() {
        // Initialize empty charts
        this.updateMacroChart({
            total_protein: 0,
            total_carbs: 0,
            total_fat: 0
        });
        
        this.updateFoodChart([]);
    }

    async sendChatMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message) return;

        // Display user message
        this.addChatMessage(message, 'user');
        input.value = '';

        // Show typing indicator
        const typingId = this.addTypingIndicator();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: message,
                    user_id: this.userId,
                    context: this.chatContext
                })
            });

            const data = await response.json();
            
            // Remove typing indicator
            this.removeTypingIndicator(typingId);

            if (data.error) {
                throw new Error(data.error);
            }

            // Display AI response
            this.addChatMessage(data.response, 'ai');
            this.chatContext += `\nUser: ${message}\nAI: ${data.response}`;

            // If nutrition data is available, offer to log it
            if (data.nutrition_data) {
                this.offerToLogFood(data.nutrition_data);
            }

        } catch (error) {
            this.removeTypingIndicator(typingId);
            this.addChatMessage('Sorry, I encountered an error. Please try again.', 'ai');
            console.error('Chat error:', error);
        }
    }

    addChatMessage(message, type) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}-message`;
        
        const avatarIcon = type === 'ai' ? 'fas fa-robot' : 'fas fa-user';
        
        messageEl.innerHTML = `
            <div class="message-avatar">
                <i class="${avatarIcon}"></i>
            </div>
            <div class="message-content">
                <p>${this.formatMessage(message)}</p>
            </div>
        `;
        
        messagesContainer.appendChild(messageEl);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    addTypingIndicator() {
        const messagesContainer = document.getElementById('chatMessages');
        const typingEl = document.createElement('div');
        typingEl.className = 'message ai-message typing-indicator';
        typingEl.id = `typing-${Date.now()}`;
        
        typingEl.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <div class="typing-dots">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingEl);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        return typingEl.id;
    }

    removeTypingIndicator(id) {
        const element = document.getElementById(id);
        if (element) {
            element.remove();
        }
    }

    formatMessage(message) {
        // Convert line breaks to HTML
        return message.replace(/\n/g, '<br>');
    }

    offerToLogFood(nutritionData) {
        const messagesContainer = document.getElementById('chatMessages');
        const offerEl = document.createElement('div');
        offerEl.className = 'message ai-message';
        
        offerEl.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <p>Would you like to log this food item to track your consumption?</p>
                <button class="log-food-btn" onclick="dashboard.logFoodFromChat('${nutritionData.food_name}', ${JSON.stringify(nutritionData).replace(/"/g, '&quot;')})">
                    <i class="fas fa-plus"></i> Log Food
                </button>
            </div>
        `;
        
        messagesContainer.appendChild(offerEl);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async searchFoodItems() {
        const query = document.getElementById('foodSearchInput').value.trim();
        if (!query) return;

        try {
            const response = await fetch('/api/search-food', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ query: query })
            });

            const data = await response.json();
            this.displayFoodSearchResults(data.foods);

        } catch (error) {
            console.error('Search error:', error);
            this.showNotification('Failed to search food items', 'error');
        }
    }

    displayFoodSearchResults(foods) {
        const resultsContainer = document.getElementById('foodSearchResults');
        resultsContainer.innerHTML = '';

        if (foods.length === 0) {
            resultsContainer.innerHTML = '<p style="text-align: center; color: #718096; padding: 2rem;">No food items found.</p>';
            return;
        }

        foods.forEach(food => {
            const itemEl = document.createElement('div');
            itemEl.className = 'food-result-item';
            itemEl.innerHTML = `
                <div class="food-name">${food.food_name}</div>
                <div class="food-nutrition">
                    <span>${Math.round(food.energy_kcal)} cal</span>
                    <span>${Math.round(food.protein_g)}g protein</span>
                    <span>${Math.round(food.carb_g)}g carbs</span>
                    <span>${Math.round(food.fat_g)}g fat</span>
                </div>
            `;
            
            itemEl.addEventListener('click', () => {
                this.openFoodModal(food);
            });
            
            resultsContainer.appendChild(itemEl);
        });
    }

    openFoodModal(foodData) {
        this.selectedFood = foodData;
        
        document.getElementById('modalFoodName').textContent = foodData.food_name;
        
        const detailsEl = document.getElementById('modalFoodDetails');
        detailsEl.innerHTML = `
            <div class="nutrition-grid">
                <div class="nutrition-item">
                    <div class="value">${Math.round(foodData.energy_kcal)}</div>
                    <div class="label">Calories</div>
                </div>
                <div class="nutrition-item">
                    <div class="value">${Math.round(foodData.protein_g)}</div>
                    <div class="label">Protein (g)</div>
                </div>
                <div class="nutrition-item">
                    <div class="value">${Math.round(foodData.carb_g)}</div>
                    <div class="label">Carbs (g)</div>
                </div>
                <div class="nutrition-item">
                    <div class="value">${Math.round(foodData.fat_g)}</div>
                    <div class="label">Fat (g)</div>
                </div>
            </div>
        `;
        
        document.getElementById('foodModal').classList.add('active');
    }

    closeFoodModal() {
        document.getElementById('foodModal').classList.remove('active');
        this.selectedFood = null;
    }

    async logSelectedFood() {
        if (!this.selectedFood) return;

        const quantity = parseFloat(document.getElementById('quantityInput').value) || 1;
        
        try {
            const response = await fetch('/api/log-food', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: this.userId,
                    food_data: this.selectedFood,
                    quantity: quantity
                })
            });

            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }

            this.closeFoodModal();
            this.showNotification('Food logged successfully!', 'success');
            this.loadDashboardData();
            this.loadFoodLogData();

        } catch (error) {
            console.error('Logging error:', error);
            this.showNotification('Failed to log food item', 'error');
        }
    }

    logFoodFromChat(foodName, foodData) {
        this.openFoodModal(JSON.parse(foodData.replace(/&quot;/g, '"')));
    }

    async loadFoodLogData() {
        try {
            const response = await fetch(`/api/dashboard-data?user_id=${this.userId}&period=day`);
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }

            this.updateFoodLogList(data.breakdown);
            this.updateLogChart(data.breakdown);

        } catch (error) {
            console.error('Error loading food log:', error);
        }
    }

    updateFoodLogList(breakdown) {
        const logList = document.getElementById('foodLogList');
        logList.innerHTML = '';

        if (breakdown.length === 0) {
            logList.innerHTML = '<p style="text-align: center; color: #718096; padding: 2rem;">No food logged today.</p>';
            return;
        }

        breakdown.forEach(item => {
            const logItem = document.createElement('div');
            logItem.className = 'food-log-item';
            logItem.innerHTML = `
                <div class="food-info">
                    <div class="food-name">${item.food_name}</div>
                    <div class="food-details">${Math.round(item.calories)} cal • ${Math.round(item.protein)}g protein</div>
                </div>
                <button class="remove-btn" onclick="dashboard.removeFoodItem('${item.food_name}')">
                    <i class="fas fa-times"></i>
                </button>
            `;
            logList.appendChild(logItem);
        });
    }

    updateLogChart(breakdown) {
        const ctx = document.getElementById('logChart').getContext('2d');
        
        if (this.charts.logChart) {
            this.charts.logChart.destroy();
        }

        const macroData = {
            protein: breakdown.reduce((sum, item) => sum + item.protein, 0),
            carbs: breakdown.reduce((sum, item) => sum + item.carbs, 0),
            fat: breakdown.reduce((sum, item) => sum + item.fat, 0)
        };

        this.charts.logChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Protein', 'Carbs', 'Fat'],
                datasets: [{
                    data: [macroData.protein, macroData.carbs, macroData.fat],
                    backgroundColor: ['#4ecdc4', '#ffd93d', '#a8edea'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    removeFoodItem(foodName) {
        // This would require a delete endpoint in the backend
        // For now, we'll just show a notification
        this.showNotification('Remove functionality would be implemented with backend endpoint', 'info');
    }

    showNotification(message, type = 'info') {
        // Create a simple notification system
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 2rem;
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            border-radius: 0.5rem;
            z-index: 1001;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new DashboardController();
});

// Add CSS for typing indicator and notifications
const style = document.createElement('style');
style.textContent = `
    .typing-indicator .message-content {
        padding: 0.5rem 1.5rem;
    }
    
    .typing-dots {
        display: flex;
        gap: 4px;
    }
    
    .typing-dots span {
        width: 8px;
        height: 8px;
        background: #4CAF50;
        border-radius: 50%;
        animation: typing 1.4s infinite ease-in-out;
    }
    
    .typing-dots span:nth-child(1) { animation-delay: -0.32s; }
    .typing-dots span:nth-child(2) { animation-delay: -0.16s; }
    
    @keyframes typing {
        0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
        40% { transform: scale(1); opacity: 1; }
    }
    
    .log-food-btn {
        background: #4CAF50;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 0.25rem;
        margin-top: 0.5rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.9rem;
    }
    
    .log-food-btn:hover {
        background: #45a049;
    }
`;
document.head.appendChild(style);
