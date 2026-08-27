async function apiRequest(action, payload = {}) {
    if (!API_URL || API_URL.includes("PASTE_YOUR")) {
        throw new Error("ยังไม่ได้ใส่ URL Google Apps Script ใน js/config.js");
    }

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
            action,
            payload
        })
    });

    const result = await response.json();

    if (!result.success) {
        throw new Error(result.message || "เกิดข้อผิดพลาด");
    }

    return result.data;
}
