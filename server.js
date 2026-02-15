const express = require("express");
const cors = require("cors");
const path = require("path");
const logger = require('./src/middlewares/logger');
const errorHandler = require('./src/middlewares/errorHandler');
const authRoutes = require('./src/routes/authRoutes');
const patientRoutes = require('./src/routes/patientRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(logger);

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);

// Error Handling
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
