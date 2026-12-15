import { getUsers, saveUsers } from "./storage.js";
import { hashPassword, redirectIfLoggedIn, getRedirectPage } from "./auth.js";

redirectIfLoggedIn();
window.addEventListener("pageshow", redirectIfLoggedIn);

// Carry the original destination through registration and the following sign-in.
const redirect = getRedirectPage();
const loginPage = redirect === "index.html" ? "login.html" :
    "login.html?redirect=" + encodeURIComponent(redirect);
document.querySelector(".register a").href = loginPage;

const form = document.getElementById("register-form");
const nameInput = document.getElementById("name");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirm-password");
const showPassword = document.getElementById("show-password");
const success = document.getElementById("register-success");
const registerButton = form.querySelector(".login-btn");

const MIN_PASSWORD_LENGTH = 8;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Keep the error message, field styling and screen reader state in sync.
function fieldError(input, errorId, message) {
    const error = document.getElementById(errorId);
    error.textContent = message;
    error.hidden = message === "";
    input.setAttribute("aria-invalid", String(message !== ""));
    const box = input === password ? input.parentElement : input;
    box.classList.toggle("invalid", message !== "");
    return message === "";
}

function validateName() {
    const message = nameInput.value.trim() ? "" : "Full name is required";
    return fieldError(nameInput, "name-error", message);
}

// Ignore surrounding spaces and letter case when checking for an existing account.
function validateEmail() {
    const value = email.value.trim().toLowerCase();
    let message = "";
    if (!value) message = "Email is required";
    else if (!emailPattern.test(value)) message = "Email is not valid";
    else {
        try {
            if (getUsers().some(user => user.email.toLowerCase() === value)) {
                message = "An account with this email already exists";
            }
        } catch (error) {
            message = "Could not read saved users. Check browser storage.";
        }
    }
    return fieldError(email, "email-error", message);
}

// Accept both punctuation and Unicode symbols for the special character requirement.
function validatePassword() {
    const value = password.value;
    let message = "";
    if (!value) message = "Password is required";
    else if (value.length < MIN_PASSWORD_LENGTH || !/[A-Z]/.test(value) ||
        !/[0-9]/.test(value) || !/[\p{P}\p{S}]/u.test(value)) {
        message = "Use at least " + MIN_PASSWORD_LENGTH + " characters, an uppercase letter, a number and a symbol";
    }
    return fieldError(password, "password-error", message);
}

function validateConfirmPassword() {
    let message = "";
    if (!confirmPassword.value) message = "Please confirm your password";
    else if (confirmPassword.value !== password.value) message = "Passwords don't match";
    return fieldError(confirmPassword, "confirm-error", message);
}

// Validate each field on exit and recheck the confirmation if the password changed.
nameInput.addEventListener("blur", validateName);
email.addEventListener("blur", validateEmail);
password.addEventListener("blur", function () {
    validatePassword();
    if (confirmPassword.value) validateConfirmPassword();
});
confirmPassword.addEventListener("blur", validateConfirmPassword);

form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (registerButton.disabled) return;
    success.hidden = true;
    // Run every check so the user can see all errors in one submission.
    const nameValid = validateName();
    const emailValid = validateEmail();
    const passwordValid = validatePassword();
    const confirmValid = validateConfirmPassword();
    if (!nameValid || !emailValid || !passwordValid || !confirmValid) return;

    // Block repeat submissions while hashing the password and saving the new account.
    registerButton.disabled = true;
    try {
        const name = nameInput.value.trim();
        const address = email.value.trim().toLowerCase();
        const passwordHash = await hashPassword(password.value);
        const users = getUsers();
        // Check again after hashing, in case another tab registered the same email.
        if (users.some(user => user.email.toLowerCase() === address)) {
            fieldError(email, "email-error", "An account with this email already exists");
            registerButton.disabled = false;
            return;
        }
        users.push({ id: crypto.randomUUID(), name: name, email: address, passwordHash: passwordHash });
        saveUsers(users);
        success.className = "success";
        success.textContent = "Account created successfully! Redirecting to login...";
        success.hidden = false;
        form.reset();
        setTimeout(function () { location.replace(loginPage); }, 1500);
    } catch (error) {
        success.className = "error";
        success.textContent = "Registration failed. Please try again.";
        success.hidden = false;
        registerButton.disabled = false;
    }
});

showPassword.addEventListener("click", function () {
    const visible = password.type === "password";
    password.type = visible ? "text" : "password";
    showPassword.textContent = visible ? "Hide" : "Show";
});
