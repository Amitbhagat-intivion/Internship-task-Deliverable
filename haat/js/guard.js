import { protectPage, clearSession } from "./auth.js";

const user = protectPage();

if (user) {
    document.body.hidden = false;

    const logoutButton = document.getElementById("logout");

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            clearSession();
            document.body.hidden = true;
            window.location.replace("login.html");
        });
    }
}

// Recheck a page restored from browser history.
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        document.body.hidden = !protectPage();
    }
});
