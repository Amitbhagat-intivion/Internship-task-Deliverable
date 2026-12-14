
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


// Select HTML elements

const form = document.getElementById("login-form");

const email = document.getElementById("email");
const password = document.getElementById("password");

const loginError = document.getElementById("login-error");
const loginSuccess = document.getElementById("login-success");

const showPassword = document.getElementById("show-password");

const loginButton = form.querySelector(".login-btn");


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


    // Empty field validation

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


        // Check user

        if (!user) {

            loginError.textContent = "Invalid email or password";
            loginError.hidden = false;

            return;

        }


        // Hash entered password

        const enteredHash = await hashPassword(enteredPassword);


        // Compare passwords

        if (enteredHash !== user.passwordHash) {

            loginError.textContent = "Invalid email or password";
            loginError.hidden = false;

            return;

        }


        // Create session

        setSession(user);


        // Redirect to originally requested page

        const redirectPage = getRedirectPage();

        window.location.replace(redirectPage);


    } catch (error) {

        loginError.textContent = "Something went wrong. Please try again.";
        loginError.hidden = false;

        console.log(error);

    } finally {

        loginButton.disabled = false;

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
