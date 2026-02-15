const jwt = require('jsonwebtoken');
const Storage = require('../utils/storage');
const { success, error } = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || 'patient_lamisse_secure_key_2024';
const userStorage = new Storage('users.json');

exports.login = async (req, res, next) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return error(res, "Username and password required", 400);
        }

        const users = await userStorage.read();
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            const token = jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: '24h' });
            return success(res, { username: user.username, token }, "Login successful");
        }


        if (users.find(u => u.username === username)) {
            return error(res, "Invalid credentials", 401);
        }

        const newUser = { username, password };
        users.push(newUser);
        await userStorage.write(users);

        const token = jwt.sign({ username: newUser.username }, JWT_SECRET);
        success(res, { username: newUser.username, token }, "User registered and logged in", 201);
    } catch (err) {
        next(err);
    }
};
