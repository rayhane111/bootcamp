// Check authentication
if (localStorage.getItem("loggedIn") !== "true" || !localStorage.getItem("username")) {
    localStorage.removeItem("loggedIn");
    window.location.href = "index.html";
}

const username = localStorage.getItem("username");
if (document.getElementById("nav-username")) {
    document.getElementById("nav-username").innerText = username;
    const initials = username.substring(0, 2).toUpperCase();
    const avatar = document.querySelector(".user-avatar");
    if (avatar) avatar.innerText = initials;
}

const API_URL = "/api/patients";
let allPatients = [];
let genderChartInstance = null;
let ageChartInstance = null;


async function loadPatients() {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch(API_URL, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();

        if (!data.success) throw new Error(data.error);

        allPatients = data.data;
        renderDashboard();
    } catch (e) {
        console.error("Load error:", e);
    }
}

function renderDashboard() {
    renderStats();
    renderCharts();
    filterPatients();
}

function renderStats() {
    document.getElementById("stat-total").innerText = allPatients.length;





    const activeCount = allPatients.filter(p => p.status === 'Active' || !p.status).length;
    document.getElementById("stat-active").innerText = activeCount;


    document.getElementById("stat-pending").innerText = allPatients.length - activeCount;
}

function renderTable(patients) {
    const tbody = document.getElementById("patient-table-body");
    tbody.innerHTML = "";

    patients.forEach(p => {
        const tr = document.createElement("tr");
        const dateStr = p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '-';
        const statusClass = (p.status === 'Active' || !p.status) ? 'bg-success' : 'bg-warning';
        const statusText = p.status || 'Active';

        tr.innerHTML = `
            <td><strong>${p.name}</strong></td>
            <td>${p.age}</td>
            <td>${p.phone || '-'}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>${dateStr}</td>
            <td>
                <div class="action-btns">
                    <button class="btn-sm" onclick="viewPatient('${p.id}')">👁</button>
                    <button class="btn-sm" onclick="openEditModal('${p.id}')">✏️</button>
                    <button class="btn-sm" onclick="deletePatient('${p.id}')" style="color:red;">🗑</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}



function filterPatients() {
    const search = document.getElementById("search-input").value.toLowerCase();
    const statusFilter = document.getElementById("filter-status").value;

    const filtered = allPatients.filter(p => {
        const matchName = p.name.toLowerCase().includes(search);
        const matchStatus = statusFilter ? (p.status === statusFilter) : true;
        return matchName && matchStatus;
    });

    renderTable(filtered);
}


function openModal(id) {
    document.getElementById(id).classList.add('active');
    if (id === 'add-modal') {
        document.getElementById("modal-title").innerText = "Add New Patient";
        document.getElementById("patient-form").reset();
        document.getElementById("patient-id").value = "";
    }
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

function openEditModal(id) {
    const p = allPatients.find(x => x.id === id);
    if (!p) return;

    openModal('add-modal');
    document.getElementById("modal-title").innerText = "Edit Patient";

    document.getElementById("patient-id").value = p.id;
    document.getElementById("p-name").value = p.name;
    document.getElementById("p-age").value = p.age;
    document.getElementById("p-phone").value = p.phone || "";
    document.getElementById("p-sex").value = p.sex || "M";
    document.getElementById("p-address").value = p.address || "";
    document.getElementById("p-status").value = p.status || "Active";
    document.getElementById("p-notes").value = p.notes || "";
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById("patient-id").value;
    const patientData = {
        name: document.getElementById("p-name").value,
        age: document.getElementById("p-age").value,
        phone: document.getElementById("p-phone").value,
        sex: document.getElementById("p-sex").value,
        address: document.getElementById("p-address").value,
        status: document.getElementById("p-status").value,
        notes: document.getElementById("p-notes").value,
        password: document.getElementById("p-password").value
    };

    if (!patientData.password) {
        alert("Password is required to confirm this action.");
        return;
    }

    try {
        let method = "POST";
        let url = API_URL;

        if (id) {
            method = "PUT";
            url = `${API_URL}/${id}`;
        }

        const token = localStorage.getItem("token");
        const res = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(patientData)
        });

        const result = await res.json();
        if (result.success) {
            closeModal('add-modal');
            loadPatients();
        } else {
            alert(result.error);
        }
    } catch (err) {
        console.error(err);
        alert("Operation failed");
    }
}

function viewPatient(id) {
    const p = allPatients.find(x => x.id === id);
    if (!p) return;

    const details = document.getElementById("patient-details");
    details.innerHTML = `
        <p><strong>Name:</strong> ${p.name}</p>
        <p><strong>Age:</strong> ${p.age}</p>
        <p><strong>Sex:</strong> ${p.sex || '-'}</p>
        <p><strong>Phone:</strong> ${p.phone || '-'}</p>
        <p><strong>Address:</strong> ${p.address || '-'}</p>
        <p><strong>Status:</strong> ${p.status || 'Active'}</p>
        <p><strong>Notes:</strong> ${p.notes || '-'}</p>
        <hr style="margin: 1rem 0;">
        <p><strong>Registered:</strong> ${p.createdAt ? new Date(p.createdAt).toLocaleString() : '-'}</p>
    `;
    openModal('view-modal');
}

function deletePatient(id) {
    document.getElementById("delete-patient-id").value = id;
    document.getElementById("delete-password").value = "";
    openModal('delete-modal');
}

async function confirmDelete() {
    const id = document.getElementById("delete-patient-id").value;
    const password = document.getElementById("delete-password").value;

    if (!password) {
        alert("Password required");
        return;
    }

    try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ password })
        });
        const result = await res.json();
        if (result.success) {
            closeModal('delete-modal');
            loadPatients();
        }
        else alert(result.error);
    } catch (e) { console.error(e); }
}

// --- Charts ---

function renderCharts() {
    const ctxGender = document.getElementById('genderChart').getContext('2d');
    const ctxAge = document.getElementById('ageChart').getContext('2d');

    // Data Prep
    const males = allPatients.filter(p => p.sex === 'M').length;
    const females = allPatients.filter(p => p.sex === 'F').length;

    // Age Groups
    const ageGroups = { '0-18': 0, '19-40': 0, '41-60': 0, '60+': 0 };
    allPatients.forEach(p => {
        const age = parseInt(p.age);
        if (age <= 18) ageGroups['0-18']++;
        else if (age <= 40) ageGroups['19-40']++;
        else if (age <= 60) ageGroups['41-60']++;
        else ageGroups['60+']++;
    });

    // Destroy old custom charts if using global var (simple logic here)
    if (genderChartInstance) genderChartInstance.destroy();
    if (ageChartInstance) ageChartInstance.destroy();

    genderChartInstance = new Chart(ctxGender, {
        type: 'doughnut',
        data: {
            labels: ['Male', 'Female'],
            datasets: [{
                data: [males, females],
                backgroundColor: ['#185dccff', '#e7318cff']
            }]
        },
        options: { plugins: { title: { display: true, text: 'Gender Distribution' } } }
    });

    ageChartInstance = new Chart(ctxAge, {
        type: 'bar',
        data: {
            labels: Object.keys(ageGroups),
            datasets: [{
                label: 'Patients by Age',
                data: Object.values(ageGroups),
                backgroundColor: '#0c83d3ff'
            }]
        },
        options: { plugins: { title: { display: true, text: 'Age Demographics' } } }
    });
}

// Init
loadPatients();
