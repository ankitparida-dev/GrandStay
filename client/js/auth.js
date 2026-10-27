// js/auth.js

const toggleAuth = (e, view) => {
    e.preventDefault();
    document.getElementById('login-section').style.display = view === 'signup' ? 'none' : 'block';
    document.getElementById('signup-section').style.display = view === 'signup' ? 'block' : 'none';
};

const handleLogin = async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Change button text to indicate loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerText;
    submitBtn.innerText = "Logging in...";
    submitBtn.disabled = true;

    try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (response.ok) {
            // Save token to localStorage
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Redirect immediately without an alert
            window.location.href = 'http://127.0.0.1:5500/client/index.html';
        } else {
            // Restore button if login fails
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
            alert(data.message || 'Invalid email or password');
        }
    } catch (error) {
        console.error("Login Error:", error); 
        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
        alert('Server error. Is the backend running?');
    }
};

const handleSignup = async (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    try {
        const response = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await response.json();

        if (response.ok) {
            alert('Account created successfully! Please log in.');
            toggleAuth(e, 'login');
        } else {
            alert(data.message || 'Signup failed');
        }
    } catch (error) {
        console.error("Signup Error:", error); 
        alert('Server error. Is the backend running?');
    }
};

const checkAuth = () => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('You must be logged in to make a booking.');
        window.location.href = 'http://127.0.0.1:5500/client/auth.html';
        return false;
    }
    return true;
};

document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    const navActions = document.querySelector('.nav-actions');
    
    // If logged in, update the navbar
    if (navActions && token && userStr) {
        const user = JSON.parse(userStr);
        navActions.innerHTML = `
            <span style="color: #ccc; font-size: 0.9rem;">Hi, ${user.name}</span>
            <button onclick="logout()" class="btn btn-outline" style="padding: 8px 16px; font-size: 0.9rem;">Logout</button>
        `;
    }
});

const logout = async () => {
    const userStr = localStorage.getItem('user');
    
    // Clear local storage immediately
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    try {
        if (userStr) {
            const user = JSON.parse(userStr);
            await fetch('http://localhost:5000/api/auth/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email })
            });
        }
    } catch (error) {
        console.log("Backend logout failed, but frontend cleared.");
    }

    // Redirect home
    window.location.href = 'http://127.0.0.1:5500/client/index.html';
};