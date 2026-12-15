import { getUsers } from "./storage.js";
import { hashPassword, setSession, redirectIfLoggedIn, getRedirectPage } from "./auth.js";

redirectIfLoggedIn();
window.addEventListener("pageshow", redirectIfLoggedIn);

const form = document.getElementById("login-form");
const email = document.getElementById("email");
const password = document.getElementById("password");
const loginError = document.getElementById("login-error");
const loginButton = form.querySelector(".login-btn");
const showPassword = document.getElementById("show-password");
const redirect = getRedirectPage();

// Keep the requested store page if the visitor needs to register before signing in.
if (redirect !== "index.html") {
    document.querySelector(".register a").href = "register.html?redirect=" + encodeURIComponent(redirect);
}
function showError(message) {
    loginError.textContent = message;
    loginError.hidden = !message;
}
if (new URLSearchParams(location.search).get("expired") === "1") showError("Your session expired");

// Keep failed attempts and the lock deadline across reloads of this tab.
const MAX_ATTEMPTS = 3;
const LOCK_SECONDS = 30;
let failedAttempts = Number(sessionStorage.getItem("haat_login_attempts")) || 0;
let lockUntil = Number(sessionStorage.getItem("haat_login_locked_until")) || 0;
let timer;

function resetAttempts() {
    failedAttempts = 0;
    lockUntil = 0;
    sessionStorage.removeItem("haat_login_attempts");
    sessionStorage.removeItem("haat_login_locked_until");
}

// Calculate time left from the deadline because background tabs can delay timer ticks.
function updateCountdown() {
    const seconds = Math.ceil((lockUntil - Date.now()) / 1000);
    if (seconds <= 0) {
        clearInterval(timer);
        resetAttempts();
        loginButton.disabled = false;
        loginButton.textContent = "Sign in";
        showError("");
        return;
    }
    loginButton.disabled = true;
    loginButton.textContent = "Try again in " + seconds + "s";
    showError("Too many failed attempts. Try again in " + seconds + " seconds.");
}

function startCountdown() {
    clearInterval(timer);
    timer = setInterval(updateCountdown, 1000);
    updateCountdown();
}

// Count failed credential checks and start a temporary lock at the attempt limit.
function handleFailedLogin() {
    failedAttempts++;
    sessionStorage.setItem("haat_login_attempts", failedAttempts);
    showError("Invalid email or password");
    if (failedAttempts >= MAX_ATTEMPTS) {
        lockUntil = Date.now() + LOCK_SECONDS * 1000;
        sessionStorage.setItem("haat_login_locked_until", lockUntil);
        startCountdown();
    }
}
if (lockUntil > 0) startCountdown();

// Compare the submitted password hash with the saved account before starting a session.
form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (loginButton.disabled) return;
    showError("");
    const enteredEmail = email.value.trim().toLowerCase();
    const enteredPassword = password.value;
    if (!enteredEmail || !enteredPassword) {
        showError("Invalid email or password");
        return;
    }
    loginButton.disabled = true;
    try {
        const user = getUsers().find(user => user.email.toLowerCase() === enteredEmail);
        if (!user || await hashPassword(enteredPassword) !== user.passwordHash) {
            handleFailedLogin();
            return;
        }
        resetAttempts();
        setSession(user);
        location.replace(getRedirectPage());
    } catch (error) {
        showError("Could not sign in. Please try again.");
    } finally {
        // During a lock, only the countdown should enable the button again.
        if (lockUntil === 0) loginButton.disabled = false;
    }
});

showPassword.addEventListener("click", function () {
    const visible = password.type === "password";
    password.type = visible ? "text" : "password";
    showPassword.textContent = visible ? "Hide" : "Show";
});
