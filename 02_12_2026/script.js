const form = document.getElementById('leadForm');
const rows = document.getElementById('leadRows');
const filter = document.getElementById('filter');
const sort = document.getElementById('sort');
const saved = localStorage.getItem('leads');
let leads = saved ? JSON.parse(saved) : [
    {
        "id": 1,
        "name": "Rahul Sharma",
        "email": "rahul@example.com",
        "phone": "9000000001",
        "company": "TCS",
        "source": "Website",
        "status": "New",
        "createdAt": "2026-12-01"
    },
    {
        "id": 2,
        "name": "Priya Patel",
        "email": "priya@example.com",
        "phone": "9000000002",
        "company": "Infosys",
        "source": "Referral",
        "status": "Contacted",
        "createdAt": "2026-12-02"
    },
    {
        "id": 3,
        "name": "Aman Verma",
        "email": "aman@example.com",
        "phone": "9000000003",
        "company": "Wipro",
        "source": "Email",
        "status": "Qualified",
        "createdAt": "2026-12-03"
    },
    {
        "id": 4,
        "name": "Neha Singh",
        "email": "neha@example.com",
        "phone": "9000000004",
        "company": "HCL",
        "source": "Website",
        "status": "New",
        "createdAt": "2026-12-04"
    }
];
let ascending = true;

function saveLeads() {
    localStorage.setItem('leads', JSON.stringify(leads));
}

function showLeads() {
    rows.innerHTML = '';
    const list = leads.filter(lead => filter.value === 'All' || lead.source === filter.value);
    document.getElementById('empty').textContent = list.length ? '' : 'No leads found';
    list.forEach(lead => {
        const tr = document.createElement('tr');
        const values = [lead.name, lead.email, lead.phone, lead.company, lead.source, lead.status];
        values.forEach(value => {
            const td = document.createElement('td');
            td.textContent = value;
            tr.appendChild(td);
        });
        const td = document.createElement('td');
        const button = document.createElement('button');
        button.textContent = 'Delete';
        button.classList.add('delete');
        button.dataset.id = lead.id;
        td.appendChild(button);
        tr.appendChild(td);
        rows.appendChild(tr);
    });
}

form.addEventListener('submit', event => {
    event.preventDefault();
    const lead = {
        id: Date.now(),
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        company: form.elements.company.value.trim(),
        source: form.elements.source.value,
        status: form.elements.status.value
    };
    if (!lead.name || !lead.email) return;
    leads.push(lead);
    saveLeads();
    form.reset();
    filter.value = 'All';
    showLeads();
});

rows.addEventListener('click', event => {
    if (event.target.classList.contains('delete')) {
        const id = Number(event.target.dataset.id);
        leads = leads.filter(lead => lead.id !== id);
        saveLeads();
        showLeads();
    }
});

filter.addEventListener('change', showLeads);
sort.addEventListener('click', () => {
    leads.sort((a, b) => ascending ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));
    sort.textContent = ascending ? 'Sort Z-A' : 'Sort A-Z';
    ascending = !ascending;
    saveLeads();
    showLeads();
});
showLeads();
