import { getUsers, saveUsers } from "./storage.js";
import { hashPassword, redirectIfLoggedIn } from "./auth.js";

redirectIfLoggedIn();

window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        redirectIfLoggedIn();
    }
});


// Select HTML elements

const form = document.getElementById("register-form");

const nameInput = document.getElementById("name");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirm-password");

const nameError = document.getElementById("name-error");
const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");
const confirmError = document.getElementById("confirm-error");

const showPassword = document.getElementById("show-password");
const registerSuccess = document.getElementById("register-success");

const registerButton = form.querySelector(".login-btn") ||
                       form.querySelector('button[type="submit"]');


// Regex patterns

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const passwordPattern = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[\p{P}\p{S}]).{8,}$/u;


// Name validation

function validateName() {

    if (nameInput.value.trim() === "") {

        nameError.textContent = "Full name is required";
        nameError.hidden = false;
        nameInput.classList.add("invalid");

        return false;

    } else {

        nameError.textContent = "";
        nameError.hidden = true;
        nameInput.classList.remove("invalid");

        return true;

    }

}


// Email validation

function validateEmail() {

    const enteredEmail = email.value.trim().toLowerCase();

    let emailExists = false;

    try {
        const users = getUsers();
        emailExists = users.some(function (user) {
            return user.email.toLowerCase() === enteredEmail;
        });
    } catch (error) {
        emailError.textContent = "Could not read saved users. Please check browser storage.";
        emailError.hidden = false;
        email.classList.add("invalid");
        return false;
    }

    if (enteredEmail === "") {

        emailError.textContent = "Email is required";
        emailError.hidden = false;
        email.classList.add("invalid");

        return false;

    } else if (!emailPattern.test(enteredEmail)) {

        emailError.textContent = "Email is not valid";
        emailError.hidden = false;
        email.classList.add("invalid");

        return false;

    } else if (emailExists) {

        emailError.textContent = "An account with this email already exists";
        emailError.hidden = false;
        email.classList.add("invalid");

        return false;

    } else {

        emailError.textContent = "";
        emailError.hidden = true;
        email.classList.remove("invalid");

        return true;

    }

}


// Password validation

function validatePassword() {

    if (password.value === "") {

        passwordError.textContent = "Password is required";
        passwordError.hidden = false;
        password.parentElement.classList.add("invalid");

        return false;

    } else if (!passwordPattern.test(password.value)) {

        passwordError.textContent = "Password must contain at least 8 characters, an uppercase letter, a number and a symbol";

        passwordError.hidden = false;
        password.parentElement.classList.add("invalid");

        return false;

    } else {

        passwordError.textContent = "";
        passwordError.hidden = true;
        password.parentElement.classList.remove("invalid");

        return true;

    }

}


// Confirm password validation

function validateConfirmPassword() {

    if (confirmPassword.value === "") {

        confirmError.textContent = "Please confirm your password";
        confirmError.hidden = false;
        confirmPassword.classList.add("invalid");

        return false;

    } else if (confirmPassword.value !== password.value) {

        confirmError.textContent = "Passwords don't match";
        confirmError.hidden = false;
        confirmPassword.classList.add("invalid");

        return false;

    } else {

        confirmError.textContent = "";
        confirmError.hidden = true;
        confirmPassword.classList.remove("invalid");

        return true;

    }

}


// Form submission

form.addEventListener("submit", async function (e) {

    e.preventDefault();

    if (registerButton.disabled) {
        return;
    }

    registerSuccess.hidden = true;

    try {

        const nameValid = validateName();
        const emailValid = validateEmail();
        const passwordValid = validatePassword();
        const confirmValid = validateConfirmPassword();

        if (nameValid && emailValid && passwordValid && confirmValid) {

            registerButton.disabled = true;

            const name = nameInput.value.trim();
            const enteredEmail = email.value.trim().toLowerCase();

            const hashedPassword = await hashPassword(password.value);


            // Create new user object

            const newUser = {

                id: crypto.randomUUID(),
                name: name,
                email: enteredEmail,
                passwordHash: hashedPassword

            };


            // Get existing users

            const users = getUsers();


            // Check duplicate email again

            const emailExists = users.some(function (user) {

                return user.email.toLowerCase() === enteredEmail;

            });

            if (emailExists) {

                emailError.textContent = "An account with this email already exists";
                emailError.hidden = false;
                email.classList.add("invalid");

                registerButton.disabled = false;

                return;

            }


            // Add and save new user

            users.push(newUser);

            saveUsers(users);


            // Show success message

            registerSuccess.classList.remove("error");
            registerSuccess.classList.add("success");

            registerSuccess.textContent = "Account created successfully! Redirecting to login...";

            registerSuccess.hidden = false;


            // Reset form

            form.reset();

            password.type = "password";
            showPassword.textContent = "Show";


            // Redirect to login page

            setTimeout(function () {

                window.location.replace("login.html");

            }, 2000);

        }

    } catch (error) {

        console.log("Registration failed", error);

        registerSuccess.classList.remove("success");
        registerSuccess.classList.add("error");

        registerSuccess.textContent = "Registration failed. Please try again.";

        registerSuccess.hidden = false;

        registerButton.disabled = false;

    }

});


// Blur events

nameInput.addEventListener("blur", validateName);

email.addEventListener("blur", validateEmail);

password.addEventListener("blur", function () {
    validatePassword();
    if (confirmPassword.value !== "") {
        validateConfirmPassword();
    }
});

confirmPassword.addEventListener("blur", validateConfirmPassword);


// Password Show/Hide

showPassword.addEventListener("click", function () {

    if (password.type === "password") {

        password.type = "text";
        showPassword.textContent = "Hide";

    } else {

        password.type = "password";
        showPassword.textContent = "Show";

    }

});
