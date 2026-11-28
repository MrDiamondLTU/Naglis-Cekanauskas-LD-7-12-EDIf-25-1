/* ===== 11 LD – custom.js ===== */
document.addEventListener('DOMContentLoaded', function () {

  const form = document.getElementById('cvForm');
  if (!form) return; // forma yra tik contact.html puslapyje

  const submitBtn = document.getElementById('submitBtn');
  const clearBtn = document.getElementById('clearBtn');
  const resultBox = document.getElementById('formResult');
  const phoneInput = document.getElementById('telefonas');

  // Visi privalomi laukai
  const fields = ['vardas', 'pavarde', 'email', 'telefonas', 'adresas', 'q1', 'q2', 'q3']
    .map(function (id) { return document.getElementById(id); });

  /* ---------- Validacijos taisyklės ---------- */
  const lettersOnly = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž]+([ -][A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž]+)*$/;
  const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneFormat = /^\+370 6\d{2} \d{5}$/;

  // Grąžina klaidos tekstą arba tuščią eilutę, jei laukas teisingas
  function validateField(input) {
    const value = input.value.trim();

    if (value === '') return 'Šis laukas privalomas.';

    switch (input.id) {
      case 'vardas':
      case 'pavarde':
        if (!lettersOnly.test(value)) return 'Galima naudoti tik raides.';
        break;
      case 'email':
        if (!emailFormat.test(value)) return 'Neteisingas el. pašto formatas.';
        break;
      case 'telefonas':
        if (!phoneFormat.test(value)) return 'Numeris turi būti formatu +370 6xx xxxxx.';
        break;
      case 'q1':
      case 'q2':
      case 'q3': {
        const n = Number(value);
        if (!Number.isInteger(n) || n < 1 || n > 10) return 'Įveskite sveiką skaičių nuo 1 iki 10.';
        break;
      }
    }
    return '';
  }

  // Parodo / paslepia klaidą prie konkretaus lauko
  function showError(input, message) {
    const errorEl = document.getElementById(input.id + '-error');
    errorEl.textContent = message;
    input.classList.toggle('is-invalid', message !== '');
    input.classList.toggle('is-valid', message === '');
  }

  // "Siųsti" aktyvus tik kai VISI laukai užpildyti ir be klaidų
  function updateSubmitState() {
    const allValid = fields.every(function (input) {
      return validateField(input) === '';
    });
    submitBtn.disabled = !allValid;
  }

  /* ---------- Telefono formatavimas realiu laiku ---------- */
  function formatPhone(raw) {
    let digits = raw.replace(/\D/g, '');          // paliekam tik skaitmenis
    if (digits.startsWith('370')) digits = digits.slice(3);
    else if (digits.startsWith('8')) digits = digits.slice(1); // 86xxxxxxx -> 6xxxxxxx
    digits = digits.slice(0, 8);                  // ilgio apribojimas: 8 skaitmenys po +370

    if (digits.length === 0) return '';
    let result = '+370 ' + digits.slice(0, 3);
    if (digits.length > 3) result += ' ' + digits.slice(3);
    return result;
  }

  // Neleidžiam įvesti ne skaitmenų
  phoneInput.addEventListener('keydown', function (e) {
    const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
    if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
    if (!/^\d$/.test(e.key)) e.preventDefault();
  });

  phoneInput.addEventListener('input', function () {
    phoneInput.value = formatPhone(phoneInput.value);
  });
  phoneInput.maxLength = 14; // "+370 6xx xxxxx" = 14 simbolių

  /* ---------- Validacija realiu laiku ---------- */
  fields.forEach(function (input) {
    input.addEventListener('input', function () {
      showError(input, validateField(input));
      updateSubmitState();
    });
    input.addEventListener('blur', function () {
      showError(input, validateField(input));
    });
  });

  /* ---------- Formos pateikimas ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault(); // puslapis neperkraunamas

    // Paskutinis patikrinimas
    let hasErrors = false;
    fields.forEach(function (input) {
      const msg = validateField(input);
      showError(input, msg);
      if (msg) hasErrors = true;
    });
    if (hasErrors) return;

    // Surenkam duomenis į objektą
    const formData = {
      vardas: form.vardas.value.trim(),
      pavarde: form.pavarde.value.trim(),
      email: form.email.value.trim(),
      telefonas: form.telefonas.value.trim(),
      adresas: form.adresas.value.trim(),
      q1: Number(form.q1.value),
      q2: Number(form.q2.value),
      q3: Number(form.q3.value)
    };

    console.log(formData);

    // Vidurkis
    const average = (formData.q1 + formData.q2 + formData.q3) / 3;

    // Rodom rezultatą po forma
    resultBox.innerHTML =
      '<h4>Pateikti duomenys</h4>' +
      '<p><strong>Vardas:</strong> ' + escapeHtml(formData.vardas) + '</p>' +
      '<p><strong>Pavardė:</strong> ' + escapeHtml(formData.pavarde) + '</p>' +
      '<p><strong>El. paštas:</strong> ' + escapeHtml(formData.email) + '</p>' +
      '<p><strong>Tel. numeris:</strong> ' + escapeHtml(formData.telefonas) + '</p>' +
      '<p><strong>Adresas:</strong> ' + escapeHtml(formData.adresas) + '</p>' +
      '<p><strong>1 klausimas:</strong> ' + formData.q1 + '</p>' +
      '<p><strong>2 klausimas:</strong> ' + formData.q2 + '</p>' +
      '<p><strong>3 klausimas:</strong> ' + formData.q3 + '</p>' +
      '<p class="form-average">' + escapeHtml(formData.vardas) + ' ' +
        escapeHtml(formData.pavarde) + ': ' + average.toFixed(2) + '</p>';
    resultBox.hidden = false;
  });

  /* ---------- Išvalymas ---------- */
  clearBtn.addEventListener('click', function () {
    form.reset();
    fields.forEach(function (input) {
      input.classList.remove('is-invalid', 'is-valid');
      document.getElementById(input.id + '-error').textContent = '';
    });
    resultBox.innerHTML = '';
    resultBox.hidden = true;
    submitBtn.disabled = true;
  });

  // Apsauga, kad įvesti duomenys nebūtų interpretuojami kaip HTML
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  updateSubmitState();
});
