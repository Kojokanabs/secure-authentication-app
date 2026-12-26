
const express = require('express');
const argon2 = require('argon2');
const Database = require('better-sqlite3');
const db = new Database('users.db');
const session = require('express-session');
const crypto =require('crypto');
const { rateLimit } = require('express-rate-limit');
const helmet = require('helmet');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
    )
`);

const app = express();
app.use(helmet());

app.use(express.json());
app.use(session({
    name: 'app.sid',
    secret: 'my-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax'
    }
}));

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        error: 'Too many login attempts. Please try again later'
    }
});

const verifyCsrfToken = (req, res, next) => {
    const token = req.headers['x-csrf-token'];

    if (!token || token !== req.session.csrfToken) {
        return res.status(403).json({
            error: 'Invalid CSRF token'
        });
    }

    next();
};

app.use(express.static('public'));

const PORT = 3000;

app.get('/', (req, res) => {
    res.send('Welcome to Secure Authentication App!');
});

app.post('/register', verifyCsrfToken, async (req, res) => {
    const { username, password } = req.body;

    if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    !username ||
    !password
)  {
        return res.status(400).json({
            error:'Username and password are required'

        });
    }

    // 2. Check minimum lengths (ADD HERE)
    if (username.length < 3 || password.length < 8) {
        return res.status(400).json({
            error: 'Username must be at least 3 characters and password at least 8 characters'
        });
    }

    if (username.length > 30 || password.length > 64) {
    return res.status(400).json({
        error: 'Username or password exceeds the maximum allowed length'
    });
}

    const hashedPassword =await argon2.hash(password);
    const stmt = db.prepare(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)'
);

try {
        stmt.run(username, hashedPassword);
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({
                error: 'Username already exists'
            });
        }

        throw error;
    } 

    res.status(201).json({
        message: 'user registered successfully',
        username: username,
    });
});

app.post('/login', loginLimiter, verifyCsrfToken, async (req, res) => {

    const { username, password } = req.body;

    if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    !username ||
    !password
)  {
        return res.status(400).json({
            error: 'Username and password are required'
        });
    }

    

    const stmt = db.prepare(
        'select * FROM users WHERE username = ?'
    );

    const user = stmt.get(username);

    if(!user) {
        return res.status(401).json({
            error: 'Invalid username or password'
        });
    }

    const passwordMatch = await argon2.verify(
        user.password_hash,
        password
    );

    if(!passwordMatch) {
        return res.status(401).json({
            error: 'Invalid username or password'
        });
    }
req.session.regenerate((err) => {
    if(err) {
        return res.status(500).json({
            error: 'Could not create session'
        });
    }
    
    req.session.userId = user.id;

        res.status(200).json({
            message: 'Login successful',
            username: user.username
        });
    });
});

app.get('/csrf-token', (req, res) => {
    if(!req.session.csrfToken) {
        req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }

    res.json({
        csrfToken: req.session.csrfToken
    });
});

app.get('/profile', (req, res) => {
    if(!req.session.userId) {
        return res.status(401).json({
            error: 'Please log in first'
        });
    }

    const stmt = db.prepare(
        'SELECT username From users WHERE id = ?'
    );

    const user = stmt.get(req.session.userId);

    res.status(200).json({
        message: 'Welcome! You are authenticated.',
        username: user.username
    });
}
)


app.get('/users/:id', (req, res) => {

    if (!req.session.userId) {
        return res.status(401).json({
            error: 'Please log in first'
        });
    }

    const requestedUserId = Number(req.params.id);

    if (requestedUserId !== req.session.userId) {
        return res.status(403).json({
            error: 'You are not authorized to access this user'
        });
    }

    const stmt = db.prepare(
        'SELECT id, username FROM users WHERE id = ?'
    );

    const user = stmt.get(requestedUserId);

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    res.status(200).json(user);
});




app.post('/logout', verifyCsrfToken, (req, res) => {
    
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                error: 'Could not log out'
            });
        }

        res.clearCookie('app.sid');

        res.status(200).json({
            message: 'Logged out successfully'
        });
    });

});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});



   