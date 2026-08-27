const user = JSON.parse(
    sessionStorage.getItem("studentBehaviorUser") || "null"
);

if (!user || user.role !== "student") {
    window.location.href = "login.html?role=student";
}

const studentName = document.getElementById("studentName");
const score = document.getElementById("score");
const recordCount = document.getElementById("recordCount");
const status = document.getElementById("status");
const recordsBody = document.getElementById("recordsBody");
const refreshBtn = document.getElementById("refreshBtn");
const logoutBtn = document.getElementById("logoutBtn");

studentName.textContent = user ? `| ${user.name}` : "";

async function loadStudentDashboard() {
    recordsBody.innerHTML = `
        <tr>
            <td colspan="5" class="empty">กำลังโหลด...</td>
        </tr>
    `;

    try {
        const data = await apiRequest("studentDashboard", {
            studentId: user.username
        });

        score.textContent = data.student?.BehaviorScore ?? 0;
        recordCount.textContent = data.records?.length ?? 0;
        status.textContent = data.student?.Status || "Active";

        if (!data.records || data.records.length === 0) {
            recordsBody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty">ยังไม่มีประวัติพฤติกรรม</td>
                </tr>
            `;
            return;
        }

        recordsBody.innerHTML = data.records.map((record) => `
            <tr>
                <td>${escapeHtml(record.CreatedAt || "-")}</td>
                <td>${escapeHtml(record.Type || "-")}</td>
                <td>${escapeHtml(record.Detail || "-")}</td>
                <td>${escapeHtml(record.DeductScore || 0)}</td>
                <td>
                    ${
                        record.PhotoURL
                            ? `<a href="${escapeAttribute(record.PhotoURL)}" target="_blank">ดูรูป</a>`
                            : "-"
                    }
                </td>
            </tr>
        `).join("");
    } catch (error) {
        recordsBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty">${escapeHtml(error.message)}</td>
            </tr>
        `;
    }
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
    return escapeHtml(value);
}

refreshBtn.addEventListener("click", loadStudentDashboard);

logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("studentBehaviorUser");
    window.location.href = "login.html?role=student";
});

loadStudentDashboard();
