const search = document.getElementById('search');
const city = document.getElementById('city');
const message = document.getElementById('message');
const container = document.getElementById('users');
let users = [];

function showUsers() {
    const list = users.filter(user => {
        const nameMatch = user.name.toLowerCase().includes(search.value.toLowerCase());
        const cityMatch = city.value === 'All' || user.address.city === city.value;
        return nameMatch && cityMatch;
    });
    container.innerHTML = '';
    list.forEach(user => {
        const card = document.createElement('article');
        card.className = 'user';
        const name = document.createElement('h2');
        name.textContent = user.name;
        card.appendChild(name);
        [user.email, user.phone, user.address.city].forEach(value => {
            const p = document.createElement('p');
            p.textContent = value;
            card.appendChild(p);
        });
        container.appendChild(card);
    });
    message.textContent = list.length ? '' : 'No users found';
}

async function loadUsers() {
    message.textContent = 'Loading...';
    search.disabled = true;
    city.disabled = true;
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        if (!response.ok) throw new Error('Request failed');
        users = await response.json();
        const cities = [...new Set(users.map(user => user.address.city))];
        cities.forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            city.appendChild(option);
        });
        search.disabled = false;
        city.disabled = false;
        showUsers();
    } catch (error) {
        message.textContent = 'Could not load users. Please check your internet and reload.';
    }
}
search.addEventListener('input', showUsers);
city.addEventListener('change', showUsers);
loadUsers();
