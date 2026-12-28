// Display messages on the authentication pages
function showMessage(message, type) {

    const messageBox = document.getElementById("authMessage");

    messageBox.textContent = message;
    messageBox.className = `auth-message ${type}`;
}


// ---------------- LOGIN ----------------

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const button = document.getElementById("loginButton");

        try {

            button.disabled = true;
            button.textContent = "Signing in...";

            const data = await apiRequest("/api/auth/login", {
                method: "POST",

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            saveToken(data.access_token);

            localStorage.setItem(
                "spendwise_user",
                JSON.stringify({
                    id: data.user_id,
                    name: data.name,
                    email: data.email
                })
            );

            window.location.href = "dashboard.html";

        } catch (error) {

            showMessage(error.message, "error");

        } finally {

            button.disabled = false;
            button.textContent = "Sign In";

        }

    });

}


// ---------------- SIGNUP ----------------

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const button = document.getElementById("signupButton");

        try {

            button.disabled = true;
            button.textContent = "Creating account...";

            await apiRequest("/api/auth/signup", {

                method: "POST",

                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })

            });

            showMessage(
                "Account created successfully! Redirecting to login...",
                "success"
            );

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {

            showMessage(error.message, "error");

        } finally {

            button.disabled = false;
            button.textContent = "Create Account";

        }

    });

}