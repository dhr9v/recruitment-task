// Authentication API functions
const API_BASE_URL = '/api';


// Function to register user
async function registerUser(firstName, lastName, email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ firstName, lastName, email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            // Store token
            storeToken(data.token);
            return { success: true, user: data.user };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, message: 'Network error. Please try again.' };
    }
}

// Function to show error messages
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }
}

// Function to hide error messages
function hideError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.classList.add('hidden');
    }
}

// Function to show general error
function showGeneralError(message) {
    const errorElement = document.getElementById('general-error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }
}

// Function to hide general error
function hideGeneralError(elementId = 'general-error') {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.classList.add('hidden');
    }
}

// Function to show general error
function showGeneralError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }
}

// Function to store token in localStorage
function storeToken(token) {
    localStorage.setItem('authToken', token);
}

// Function to get token from localStorage
function getToken() {
    return localStorage.getItem('authToken');
}

// Function to remove token from localStorage
function removeToken() {
    localStorage.removeItem('authToken');
}

// Function to check if user is authenticated
function isAuthenticated() {
    const token = getToken();
    return token !== null;
}

// Function to login user
async function loginUser(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            // Store token
            storeToken(data.token);
            return { success: true, user: data.user };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'Network error. Please try again.' };
    }
}

// Function to get user info
async function getUserInfo() {
    try {
        const token = getToken();
        if (!token) {
            throw new Error('No token found');
        }

        const response = await fetch(`${API_BASE_URL}/me`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (response.ok) {
            return { success: true, user: data };
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Get user info error:', error);
        removeToken(); // Remove invalid token
        return { success: false, message: error.message };
    }
}

// Function to logout user
function logoutUser() {
    removeToken();
    window.location.reload();
}

// Function to show login form
function showLoginForm() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
}

// Function to show register form
function showRegisterForm() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('firstName').value = '';
    document.getElementById('lastName').value = '';
    document.getElementById('reg-email').value = '';
    document.getElementById('reg-password').value = '';
}

// Event listener for registration form submission
document.getElementById('register').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Hide previous errors
    hideError('firstname-error');
    hideError('lastname-error');
    hideError('reg-email-error');
    hideError('reg-password-error');
    hideGeneralError('reg-general-error');
    
    // Get form values
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value.trim();
    
    // Validate inputs
    let isValid = true;
    
    if (!firstName) {
        showError('firstname-error', 'First name is required');
        isValid = false;
    }
    
    if (!lastName) {
        showError('lastname-error', 'Last name is required');
        isValid = false;
    }
    
    if (!email) {
        showError('reg-email-error', 'Email is required');
        isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
        showError('reg-email-error', 'Please enter a valid email');
        isValid = false;
    }
    
    if (!password) {
        showError('reg-password-error', 'Password is required');
        isValid = false;
    } else if (password.length < 6) {
        showError('reg-password-error', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    if (!isValid) {
        return;
    }
    
    // Disable register button and show loading state
    const registerBtn = document.getElementById('register-btn');
    registerBtn.disabled = true;
    registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Creating Account...';
    
    try {
        // Attempt to register
        const result = await registerUser(firstName, lastName, email, password);
        
        if (result.success) {
            // Store user data for dashboard access
            localStorage.setItem('userData', JSON.stringify(result.user));
            // Redirect to dashboard page
            window.location.href = '/dashboard.html';
        } else {
            showGeneralError('reg-general-error', result.message || 'Registration failed. Please try again.');
        }
    } catch (error) {
        showGeneralError('reg-general-error', 'An unexpected error occurred. Please try again.');
    } finally {
        // Re-enable register button and restore original text
        registerBtn.disabled = false;
        registerBtn.innerHTML = 'Create Account';
    }
});

// Event listener for login form submission
document.getElementById('login').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Hide previous errors
    hideError('email-error');
    hideError('password-error');
    hideGeneralError();
    
    // Get form values
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    
    // Validate inputs
    let isValid = true;
    
    if (!email) {
        showError('email-error', 'Email is required');
        isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
        showError('email-error', 'Please enter a valid email');
        isValid = false;
    }
    
    if (!password) {
        showError('password-error', 'Password is required');
        isValid = false;
    } else if (password.length < 6) {
        showError('password-error', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    if (!isValid) {
        return;
    }
    
    // Disable login button and show loading state
    const loginBtn = document.getElementById('login-btn');
    loginBtn.disabled = true;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Signing In...';
    
    try {
        // Attempt to login
        const result = await loginUser(email, password);
        
        if (result.success) {
            // Store user data for dashboard access
            localStorage.setItem('userData', JSON.stringify(result.user));
            // Redirect to dashboard page
            window.location.href = '/dashboard.html';
        } else {
            showGeneralError('general-error', result.message || 'Login failed. Please check your credentials.');
        }
    } catch (error) {
        showGeneralError('general-error', 'An unexpected error occurred. Please try again.');
    } finally {
        // Re-enable login button and restore original text
        loginBtn.disabled = false;
        loginBtn.innerHTML = 'Sign In';
    }
});



// Event listener for show register link
document.getElementById('show-register').addEventListener('click', (e) => {
    e.preventDefault();
    showRegisterForm();
});

// Event listener for show login link
document.getElementById('show-login').addEventListener('click', (e) => {
    e.preventDefault();
    showLoginForm();
});

// Check if user is already authenticated on page load
document.addEventListener('DOMContentLoaded', async () => {
    if (isAuthenticated()) {
        // User is already logged in, try to get user info
        const result = await getUserInfo();
        
        if (result.success) {
            showDashboard(result.user);
        } else {
            // Token is invalid, show login form
            showLoginForm();
        }
    } else {
        // Show login form
        showLoginForm();
    }
});

// Add input validation in real-time
document.getElementById('email').addEventListener('blur', () => {
    const email = document.getElementById('email').value.trim();
    if (email && !/\S+@\S+\.\S+/.test(email)) {
        showError('email-error', 'Please enter a valid email');
    } else {
        hideError('email-error');
    }
});

document.getElementById('password').addEventListener('blur', () => {
    const password = document.getElementById('password').value;
    if (password && password.length < 6) {
        showError('password-error', 'Password must be at least 6 characters');
    } else {
        hideError('password-error');
    }
});

// Clear errors when user starts typing
document.getElementById('email').addEventListener('input', () => {
    hideError('email-error');
    hideGeneralError();
});

document.getElementById('password').addEventListener('input', () => {
    hideError('password-error');
    hideGeneralError();
});

// Clear registration errors when user starts typing
document.getElementById('firstName').addEventListener('input', () => {
    hideError('firstname-error');
    hideGeneralError('reg-general-error');
});

document.getElementById('lastName').addEventListener('input', () => {
    hideError('lastname-error');
    hideGeneralError('reg-general-error');
});

document.getElementById('reg-email').addEventListener('input', () => {
    hideError('reg-email-error');
    hideGeneralError('reg-general-error');
});

document.getElementById('reg-password').addEventListener('input', () => {
    hideError('reg-password-error');
    hideGeneralError('reg-general-error');
});