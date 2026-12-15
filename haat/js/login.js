
import { getUsers } from "./storage.js";

import {
    hashPassword,
    setSession,
    redirectIfLoggedIn,
    getRedirectPage
} from "./auth.js";

redirectIfLoggedIn();

window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        redirectIfLoggedIn();
    }
});


// Select elements

const form = document.getElementById("login-form");

const email = document.getElementById("email");
const password = document.getElementById("password");

const loginError = document.getElementById("login-error");
const loginSuccess = document.getElementById("login-success");

const showPassword = document.getElementById("show-password");

const loginButton = form.querySelector(".login-btn");


// Login attempt settings

const MAX_ATTEMPTS = 3;
const LOCK_SECONDS = 30;

let failedAttempts = Number(
    sessionStorage.getItem("haat_login_attempts")
) || 0;

let lockUntil = Number(
    sessionStorage.getItem("haat_login_locked_until")
) || 0;

let timer;


// Reset login attempts

function resetAttempts() {

    failedAttempts = 0;
    lockUntil = 0;

    sessionStorage.removeItem("haat_login_attempts");
    sessionStorage.removeItem("haat_login_locked_until");

}


// Update countdown

function updateCountdown() {

    const seconds = Math.ceil((lockUntil - Date.now()) / 1000);

    if (seconds <= 0) {

        clearInterval(timer);

        resetAttempts();

        loginButton.disabled = false;
        loginButton.textContent = "Sign in";

        loginError.hidden = true;

        return;

    }

    loginButton.disabled = true;

    loginButton.textContent = "Try again in " + seconds + "s";

    loginError.textContent =
        "Too many failed attempts. Try again in " + seconds + " seconds.";

    loginError.hidden = false;

}


// Start countdown

function startCountdown() {

    clearInterval(timer);

    timer = setInterval(updateCountdown, 1000);

    updateCountdown();

}


// Handle failed login

function handleFailedLogin() {

    failedAttempts++;

    sessionStorage.setItem(
        "haat_login_attempts",
        failedAttempts
    );

    loginError.textContent = "Invalid email or password";
    loginError.hidden = false;

    if (failedAttempts >= MAX_ATTEMPTS) {

        lockUntil = Date.now() + LOCK_SECONDS * 1000;

        sessionStorage.setItem(
            "haat_login_locked_until",
            lockUntil
        );

        startCountdown();

    }

}


// Restore countdown after refresh

if (lockUntil > 0) {

    startCountdown();

}


// Login form submission

form.addEventListener("submit", async function (e) {

    e.preventDefault();

    if (loginButton.disabled) {
        return;
    }

    loginError.hidden = true;
    loginSuccess.hidden = true;

    const enteredEmail = email.value.trim().toLowerCase();
    const enteredPassword = password.value;

    if (enteredEmail === "" || enteredPassword === "") {

        loginError.textContent = "Email and password are required";
        loginError.hidden = false;

        return;

    }

    loginButton.disabled = true;

    try {

        const users = getUsers();

        const user = users.find(function (user) {

            return user.email.toLowerCase() === enteredEmail;

        });

        // Incorrect email

        if (!user) {

            handleFailedLogin();

            return;

        }

        const enteredHash = await hashPassword(enteredPassword);

        // Incorrect password

        if (enteredHash !== user.passwordHash) {

            handleFailedLogin();

            return;

        }

        // Successful login

        resetAttempts();

        setSession(user);

        const redirectPage = getRedirectPage();

        window.location.replace(redirectPage);

    } catch (error) {

        loginError.textContent = "Something went wrong. Please try again.";
        loginError.hidden = false;

        console.log(error);

    } finally {

        if (lockUntil === 0) {

            loginButton.disabled = false;

        }

    }

});


// Show and Hide Password

showPassword.addEventListener("click", function () {

    if (password.type === "password") {

        password.type = "text";
        showPassword.textContent = "Hide";

    } else {

        password.type = "password";
        showPassword.textContent = "Show";

    }

});


const params = new URLSearchParams(window.location.search);

if (params.get("expired") === "1") {

    loginError.textContent = "Your session expired";

    loginError.hidden = false;

}