const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { nanoid } = require('nanoid');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors({ origin: 'http://localhost:3001' }));

const ACCESS_SECRET = 'access_secret_key_2025';
const REFRESH_SECRET = 'refresh_secret_key_2025';

let users = [];
let refreshTokens = [];
let products = [
    { id: nanoid(6), name: 'Ноутбук', category: 'Электроника', description: 'Мощный ноутбук', price: 1200, stock: 10 },
    { id: nanoid(6), name: 'Футболка', category: 'Одежда', description: 'Хлопок', price: 25, stock: 20 },
    { id: nanoid(6), name: 'Кроссовки', category: 'Обувь', description: 'Беговые кроссовки', price: 80, stock: 15 },
];

const hashPassword = async (password) => bcrypt.hash(password, 10);
const verifyPassword = async (password, hash) => bcrypt.compare(password, hash);

const generateAccessToken = (user) => {
    return jwt.sign({ sub: user.id, email: user.email, role: user.role }, ACCESS_SECRET, { expiresIn: '15m' });
};

const generateRefreshToken = (user) => {
    return jwt.sign({ sub: user.id, email: user.email, role: user.role }, REFRESH_SECRET, { expiresIn: '7d' });
};

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    try {
        req.user = jwt.verify(token, ACCESS_SECRET);
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

const roleMiddleware = (allowedRoles) => (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Forbidden' });
    }
    next();
};

// ========== AUTH ==========
app.post('/api/auth/register', async (req, res) => {
    const { email, first_name, last_name, password, role = 'user' } = req.body;
    if (!email || !first_name || !last_name || !password) {
        return res.status(400).json({ error: 'All fields required' });
    }
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'User already exists' });
    }
    const newUser = {
        id: nanoid(6),
        email,
        first_name,
        last_name,
        role: ['user', 'seller', 'admin'].includes(role) ? role : 'user',
        passwordHash: await hashPassword(password),
    };
    users.push(newUser);
    res.status(201).json({ id: newUser.id, email, first_name, last_name, role: newUser.role });
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    if (!await verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    refreshTokens.push(refreshToken);
    res.json({ accessToken, refreshToken, user: { id: user.id, email, first_name: user.first_name, last_name: user.last_name, role: user.role } });
});

app.post('/api/auth/refresh', (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token required' });
    if (!refreshTokens.includes(refreshToken)) return res.status(401).json({ error: 'Invalid refresh token' });
    try {
        const payload = jwt.verify(refreshToken, REFRESH_SECRET);
        const user = users.find(u => u.id === payload.sub);
        if (!user) return res.status(401).json({ error: 'User not found' });
        const index = refreshTokens.indexOf(refreshToken);
        refreshTokens.splice(index, 1);
        res.json({ accessToken: generateAccessToken(user), refreshToken: generateRefreshToken(user) });
    } catch (err) {
        res.status(401).json({ error: 'Invalid refresh token' });
    }
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
    const user = users.find(u => u.id === req.user.sub);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ id: user.id, email: user.email, first_name: user.first_name, last_name: user.last_name, role: user.role });
});

// ========== USERS (ADMIN ONLY) ==========
app.get('/api/users', authMiddleware, roleMiddleware(['admin']), (req, res) => {
    res.json(users.map(u => ({ id: u.id, email: u.email, first_name: u.first_name, last_name: u.last_name, role: u.role })));
});

app.delete('/api/users/:id', authMiddleware, roleMiddleware(['admin']), (req, res) => {
    const index = users.findIndex(u => u.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'User not found' });
    users.splice(index, 1);
    res.status(204).send();
});

// ========== PRODUCTS ==========
app.get('/api/products', (req, res) => {
    res.json(products);
});

app.get('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
});

app.post('/api/products', authMiddleware, roleMiddleware(['seller', 'admin']), (req, res) => {
    const { name, category, description, price, stock } = req.body;
    if (!name || !category || price === undefined) {
        return res.status(400).json({ error: 'Name, category and price required' });
    }
    const newProduct = {
        id: nanoid(6),
        name,
        category,
        description: description || '',
        price: Number(price),
        stock: Number(stock || 0)
    };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

app.put('/api/products/:id', authMiddleware, roleMiddleware(['seller', 'admin']), (req, res) => {
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Product not found' });
    products[index] = { ...products[index], ...req.body, id: products[index].id };
    if (req.body.price) products[index].price = Number(req.body.price);
    if (req.body.stock) products[index].stock = Number(req.body.stock);
    res.json(products[index]);
});

app.delete('/api/products/:id', authMiddleware, roleMiddleware(['admin']), (req, res) => {
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Product not found' });
    products.splice(index, 1);
    res.status(204).send();
});

app.listen(PORT, () => {
    console.log(`\n🚀 Сервер: http://localhost:${PORT}`);
    console.log(`📋 POST   /api/auth/register`);
    console.log(`📋 POST   /api/auth/login`);
    console.log(`📋 GET    /api/products`);
    console.log(`📋 POST   /api/products (seller/admin)`);
    console.log(`📋 PUT    /api/products/:id (seller/admin)`);
    console.log(`📋 DELETE /api/products/:id (admin)`);
    console.log(`📋 GET    /api/users (admin)`);
});
