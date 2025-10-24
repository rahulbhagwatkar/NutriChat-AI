// NutriChat Application Controller
class NutriChatApp {
    constructor() {
        this.registrationModal = document.getElementById('registrationModal');
        this.init();
    }

    init() {
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Login form submission
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        
        // Registration modal
        document.getElementById('signupLink').addEventListener('click', (e) => this.openRegistrationModal(e));
        document.getElementById('closeModal').addEventListener('click', () => this.closeRegistrationModal());
        document.getElementById('cancelRegistration').addEventListener('click', () => this.closeRegistrationModal());
        
        // Password toggle
        document.getElementById('togglePassword').addEventListener('click', () => this.togglePasswordVisibility());
        
        // BMI calculation
        document.getElementById('weight').addEventListener('input', () => this.calculateBMI());
        document.getElementById('height').addEventListener('input', () => this.calculateBMI());
        
        // Registration form submission
        document.getElementById('registrationForm').addEventListener('submit', (e) => this.handleRegistration(e));
        
        // Close modal on overlay click
        this.registrationModal.addEventListener('click', (e) => {
            if (e.target === this.registrationModal) {
                this.closeRegistrationModal();
            }
        });
        
        // Social login buttons
        document.querySelector('.google-btn').addEventListener('click', () => this.handleGoogleLogin());
        document.querySelector('.apple-btn').addEventListener('click', () => this.handleAppleLogin());
        
        // Input icon visibility
        this.setupInputIconVisibility();
    }


    // Login handling
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        // Demo account credentials
        const demoAccounts = {
            'john@example.com': 'demo123',
            'rahul@wth.com': 'demo123',
            'demo@nutrichat.com': 'password123',
            'test@test.com': 'test123'
        };
        
        // Show loading state
        const loginBtn = document.querySelector('.login-btn');
        const originalText = loginBtn.innerHTML;
        loginBtn.innerHTML = '<span class="loading"></span> Signing in...';
        loginBtn.disabled = true;
        
        // Simulate API call delay
        await this.simulateAPICall(1500);
        
        // Check credentials
        if (demoAccounts[email] && demoAccounts[email] === password) {
            // Success animation
            loginBtn.classList.add('success-animation');
            loginBtn.innerHTML = '<i class="fas fa-check"></i> Success!';
            
            setTimeout(() => {
                if (rememberMe) {
                    localStorage.setItem('nutrichat_email', email);
                }
                
                this.showSuccessMessage('Login successful! Redirecting to dashboard...');
                document.getElementById('loginForm').reset();
                loginBtn.innerHTML = originalText;
                loginBtn.disabled = false;
                loginBtn.classList.remove('success-animation');
                
                // Redirect to dashboard after a short delay
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 2000);
            }, 1500);
        } else {
            // Login failed
            loginBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Login Failed';
            loginBtn.style.background = '#f44336';
            
            setTimeout(() => {
                loginBtn.innerHTML = originalText;
                loginBtn.disabled = false;
                loginBtn.style.background = '';
            }, 2000);
            
            this.showErrorMessage('Invalid email or password. Try demo credentials.');
        }
    }

    // Registration modal functions
    openRegistrationModal(e) {
        e.preventDefault();
        this.registrationModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        const modalContent = document.querySelector('.modal-content');
        modalContent.style.transform = 'translateY(-50px) scale(0.9)';
        modalContent.style.opacity = '0';
        
        setTimeout(() => {
            modalContent.style.transition = 'all 0.3s ease';
            modalContent.style.transform = 'translateY(0) scale(1)';
            modalContent.style.opacity = '1';
        }, 10);
    }

    closeRegistrationModal() {
        const modalContent = document.querySelector('.modal-content');
        modalContent.style.transition = 'all 0.3s ease';
        modalContent.style.transform = 'translateY(-50px) scale(0.9)';
        modalContent.style.opacity = '0';
        
        setTimeout(() => {
            this.registrationModal.classList.remove('active');
            document.body.style.overflow = '';
            document.getElementById('registrationForm').reset();
            this.resetBMI();
        }, 300);
    }

    // Password visibility toggle
    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const icon = document.getElementById('togglePassword');
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        
        passwordInput.setAttribute('type', type);
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    }

    // Setup input icon visibility
    setupInputIconVisibility() {
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const emailIcon = emailInput.parentElement.querySelector('.input-icon');
        const passwordIcon = passwordInput.parentElement.querySelector('.input-icon');

        // Email input handler
        emailInput.addEventListener('input', () => {
            if (emailInput.value.trim() !== '') {
                emailIcon.classList.add('hidden');
            } else {
                emailIcon.classList.remove('hidden');
            }
        });

        emailInput.addEventListener('focus', () => {
            if (emailInput.value.trim() !== '') {
                emailIcon.classList.add('hidden');
            }
        });

        emailInput.addEventListener('blur', () => {
            if (emailInput.value.trim() === '') {
                emailIcon.classList.remove('hidden');
            }
        });

        // Password input handler
        passwordInput.addEventListener('input', () => {
            if (passwordInput.value.trim() !== '') {
                passwordIcon.classList.add('hidden');
            } else {
                passwordIcon.classList.remove('hidden');
            }
        });

        passwordInput.addEventListener('focus', () => {
            if (passwordInput.value.trim() !== '') {
                passwordIcon.classList.add('hidden');
            }
        });

        passwordInput.addEventListener('blur', () => {
            if (passwordInput.value.trim() === '') {
                passwordIcon.classList.remove('hidden');
            }
        });
    }


    // BMI Calculation
    calculateBMI() {
        const weight = parseFloat(document.getElementById('weight').value);
        const height = parseFloat(document.getElementById('height').value);
        
        if (weight && height && height > 0) {
            const heightInMeters = height / 100;
            const bmi = weight / (heightInMeters * heightInMeters);
            const roundedBMI = Math.round(bmi * 10) / 10;
            
            const bmiValue = document.getElementById('bmiValue');
            const bmiCategory = document.getElementById('bmiCategory');
            
            bmiValue.textContent = roundedBMI;
            
            // Determine BMI category
            let category = '';
            let categoryClass = '';
            
            if (bmi < 18.5) {
                category = 'Underweight';
                categoryClass = 'underweight';
            } else if (bmi >= 18.5 && bmi < 25) {
                category = 'Normal';
                categoryClass = 'normal';
            } else if (bmi >= 25 && bmi < 30) {
                category = 'Overweight';
                categoryClass = 'overweight';
            } else {
                category = 'Obese';
                categoryClass = 'obese';
            }
            
            bmiCategory.textContent = category;
            bmiCategory.className = `bmi-category ${categoryClass}`;
            
            // Animate BMI display
            bmiValue.style.transform = 'scale(1.2)';
            setTimeout(() => {
                bmiValue.style.transform = 'scale(1)';
            }, 200);
        } else {
            this.resetBMI();
        }
    }

    resetBMI() {
        document.getElementById('bmiValue').textContent = '--';
        const bmiCategory = document.getElementById('bmiCategory');
        bmiCategory.textContent = '';
        bmiCategory.className = 'bmi-category';
    }

    // Registration form handling
    async handleRegistration(e) {
        e.preventDefault();
        
        const formData = this.collectFormData();
        
        if (!this.validateRegistrationForm(formData)) {
            return;
        }
        
        const submitBtn = document.querySelector('.btn-primary');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<span class="loading"></span> Creating Profile...';
        submitBtn.disabled = true;
        
        try {
            await this.simulateAPICall(3000);
            
            submitBtn.classList.add('success-animation');
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Profile Created!';
            
            setTimeout(() => {
                localStorage.setItem('nutrichat_profile', JSON.stringify(formData));
                this.showSuccessMessage('Profile created successfully! Redirecting to dashboard...');
                this.closeRegistrationModal();
                
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.classList.remove('success-animation');
                
                // Redirect to dashboard after a short delay
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 2000);
            }, 1500);
            
        } catch (error) {
            submitBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
            submitBtn.style.background = '#f44336';
            
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
            }, 2000);
        }
    }

    // Collect form data
    collectFormData() {
        return {
            // Core User Profile
            fullName: document.getElementById('fullName').value,
            emailPhone: document.getElementById('emailPhone').value,
            password: document.getElementById('regPassword').value,
            
            // Biometric Data
            age: document.getElementById('age').value,
            weight: document.getElementById('weight').value,
            height: document.getElementById('height').value,
            gender: document.getElementById('gender').value,
            bmi: document.getElementById('bmiValue').textContent !== '--' ? document.getElementById('bmiValue').textContent : null,
            
            // Lifestyle & Goals
            primaryGoal: document.getElementById('primaryGoal').value,
            activityLevel: document.getElementById('activityLevel').value,
            
            // Dietary Preferences
            dietaryPattern: document.getElementById('dietaryPattern').value,
            healthDiet: document.getElementById('healthDiet').value,
            
            // Allergies
            allergies: Array.from(document.querySelectorAll('input[name="allergies"]:checked')).map(cb => cb.value),
            
            // Intolerances
            intolerances: Array.from(document.querySelectorAll('input[name="intolerances"]:checked')).map(cb => cb.value),
            
            // Foods to exclude
            exclude: Array.from(document.querySelectorAll('input[name="exclude"]:checked')).map(cb => cb.value),
            
            // Medical conditions
            conditions: Array.from(document.querySelectorAll('input[name="conditions"]:checked')).map(cb => cb.value),
            
            // Timestamp
            createdAt: new Date().toISOString()
        };
    }

    // Validate registration form
    validateRegistrationForm(formData) {
        const requiredFields = [
            'fullName', 'emailPhone', 'password', 'age', 'weight', 'height', 
            'gender', 'primaryGoal', 'activityLevel', 'dietaryPattern'
        ];
        
        for (const field of requiredFields) {
            if (!formData[field]) {
                this.showErrorMessage(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()} field.`);
                return false;
            }
        }
        
        // Validate email/phone format
        const emailPhone = formData.emailPhone;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        
        if (!emailRegex.test(emailPhone) && !phoneRegex.test(emailPhone)) {
            this.showErrorMessage('Please enter a valid email address or phone number.');
            return false;
        }
        
        // Validate password strength
        if (formData.password.length < 6) {
            this.showErrorMessage('Password must be at least 6 characters long.');
            return false;
        }
        
        // Validate age
        if (formData.age < 1 || formData.age > 120) {
            this.showErrorMessage('Please enter a valid age.');
            return false;
        }
        
        // Validate weight and height
        if (formData.weight < 1 || formData.weight > 500) {
            this.showErrorMessage('Please enter a valid weight.');
            return false;
        }
        
        if (formData.height < 50 || formData.height > 250) {
            this.showErrorMessage('Please enter a valid height.');
            return false;
        }
        
        return true;
    }

    // Social login handlers
    handleGoogleLogin() {
        this.showInfoMessage('Google login integration would be implemented here.');
    }

    handleAppleLogin() {
        this.showInfoMessage('Apple login integration would be implemented here.');
    }

    // Utility functions
    simulateAPICall(duration) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (Math.random() > 0.1) {
                    resolve();
                } else {
                    reject(new Error('API Error'));
                }
            }, duration);
        });
    }

    showSuccessMessage(message) {
        this.showToast(message, 'success');
    }

    showErrorMessage(message) {
        this.showToast(message, 'error');
    }

    showInfoMessage(message) {
        this.showToast(message, 'info');
    }

    showToast(message, type = 'info') {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${this.getToastColor(type)};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
            font-size: 14px;
        `;
        
        document.body.appendChild(toast);
        
        // Animate in
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 10);
        
        // Auto remove
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }, 4000);
    }

    getToastIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    getToastColor(type) {
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            info: '#2196F3'
        };
        return colors[type] || '#2196F3';
    }

}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NutriChatApp();
});

// Add keyboard navigation
document.addEventListener('keydown', (e) => {
    // Close modal with Escape key
    if (e.key === 'Escape' && document.getElementById('registrationModal').classList.contains('active')) {
        document.getElementById('closeModal').click();
    }
    
    // Submit forms with Enter key
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.form) {
            e.preventDefault();
            activeElement.form.dispatchEvent(new Event('submit'));
        }
    }
});

// Auto-fill remembered email
document.addEventListener('DOMContentLoaded', () => {
    const rememberedEmail = localStorage.getItem('nutrichat_email');
    if (rememberedEmail) {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('rememberMe').checked = true;
    }
});

// Add form validation feedback
function addValidationFeedback() {
    const inputs = document.querySelectorAll('input[required], select[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                this.style.borderColor = '#f44336';
                this.style.boxShadow = '0 0 0 3px rgba(244, 67, 54, 0.1)';
            } else {
                this.style.borderColor = '#4CAF50';
                this.style.boxShadow = '0 0 0 3px rgba(76, 175, 80, 0.1)';
            }
        });
        
        input.addEventListener('input', function() {
            if (this.value.trim() !== '') {
                this.style.borderColor = '#4CAF50';
                this.style.boxShadow = '0 0 0 3px rgba(76, 175, 80, 0.1)';
            }
        });
    });
}

// Initialize validation feedback
document.addEventListener('DOMContentLoaded', addValidationFeedback);
