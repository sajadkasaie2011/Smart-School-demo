const loginForm = document.querySelector("#loginForm");

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.querySelector("#username").value.trim();
    const password = document.querySelector("#password").value;
    const role = document.querySelector("#role").value;

    const submitButton = loginForm.querySelector(".login-submit");

    submitButton.disabled = true;
    submitButton.textContent = "در حال ورود...";

    try {
        const response = await fetch("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                username,
                password,
                role
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "ورود انجام نشد.");
            return;
        }

        alert("ورود موفقیت‌آمیز بود!");

        const userRole = data.user?.role || role;

        const dashboards = {
            student: "./student.html",
            teacher: "./teacher.html",
            assistant: "./assistant.html",
            admin: "./admin.html"
        };

        const dashboard = dashboards[userRole];

        if (dashboard) {
            window.location.href = dashboard;
        } else {
            alert("نقش کاربری معتبر نیست یا داشبورد آن تعریف نشده است.");
            console.error("Role received:", userRole);
        }

    } catch (error) {
        console.error("Login error:", error);
        alert("اتصال به سرور برقرار نشد. بررسی کن بک‌اند روشن باشد.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "ورود به سامانه";
    }
});