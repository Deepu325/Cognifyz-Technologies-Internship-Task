function getWeather() {
    const city = document.getElementById('city').value;

    fetch(`/api/weather?city=${city}`)
        .then(res => res.json())
        .then(data => {
            output.innerText = JSON.stringify(data, null, 2);
        })
        .catch(() => {
            output.innerText = "Error fetching data";
        });
}