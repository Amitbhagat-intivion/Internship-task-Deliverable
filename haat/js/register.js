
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


// Regex patterns

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;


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

    const users = JSON.parse(localStorage.getItem("haat_users")) || [];

    const enteredEmail = email.value.trim().toLowerCase();

    const emailExists = users.some(function (user) {

        return user.email.toLowerCase() === enteredEmail;

    });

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


// Form submit event

form.addEventListener("submit", function (e) {

    e.preventDefault();

    const nameValid = validateName();
    const emailValid = validateEmail();
    const passwordValid = validatePassword();
    const confirmValid = validateConfirmPassword();

    if (nameValid && emailValid && passwordValid && confirmValid) {

        console.log("All fields are valid");

    }

});


// Blur events

nameInput.addEventListener("blur", validateName);

email.addEventListener("blur", validateEmail);

password.addEventListener("blur", validatePassword);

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
