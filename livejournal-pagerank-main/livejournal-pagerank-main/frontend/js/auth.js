// Authentication Check
document.addEventListener("DOMContentLoaded", () => {
  const loggedIn = sessionStorage.getItem("loggedIn");
  
  if (!loggedIn && !window.location.pathname.includes("login.html")) {
    window.location.href = "login.html";
  }
});

// Logout Function
function logout() {
  sessionStorage.removeItem("loggedIn");
  window.location.href = "login.html";
}