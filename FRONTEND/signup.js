// Send the new student's details to the backend.
document.getElementById("signupForm").addEventListener("submit", async function (event) {
  event.preventDefault();

  const name = document.getElementById("signupName").value;
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;
  const message = document.getElementById("signupError");
  message.innerText = "";

  try {
    const response = await fetch(API + "/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username: name, email: email, password: password })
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
