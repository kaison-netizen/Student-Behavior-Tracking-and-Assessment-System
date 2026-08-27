let currentRole = "student";

const studentTab = document.getElementById("studentTab");
const adminTab = document.getElementById("adminTab");
const usernameLabel = document.getElementById("usernameLabel");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

function setRole(role) {
    currentRole = role;

    const isStudent = role === "student";

    studentTab.classList.toggle("active", isStudent);
    adminTab.classList.toggle("active", !isStudent);

    usernameLabel.textContent = isStudent
        ? "รหัสนักศึกษา"
        : "ชื่อผู้ใช้ Admin";
}

studentTab.addEventListener("click", () => setRole("student"));
adminTab.addEventListener("click", () => setRole("admin"));

const queryRole = new URLSearchParams(window.location.search).get("role");

if (queryRole === "admin") {
    setRole("admin");
} else {
    setRole("student");
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "กำลังเข้าสู่ระบบ...";

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    try {
        const data = await apiRequest("login", {
            role: currentRole,
            username,
            password
        });

        sessionStorage.setItem("studentBehaviorUser", JSON.stringify(data));

        window.location.href = currentRole === "admin"
            ? "admin.html"
            : "student.html";
    } catch (error) {
        message.textContent = error.message;
    }
});
