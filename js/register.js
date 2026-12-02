const registerForm = document.querySelector(".register-form");

registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullname = document.querySelector("#fullname").value.trim();
    const username = document.querySelector("#username").value.trim();
    const password = document.querySelector("#password").value;
    const confirmPassword = document.querySelector("#confirm-password").value;
    const role = document.querySelector("#role").value;
    const school_code = document.querySelector("#school-code").value.trim();
    const terms = document.querySelector('input[name="terms"]').checked;

    const submitButton = registerForm.querySelector(".register-submit");

    // بررسی رمزها
    if (password !== confirmPassword) {
        alert("رمز عبور و تکرار آن یکسان نیستند.");
        return;
    }

    // بررسی قوانین
    if (!terms) {
        alert("برای ثبت‌نام باید قوانین سامانه را بپذیرید.");
        return;
    }

    // نقش‌های مجاز ثبت‌نام عمومی
    if (!["student", "teacher"].includes(role)) {
        alert("این نوع حساب امکان ثبت‌نام عمومی ندارد.");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "در حال ثبت‌نام...";

    try {
        const response = await fetch("http://localhost:3000/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullname,
                username,
                password,
                role,
                school_code
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "ثبت‌نام انجام نشد.");
            return;
        }

        alert("حساب کاربری با موفقیت ایجاد شد!");

        window.location.href = "./login.html";

    } catch (error) {
        console.error("Register error:", error);
        alert("اتصال به سرور برقرار نشد. بررسی کن بک‌اند روشن باشد.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "ایجاد حساب کاربری";
    }
});