const express = require('express');
const app = express();

// Middleware to read form data
app.use(express.urlencoded({ extended: true }));

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', __dirname);

// Route to display form
app.get('/', (req, res) => {
    res.render('index');
});

// Route to handle form submission
app.post('/submit', (req, res) => {
    const { username, email } = req.body;

    res.render('result', {
        name: username,
        email: email
    });
});

// Start server
app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});