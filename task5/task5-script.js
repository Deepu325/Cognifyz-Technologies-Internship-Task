const vehicleList = document.getElementById('vehicleList');
const form = document.getElementById('vehicleForm');

// Fetch data from API
function loadVehicles() {
    fetch('/api/vehicles')
        .then(res => res.json())
        .then(data => {
            vehicleList.innerHTML = "";
            data.forEach(v => {
                const li = document.createElement('li');
                li.textContent = `${v.name} (${v.type})`;
                vehicleList.appendChild(li);
            });
        });
}

// Add new vehicle
form.addEventListener('submit', e => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const type = document.getElementById('type').value;

    fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type })
    })
    .then(() => {
        form.reset();
        loadVehicles();
    });
});

loadVehicles();