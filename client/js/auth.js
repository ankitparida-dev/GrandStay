const toggleAuth = (e, view) => {
    e.preventDefault();
    document.getElementById('login-section').style.display = view === 'signup' ? 'none' : 'block';
    document.getElementById('signup-section').style.display = view === 'signup' ? 'block' : 'none';
};

const handleLogin = async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            alert('Login Successful!');
            window.location.href = 'index.html';
        } else {
            alert(data.message || 'Login failed');
        }
    } catch (error) {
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
        alert('Server error. Is the backend running?');
    }
};

const checkAuth = () => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('You must be logged in to make a booking.');
        window.location.href = 'auth.html';
        return false;
    }
    return true;
};

document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    const navActions = document.querySelector('.nav-actions');
    
    if (navActions && token && user) {
        navActions.innerHTML = `
            <span style="color: #ccc; font-size: 0.9rem;">Hi, ${user.name}</span>
            <button onclick="logout()" class="btn btn-outline" style="padding: 8px 16px; font-size: 0.9rem;">Logout</button>
        `;
    }
});

const logout = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        await fetch('http://localhost:5000/api/auth/logout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: user.email })
        });
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
};