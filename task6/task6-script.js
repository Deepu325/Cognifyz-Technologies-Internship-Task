let token = "";

function register() {
    fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: name.value,
            email: email.value,
            password: password.value
        })
    })
    .then(res => res.json())
    .then(data => output.innerText = JSON.stringify(data, null, 2));
}

function login() {
    fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: email.value,
            password: password.value
        })
    })
    .then(res => res.json())
    .then(data => {
        token = data.token;
        output.innerText = "Login successful";
    });
}

function getProfile() {
    fetch('/api/profile', {
        headers: { 'Authorization': token }
    })
    .then(res => res.json())
    .then(data => output.innerText = JSON.stringify(data, null, 2));
}