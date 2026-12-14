export function getUsers() {

    const users = JSON.parse(localStorage.getItem("haat_users"));

    if (users === null) {
        return [];
    }

    if (!Array.isArray(users)) {
        throw new Error("Saved users must be an array");
    }

    return users;

}

export function saveUsers(users) {

    localStorage.setItem("haat_users", JSON.stringify(users));

}
