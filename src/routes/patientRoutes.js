const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');

const authenticateToken = require('../middlewares/authMiddleware');

router.get('/', authenticateToken, patientController.getAllPatients);
router.post('/', authenticateToken, patientController.createPatient);
router.put('/:id', authenticateToken, patientController.updatePatient);
router.delete('/:id', authenticateToken, patientController.deletePatient);

module.exports = router;
