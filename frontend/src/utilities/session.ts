export function getOwnerToken() {
    let ownerToken = localStorage.getItem("ownerToken");

    if (ownerToken === null) {
        ownerToken = sessionStorage.getItem("ownerToken") ?? crypto.randomUUID();
        localStorage.setItem("ownerToken", ownerToken);
    }

    return ownerToken;
}
