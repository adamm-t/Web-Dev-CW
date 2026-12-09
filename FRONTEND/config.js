// Use the SAME hostname as the page so the login cookie is sent.
// Page at http://127.0.0.1:5500  ->  API at http://127.0.0.1:5001
// Page at http://localhost:5500  ->  API at http://localhost:5001
const API = `http://${window.location.hostname || '127.0.0.1'}:5001`;

// Escape text before putting it in innerHTML (prevents XSS)
function esc(value) {
  const d = document.createElement('div');
  d.textContent = value ?? '';
  return d.innerHTML;
}
