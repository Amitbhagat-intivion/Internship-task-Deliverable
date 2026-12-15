const form = document.getElementById('leadForm');
const fields = ['name', 'email', 'phone', 'source', 'status'];
const message = document.getElementById('message');

// Apply the field's rule, update its error message and return whether it passed.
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
    // Clear the previous success message on edits and check the field again on exit.
    input.addEventListener('input', () => { message.textContent = ''; validate(id); });
    input.addEventListener('blur', () => validate(id));
});

form.addEventListener('submit', event => {
    event.preventDefault();
    // Check every field so all errors appear together, including on untouched fields.
    let valid = true;
    fields.forEach(id => {
        if (!validate(id)) valid = false;
    });
    // This exercise ends with validation and a reset. It does not save the lead.
    if (valid) {
        message.textContent = 'Lead form validated successfully';
        form.reset();
    } else {
        message.textContent = '';
    }
});
