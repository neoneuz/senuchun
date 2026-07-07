document.addEventListener('DOMContentLoaded', () => {
  spawnHearts('heartsField', { count: 14 });

  const form = document.getElementById('gateForm');
  const input = document.getElementById('passwordInput');
  const errorEl = document.getElementById('gateError');
  const submitBtn = document.getElementById('gateSubmit');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();
    setLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: input.value }),
      });
      const data = await response.json();

      if (data.success) {
        window.location.href = data.redirect || '/home';
        return; // keep the button disabled while we navigate away
      }

      showError(data.message || "Bu sana mos kelmadi. Qaytadan urinib ko'ring.");
    } catch (err) {
      showError("Nimadir xato ketdi. Qaytadan urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  });

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? 'Ochilmoqda…' : 'Ochish ✉️';
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('shake');
    // Force reflow so the shake animation can replay on repeated errors.
    void errorEl.offsetWidth;
    errorEl.classList.add('shake');
    input.focus();
    input.select();
  }

  function clearError() {
    errorEl.textContent = '';
    errorEl.classList.remove('shake');
  }
});
