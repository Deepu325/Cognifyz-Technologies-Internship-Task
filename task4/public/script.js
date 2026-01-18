function validateForm() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorMsg = document.getElementById('errorMsg');

    errorMsg.innerText = "";

    // Complex validation rules
    const strongPassword =
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[0-9]/.test(password);

    if (!name || !email || !password || !confirmPassword) {
        errorMsg.innerText = "All fields are required";
        return false;
    }

    if (!strongPassword) {
        errorMsg.innerText =
            "Password must be 8+ chars, include uppercase & number";
        return false;
    }

    if (password !== confirmPassword) {
        errorMsg.innerText = "Passwords do not match";
        return false;
    }

    // Dynamic DOM update
    document.getElementById('profileData').innerText =
        `Name: ${name}, Email: ${email}`;

    showPage('profile');
    return false;
}

// Password strength indicator
document.getElementById('password')?.addEventListener('input', function () {
    const strengthText = document.getElementById('passwordStrength');
    if (this.value.length < 6) {
        strengthText.innerText = "Weak password";
        strengthText.style.color = "red";
    } else if (this.value.length < 8) {
        strengthText.innerText = "Medium password";
        strengthText.style.color = "orange";
    } else {
        strengthText.innerText = "Strong password";
        strengthText.style.color = "green";
    }
});

// Client-side routing (SPA-like)
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
}
