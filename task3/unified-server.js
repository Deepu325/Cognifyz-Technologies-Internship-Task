const express = require('express');
const app = express();
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const rateLimit = require('express-rate-limit');
// Task 8: Custom Middleware (Logging Requests)
function logger(req, res, next) {
    console.log(`${req.method} ${req.url}`);
    next();
}
app.use(logger);

const User = require('../task6/task6-User');

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/task6db')
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));

app.set('view engine', 'ejs');
app.set('views', [
    __dirname,
    path.join(__dirname, '../task 1'),
    path.join(__dirname, '../task2'),
    path.join(__dirname, '../task4/views'),
    path.join(__dirname, '../task5'),
    path.join(__dirname, '../task6'),
    path.join(__dirname, '../task7'),
    path.join(__dirname, '../task8/views'),
    path.join(__dirname, '../')
]);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static files for Task 3
app.use('/task3-style.css', express.static('task3-style.css'));
// Task 5 static files
app.use('/task5-style.css', express.static(path.join(__dirname, '../task5/task5-style.css')));
app.use('/task5-script.js', express.static(path.join(__dirname, '../task5/task5-script.js')));
// Task 6 static files
app.use('/task6-script.js', express.static(path.join(__dirname, '../task6/task6-script.js')));
// Task 7 static files
app.use('/task7/static/style.css', express.static(path.join(__dirname, '../task7/task7-style.css')));
app.use('/task7-script.js', express.static(path.join(__dirname, '../task7/task7-script.js')));
// Task 8 static files
app.use('/task8/static', express.static(path.join(__dirname, '../task8/public')));

// Rate limiting middleware
const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 5
});

// Task 8: Server-Side Caching (Simple In-Memory Cache)
let cache = {};

// Task 8: Background Task Simulation
function backgroundTask() {
    setTimeout(() => {
        console.log("Background job executed");
    }, 5000);
}
backgroundTask();

// Temporary storage for task2
let users = [];

// In-memory data for Task 5 (temporary storage)
let vehicles = [
    { id: 1, name: "Honda City", type: "Car" },
    { id: 2, name: "Royal Enfield Classic 350", type: "Bike" }
];

/* ---------- TASK 1 ROUTES ---------- */
app.get('/task1', (req, res) => {
    res.render('index');
});

app.post('/task1/submit', (req, res) => {
    const { username, email } = req.body;
    res.render('result', { name: username, email: email });
});

/* ---------- TASK 2 ROUTES ---------- */
app.get('/task2', (req, res) => {
    res.render('form');
});

app.post('/task2/register', (req, res) => {
    const { name, email, age } = req.body;

    if (!name || !email || !age) {
        return res.render('error', { message: "All fields are required" });
    }

    if (age < 18) {
        return res.render('error', { message: "Age must be 18 or above" });
    }

    users.push({ name, email, age });
    res.render('success', { name, email, age });
});

/* ---------- TASK 3 ROUTE ---------- */
app.get('/task3', (req, res) => {
    res.render('dashboard');
});

/* ---------- TASK 4 ROUTES ---------- */
// Task 4 static files
app.use('/task4/static', express.static(path.join(__dirname, '../task4/public')));

// Task 4 route
app.get('/task4', (req, res) => {
    res.render('task4/views/index');
});

/* ---------- TASK 5 ROUTES ---------- */
// API: Get all vehicles
app.get('/api/vehicles', (req, res) => {
    res.json(vehicles);
});

// API: Add new vehicle
app.post('/api/vehicles', (req, res) => {
    const { name, type } = req.body;
    const newVehicle = {
        id: vehicles.length + 1,
        name,
        type
    };
    vehicles.push(newVehicle);
    res.json(newVehicle);
});

// Task 5 page
app.get('/task5', (req, res) => {
    res.render('task5-index');
});

/* ---------- TASK 6 ROUTES ---------- */
// Authentication middleware
function authenticate(req, res, next) {
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ message: "Access denied" });

    try {
        const verified = jwt.verify(token, "secretkey");
        req.user = verified;
        next();
    } catch {
        res.status(400).json({ message: "Invalid token" });
    }
}

// User registration API
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const user = new User({
            name,
            email,
            password: hashedPassword
        });
        await user.save();
        res.json({ message: "User registered successfully" });
    } catch {
        res.status(400).json({ message: "User already exists" });
    }
});

// User login + JWT authentication
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id }, "secretkey", { expiresIn: "1h" });
    res.json({ token });
});

// Protected API endpoint
app.get('/api/profile', authenticate, async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
});

// Task 6 page
app.get('/task6', (req, res) => {
    res.render('task6-index');
});

/* ---------- TASK 7 ROUTES ---------- */
// External API route using free Open-Meteo (no key required)
app.get('/api/weather', apiLimiter, async (req, res) => {
    try {
        const city = req.query.city;
        if (!city) return res.status(400).json({ message: "City name is required" });

        // Step 1: Geocode city name to lat/lon
        const geoResponse = await axios.get(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`
        );

        if (!geoResponse.data.results || geoResponse.data.results.length === 0) {
            return res.status(404).json({ message: "City not found" });
        }

        const { latitude, longitude, name, country } = geoResponse.data.results[0];

        // Step 2: Fetch weather for those coordinates
        const weatherResponse = await axios.get(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
        );

        const weather = weatherResponse.data.current_weather;

        res.json({
            location: `${name}, ${country}`,
            temperature: `${weather.temperature}°C`,
            windspeed: `${weather.windspeed} km/h`,
            condition: `Weather Code: ${weather.weathercode}`,
            source: "Open-Meteo"
        });
    } catch (error) {
        console.error("Task 7 API Error:", error.message);
        res.status(500).json({ message: "External API error", detail: error.message });
    }
});

// Task 7 page
app.get('/task7', (req, res) => {
    res.render('task7-index');
});

/* ---------- TASK 8 ROUTES ---------- */
// Task 8 API with caching
app.get('/api/time', (req, res) => {
    if (cache.time) {
        return res.json({ time: cache.time, source: "cache" });
    }

    const currentTime = new Date().toLocaleTimeString();
    cache.time = currentTime;

    // Clear cache after 10 seconds
    setTimeout(() => {
        cache = {};
    }, 10000);

    res.json({ time: currentTime, source: "server" });
});

// Task 8 page
app.get('/task8', (req, res) => {
    res.render('task8/views/index');
});

app.listen(3003, () => {
    console.log('Server running at http://localhost:3003');
});