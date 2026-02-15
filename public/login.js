const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('login-btn');
const btnText = document.getElementById('btn-text');
const errorDiv = document.getElementById('error-message');
const successDiv = document.getElementById('success-message');
const togglePasswordBtn = document.getElementById('toggle-password');

togglePasswordBtn.addEventListener('click', function () {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);


    const icon = this.querySelector('i');
    icon.classList.toggle('fa-eye');
    icon.classList.toggle('fa-eye-slash');
});

loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();


    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';
    usernameInput.style.borderColor = '#e2e8f0';
    passwordInput.style.borderColor = '#e2e8f0';

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
        showError('Please enter both username and password.');
        return;
    }


    setLoading(true);

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (response.ok && result.success) {
            showSuccess('Login successful! Redirecting to your dashboard...');

            // Store data
            localStorage.setItem("loggedIn", "true");
            localStorage.setItem("username", result.data.username);
            if (result.data.token) {
                localStorage.setItem("token", result.data.token);
            }

            // Redirect after a short delay
            setTimeout(() => {
                window.location.href = "patients.html";
            }, 1500);

        } else {
            if (response.status === 401) {
                showError('Invalid credentials. Please check your username and password.');
            } else {
                showError(result.error || result.message || 'Access denied. Please try again or contact support.');
            }
        }

    } catch (error) {
        console.error("Login Error:", error);
        showError('Network connection issue. Please check your internet and try again.');
    } finally {
        if (successDiv.style.display !== 'flex') {
            setLoading(false);
        }
    }

    function setLoading(isLoading) {
        loginBtn.disabled = isLoading;
        const icon = loginBtn.querySelector('i');

        if (isLoading) {
            btnText.textContent = 'Signing in...';
            if (icon) icon.className = 'fas fa-spinner fa-spin';
            loginBtn.style.opacity = '0.8';
        } else {
            btnText.textContent = 'Sign In';
            if (icon) icon.className = 'fas fa-arrow-right';
            loginBtn.style.opacity = '1';
        }
    }

    function showError(msg) {
        const errorText = document.getElementById('error-text');
        errorText.textContent = msg;
        errorDiv.style.display = 'flex';

        usernameInput.style.borderColor = '#ef4444';
        passwordInput.style.borderColor = '#ef4444';


        loginForm.classList.add('shake');
        setTimeout(() => loginForm.classList.remove('shake'), 400);
    }

    function showSuccess(msg) {
        const successText = document.getElementById('success-text');
        successText.textContent = msg;
        successDiv.style.display = 'flex';
    }
});
