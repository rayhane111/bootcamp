const { error } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
    console.error(err.stack);
    error(res, err.message || "Internal Server Error", err.status || 500);
};

module.exports = errorHandler;
