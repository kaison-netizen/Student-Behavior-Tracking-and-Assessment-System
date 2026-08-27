const SPREADSHEET_ID = "1MWG16jzqUWEfYgwdwQxgHr8bHiDbnQR1drH6SH_RU";

const SHEETS = {
    Students: [
        "StudentID",
        "Password",
        "FullName",
        "Class",
        "Department",
        "BehaviorScore",
        "Status",
        "CreatedAt"
    ],
    Admins: [
        "Username",
        "Password",
        "Name",
        "Role",
        "Status",
        "CreatedAt"
    ],
    BehaviorRecords: [
        "RecordID",
        "StudentID",
        "Type",
        "Severity",
        "Detail",
        "DeductScore",
        "PhotoURL",
        "Followup",
        "RecordedBy",
        "CreatedAt"
    ],
    Evaluations: [
        "EvaluationID",
        "StudentID",
        "Period",
        "Responsibility",
        "Discipline",
        "Uniform",
        "Attendance",
        "Participation",
        "Morality",
        "Volunteer",
        "TotalScore",
        "Average",
        "Comment",
        "Evaluator",
        "CreatedAt"
    ],
    Attendance: [
        "AttendanceID",
        "StudentID",
        "Date",
        "Status",
        "Note",
        "RecordedBy",
        "CreatedAt"
    ],
    Counseling: [
        "CounselingID",
        "StudentID",
        "Topic",
        "Detail",
        "Result",
        "AppointmentDate",
        "Teacher",
        "CreatedAt"
    ],
    Settings: [
        "Key",
        "Value"
    ],
    Logs: [
        "LogID",
        "Username",
        "Action",
        "Detail",
        "CreatedAt"
    ]
};

function doGet() {
    return jsonResponse({
        success: true,
        message: "Student Behavior API is running"
    });
}

function doPost(e) {
    try {
        const body = JSON.parse(e.postData.contents || "{}");
        const action = body.action;
        const payload = body.payload || {};

        const data = routeAction(action, payload);

        return jsonResponse({
            success: true,
            data
        });
    } catch (error) {
        return jsonResponse({
            success: false,
            message: error.message
        });
    }
}

function routeAction(action, payload) {
    switch (action) {
        case "login":
            return login(payload);

        case "studentDashboard":
            return getStudentDashboard(payload.studentId);

        case "adminDashboard":
            return getAdminDashboard();

        case "addBehavior":
            return addBehavior(payload);

        default:
            throw new Error("ไม่พบ action: " + action);
    }
}

function setup() {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

    Object.keys(SHEETS).forEach((sheetName) => {
        let sheet = ss.getSheetByName(sheetName);

        if (!sheet) {
            sheet = ss.insertSheet(sheetName);
        }

        if (sheet.getLastRow() === 0) {
            sheet.appendRow(SHEETS[sheetName]);
        }
    });

    seedAdmin();

    return "สร้างโครงสร้าง Google Sheets เรียบร้อย";
}

function seedAdmin() {
    const sheet = getSheet("Admins");
    const values = sheet.getDataRange().getValues();

    if (values.length > 1) {
        return;
    }

    sheet.appendRow([
        "admin",
        "123456789",
        "ผู้ดูแลระบบ",
        "Admin",
        "Active",
        new Date()
    ]);
}

function login(payload) {
    const role = payload.role;
    const username = String(payload.username || "").trim();
    const password = String(payload.password || "");

    if (!username || !password) {
        throw new Error("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน");
    }

    const sheetName = role === "admin" ? "Admins" : "Students";
    const rows = getRows(sheetName);

    const found = rows.find((row) => {
        const id = role === "admin"
            ? row.Username
            : row.StudentID;

        return String(id) === username
            && String(row.Password) === password
            && String(row.Status || "Active") !== "Disabled";
    });

    if (!found) {
        throw new Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    }

    const name = role === "admin"
        ? found.Name
        : found.FullName;

    logAction(
        username,
        "LOGIN",
        "เข้าสู่ระบบ " + role
    );

    return {
        role,
        username,
        name
    };
}

function getStudentDashboard(studentId) {
    const students = getRows("Students");

    const student = students.find(
        (row) => String(row.StudentID) === String(studentId)
    );

    if (!student) {
        throw new Error("ไม่พบข้อมูลนักศึกษา");
    }

    const records = getRows("BehaviorRecords")
        .filter(
            (row) => String(row.StudentID) === String(studentId)
        );

    return {
        student,
        records
    };
}

function getAdminDashboard() {
    return {
        studentCount: getRows("Students").length,
        behaviorCount: getRows("BehaviorRecords").length,
        attendanceCount: getRows("Attendance").length
    };
}

function addBehavior(payload) {
    const studentId = String(payload.StudentID || "").trim();

    if (!studentId) {
        throw new Error("กรุณาระบุรหัสนักศึกษา");
    }

    const studentsSheet = getSheet("Students");
    const studentRows = getRows("Students");

    const studentIndex = studentRows.findIndex(
        (row) => String(row.StudentID) === studentId
    );

    if (studentIndex === -1) {
        throw new Error("ไม่พบรหัสนักศึกษานี้");
    }

    const recordId = "BR-" + Date.now();
    const now = new Date();
    const deductScore = Number(payload.DeductScore || 0);

    let photoUrl = "";

    if (payload.PhotoBase64) {
        photoUrl = saveEvidencePhoto(
            payload.PhotoBase64,
            studentId,
            recordId
        );
    }

    getSheet("BehaviorRecords").appendRow([
        recordId,
        studentId,
        payload.Type || "",
        payload.Severity || "",
        payload.Detail || "",
        deductScore,
        photoUrl,
        payload.Followup || "",
        payload.RecordedBy || "",
        now
    ]);

    const rowNumber = studentIndex + 2;
    const scoreColumn = SHEETS.Students.indexOf("BehaviorScore") + 1;
    const currentScore = Number(
        studentsSheet.getRange(rowNumber, scoreColumn).getValue() || 100
    );

    const newScore = Math.max(0, currentScore - deductScore);

    studentsSheet
        .getRange(rowNumber, scoreColumn)
        .setValue(newScore);

    logAction(
        payload.RecordedBy || "",
        "ADD_BEHAVIOR",
        "บันทึกพฤติกรรม " + studentId
    );

    return {
        recordId,
        newScore,
        photoUrl
    };
}

function saveEvidencePhoto(dataUrl, studentId, recordId) {
    const match = String(dataUrl).match(/^data:image\/(jpeg|jpg|png);base64,(.+)$/);

    if (!match) {
        throw new Error("รูปจากกล้องไม่ถูกต้อง");
    }

    const mimeType = match[1] === "png"
        ? MimeType.PNG
        : MimeType.JPEG;

    const bytes = Utilities.base64Decode(match[2]);
    const blob = Utilities.newBlob(
        bytes,
        mimeType,
        `หลักฐาน_${studentId}_${recordId}.jpg`
    );

    const folderName = "StudentBehaviorEvidence";
    const folders = DriveApp.getFoldersByName(folderName);
    const folder = folders.hasNext()
        ? folders.next()
        : DriveApp.createFolder(folderName);

    const file = folder.createFile(blob);

    // รูปถูกจัดเก็บใน Drive อัตโนมัติ ผู้ใช้ไม่ต้องกรอกลิงก์เอง
    try {
        file.setSharing(
            DriveApp.Access.ANYONE_WITH_LINK,
            DriveApp.Permission.VIEW
        );
    } catch (error) {
        // บางบัญชีองค์กรไม่อนุญาตให้แชร์ไฟล์แบบลิงก์
    }

    return file.getUrl();
}

function logAction(username, action, detail) {
    getSheet("Logs").appendRow([
        "LOG-" + Date.now(),
        username,
        action,
        detail,
        new Date()
    ]);
}

function getSheet(name) {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(name);

    if (!sheet) {
        throw new Error(
            "ไม่พบชีต " + name + " กรุณารัน setup() ก่อน"
        );
    }

    return sheet;
}

function getRows(sheetName) {
    const sheet = getSheet(sheetName);
    const values = sheet.getDataRange().getValues();

    if (values.length <= 1) {
        return [];
    }

    const headers = values[0];

    return values.slice(1).map((row) => {
        const object = {};

        headers.forEach((header, index) => {
            object[header] = row[index];
        });

        return object;
    });
}

function jsonResponse(data) {
    return ContentService
        .createTextOutput(JSON.stringify(data))
        .setMimeType(ContentService.MimeType.JSON);
}
