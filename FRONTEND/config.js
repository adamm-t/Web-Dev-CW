// Use the local backend with Live Server, or the same website when hosted.
let API = "";
if (window.location.port === "5500") {
  API = "http://127.0.0.1:5001";
}
