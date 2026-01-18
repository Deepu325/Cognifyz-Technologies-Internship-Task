const express = require('express');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', __dirname);

// Temporary server-side storage
let users = [];

// Show form
app.get('/', (req, res) => {
    res.render('form');
});

// Handle submission with server-side validation
app.post('/register', (req, res) => {
    const { name, email, age } = req.body;

    // Server-side validation
    if (!name || !email || !age) {
        return res.render('error', { message: "All fields are required" });
    }

    if (age < 18) {
        return res.render('error', { message: "Age must be 18 or above" });
    }

    // Store validated data
    users.push({ name, email, age });

    res.render('success', { name, email, age });
});

// Start server
app.listen(3001, () => {
    console.log("Server running at http://localhost:3001");
});