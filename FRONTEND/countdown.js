// Ask the server for the countdown and show its reply on the page.
async function showCountdown() {
  try {
    const response = await fetch(API + "/countdown");
    const data = await response.json();
    document.getElementById("countdown").textContent = data.countdown;
  } catch (error) {
    // Show a message if the server cannot be reached.
    document.getElementById("countdown").textContent = "Countdown unavailable";
  }
}

// Show the countdown immediately, then update it every second.
showCountdown();
setInterval(showCountdown, 1000);
