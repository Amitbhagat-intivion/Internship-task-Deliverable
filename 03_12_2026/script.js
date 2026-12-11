const form = document.getElementById('leadForm');
const fields = ['name', 'email', 'phone', 'source', 'status'];
const message = document.getElementById('message');

function validate(id) {
    const input = document.getElementById(id);
    const value = input.value.trim();
    let error = '';
    if (id === 'name' && value === '') error = 'Enter name';
    if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Enter a valid email';
    if (id === 'phone' && !/^\d{10}$/.test(value)) error = 'Enter a 10 digit phone number';
    if (id === 'source' && value === '') error = 'Select a source';
    if (id === 'status' && value === '') error = 'Select a status';
    document.getElementById(id + 'Error').textContent = error;
    input.classList.toggle('invalid', error !== '');
    return error === '';
}

fields.forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('input', () => { message.textContent = ''; validate(id); });
    input.addEventListener('blur', () => validate(id));
});

form.addEventListener('submit', event => {
    event.preventDefault();
    let valid = true;
    fields.forEach(id => {
        if (!validate(id)) valid = false;
    });
    if (valid) {
        message.textContent = 'Lead form validated successfully';
        form.reset();
    } else {
        message.textContent = '';
    }
});
