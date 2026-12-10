// Send the login details to the backend.
document.getElementById("loginForm").addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  const message = document.getElementById("loginError");
  message.innerText = "";

  try {
    const response = await fetch(API + "/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email: email, password: password })
    });

    if (response.ok) {
      window.location.href = "home.html";
    } else {
      const data = await response.json();
      message.innerText = data.message;
    }
  } catch (error) {
    message.innerText = "Something went wrong. Please try again.";
  }
});
