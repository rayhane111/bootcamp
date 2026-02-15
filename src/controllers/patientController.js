const Storage = require('../utils/storage');
const { success, error } = require('../utils/response');

const patientStorage = new Storage('patients.json');
const userStorage = new Storage('users.json');

async function verifyUserPassword(username, password) {
    const users = await userStorage.read();
    const user = users.find(u => u.username === username);
    return user && user.password === password;
}

exports.getAllPatients = async (req, res, next) => {
    try {
        const patients = await patientStorage.read();
        success(res, patients);
    } catch (err) {
        next(err);
    }
};

exports.createPatient = async (req, res, next) => {
    try {
        const { name, age, phone, sex, address, notes, status, password } = req.body;

        // Verify password
        if (!password || !(await verifyUserPassword(req.user.username, password))) {
            return error(res, "Invalid password. Operation denied.", 403);
        }

        if (!name || !age) {
            return error(res, "Name and age required", 400);
        }


        if (!/^[a-zA-Z\s]+$/.test(name)) {
            return error(res, "Name must contain only letters", 400);
        }

        const patients = await patientStorage.read();

        const exists = patients.some(p =>
            p.name.trim().toLowerCase() === name.trim().toLowerCase() &&
            p.age == age
        );
        if (exists) return error(res, "Patient already exists", 400);


        const newPatient = {
            id: Date.now().toString(),
            name,
            age,
            phone: phone || "",
            sex: sex || "",
            address: address || "",
            notes: notes || "",
            status: status || "Active",
            createdAt: new Date().toISOString()
        };

        patients.push(newPatient);
        await patientStorage.write(patients);

        success(res, newPatient, "Patient created", 201);
    } catch (err) {
        next(err);
    }
};

exports.updatePatient = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const { password } = updates;

        // Verify password
        if (!password || !(await verifyUserPassword(req.user.username, password))) {
            return error(res, "Invalid password. Operation denied.", 403);
        }

        delete updates.password; // Don't save password in patient data

        const patients = await patientStorage.read();
        const index = patients.findIndex(p => p.id === id);

        if (index === -1) {
            return error(res, "Patient not found", 404);
        }

        patients[index] = { ...patients[index], ...updates };
        await patientStorage.write(patients);

        success(res, patients[index], "Patient updated");
    } catch (err) {
        next(err);
    }
};

exports.deletePatient = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { password } = req.body;

        // Verify password
        if (!password || !(await verifyUserPassword(req.user.username, password))) {
            return error(res, "Invalid password. Operation denied.", 403);
        }

        let patients = await patientStorage.read();
        const initialLength = patients.length;

        patients = patients.filter(p => p.id !== id);

        if (patients.length === initialLength) {
            return error(res, "Patient not found", 404);
        }

        await patientStorage.write(patients);
        success(res, null, "Patient deleted");
    } catch (err) {
        next(err);
    }
};
