const user = JSON.parse(
    sessionStorage.getItem("studentBehaviorUser") || "null"
);

if (!user || user.role !== "admin") {
    window.location.href = "login.html?role=admin";
}

const adminName = document.getElementById("adminName");
const studentCount = document.getElementById("studentCount");
const behaviorCount = document.getElementById("behaviorCount");
const attendanceCount = document.getElementById("attendanceCount");
const behaviorForm = document.getElementById("behaviorForm");
const message = document.getElementById("message");
const logoutBtn = document.getElementById("logoutBtn");

const cameraPreview = document.getElementById("cameraPreview");
const cameraCanvas = document.getElementById("cameraCanvas");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");
const startCameraBtn = document.getElementById("startCameraBtn");
const captureBtn = document.getElementById("captureBtn");
const retakeBtn = document.getElementById("retakeBtn");
const photoPreviewWrap = document.getElementById("photoPreviewWrap");
const photoPreview = document.getElementById("photoPreview");
const photoBase64 = document.getElementById("photoBase64");

let cameraStream = null;

adminName.textContent = user ? `| ${user.name}` : "";

async function loadAdminDashboard() {
    try {
        const data = await apiRequest("adminDashboard");

        studentCount.textContent = data.studentCount ?? 0;
        behaviorCount.textContent = data.behaviorCount ?? 0;
        attendanceCount.textContent = data.attendanceCount ?? 0;
    } catch (error) {
        message.textContent = error.message;
    }
}

async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        message.textContent = "เบราว์เซอร์นี้ไม่รองรับการเปิดกล้อง กรุณาใช้ Chrome/Edge ผ่าน localhost หรือ HTTPS";
        return;
    }

    try {
        stopCamera();

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: "environment" },
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        cameraPreview.srcObject = cameraStream;
        cameraPreview.hidden = false;
        cameraPlaceholder.hidden = true;
        captureBtn.disabled = false;
        startCameraBtn.textContent = "📷 เปิดกล้องอีกครั้ง";
        message.textContent = "พร้อมถ่ายรูปหลักฐาน";
    } catch (error) {
        message.textContent = "ไม่สามารถเปิดกล้องได้ กรุณาอนุญาตสิทธิ์การใช้กล้องของเบราว์เซอร์";
    }
}

function capturePhoto() {
    if (!cameraStream) {
        message.textContent = "กรุณาเปิดกล้องก่อน";
        return;
    }

    const width = cameraPreview.videoWidth || 1280;
    const height = cameraPreview.videoHeight || 720;
    const maxWidth = 1280;
    const scale = Math.min(1, maxWidth / width);

    cameraCanvas.width = Math.round(width * scale);
    cameraCanvas.height = Math.round(height * scale);

    const context = cameraCanvas.getContext("2d");
    context.drawImage(
        cameraPreview,
        0,
        0,
        cameraCanvas.width,
        cameraCanvas.height
    );

    const imageData = cameraCanvas.toDataURL("image/jpeg", 0.78);
    photoBase64.value = imageData;
    photoPreview.src = imageData;
    photoPreviewWrap.hidden = false;
    retakeBtn.hidden = false;
    message.textContent = "ถ่ายรูปเรียบร้อยแล้ว กดบันทึกพฤติกรรมได้เลย";

    stopCamera();
    captureBtn.disabled = true;
}

function retakePhoto() {
    photoBase64.value = "";
    photoPreview.removeAttribute("src");
    photoPreviewWrap.hidden = true;
    retakeBtn.hidden = true;
    startCamera();
}

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
        cameraStream = null;
    }

    if (cameraPreview) {
        cameraPreview.srcObject = null;
    }
}

startCameraBtn.addEventListener("click", startCamera);
captureBtn.addEventListener("click", capturePhoto);
retakeBtn.addEventListener("click", retakePhoto);

behaviorForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "กำลังบันทึก...";

    try {
        await apiRequest("addBehavior", {
            StudentID: document.getElementById("studentId").value.trim(),
            Type: document.getElementById("type").value,
            Severity: document.getElementById("severity").value,
            Detail: document.getElementById("detail").value.trim(),
            DeductScore: Number(document.getElementById("deductScore").value || 0),
            PhotoBase64: photoBase64.value,
            Followup: document.getElementById("followup").value.trim(),
            RecordedBy: user.username
        });

        message.textContent = "บันทึกพฤติกรรมและรูปหลักฐานเรียบร้อยแล้ว";
        behaviorForm.reset();
        document.getElementById("deductScore").value = 0;
        photoBase64.value = "";
        photoPreview.removeAttribute("src");
        photoPreviewWrap.hidden = true;
        retakeBtn.hidden = true;
        cameraPreview.hidden = false;
        cameraPlaceholder.hidden = false;
        startCameraBtn.textContent = "📷 เปิดกล้อง";

        await loadAdminDashboard();
    } catch (error) {
        message.textContent = error.message;
    }
});

logoutBtn.addEventListener("click", () => {
    stopCamera();
    sessionStorage.removeItem("studentBehaviorUser");
    window.location.href = "login.html?role=admin";
});

window.addEventListener("beforeunload", stopCamera);

loadAdminDashboard();
