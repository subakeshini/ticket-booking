const form = document.getElementById('bookingForm');
const ticketCountInput = document.getElementById('ticketCount');
const increaseBtn = document.getElementById('increase');
const decreaseBtn = document.getElementById('decrease');
const totalPriceEl = document.getElementById('totalPrice');
const bookingList = document.getElementById('bookingList');

const PRICES = {
  Regular: 500,
  VIP: 1000,
  Student: 300
};

let bookingData = JSON.parse(localStorage.getItem('bookings') || '[]');

// 🔁 Restore from sessionStorage
const savedForm = JSON.parse(sessionStorage.getItem('currentBooking') || '{}');
if (savedForm) {
  for (let key in savedForm) {
    const el = form.elements[key];
    if (el) {
      if (el.type === 'radio') {
        const radio = form.querySelector(`[name="${key}"][value="${savedForm[key]}"]`);
        if (radio) radio.checked = true;
      } else {
        el.value = savedForm[key];
      }
    }
  }
  updateTotalPrice();
}

// 🧮 Update Price
function updateTotalPrice() {
  const type = form.type.value;
  const count = parseInt(ticketCountInput.value);
  if (type && PRICES[type]) {
    const total = PRICES[type] * count;
    totalPriceEl.textContent = total;
  }
}

// ➕➖ Ticket controls
increaseBtn.addEventListener('click', () => {
  ticketCountInput.value = parseInt(ticketCountInput.value) + 1;
  updateTotalPrice();
});

decreaseBtn.addEventListener('click', () => {
  if (parseInt(ticketCountInput.value) > 1) {
    ticketCountInput.value = parseInt(ticketCountInput.value) - 1;
    updateTotalPrice();
  }
});

// 🎯 Change ticket type
form.addEventListener('change', (e) => {
  if (e.target.name === 'type') updateTotalPrice();

  // 💾 Save form progress
  const current = {};
  new FormData(form).forEach((v, k) => current[k] = v);
  current.ticketCount = ticketCountInput.value;
  sessionStorage.setItem('currentBooking', JSON.stringify(current));
});

// ✨ Focus / blur
form.addEventListener('focusin', (e) => {
  e.target.style.background = '#e0f7fa';
});
form.addEventListener('focusout', (e) => {
  e.target.style.background = '';
});

// ✅ Submit
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const data = new FormData(form);
  const name = data.get('name').trim();
  const email = data.get('email').trim();
  const phone = data.get('phone').trim();
  const date = data.get('date');
  const type = data.get('type');
  const quantity = parseInt(ticketCountInput.value);
  const total = PRICES[type] * quantity;

  if (!name || !email.includes('@') || phone.length !== 10 || !date || !type) {
    alert('Please fill all fields correctly.');
    return;
  }

  const booking = {
    id: Date.now(),
    name,
    email,
    phone,
    date,
    type,
    quantity,
    total
  };

  bookingData.push(booking);
  localStorage.setItem('bookings', JSON.stringify(bookingData));
  sessionStorage.removeItem('currentBooking');
  form.reset();
  ticketCountInput.value = 1;
  totalPriceEl.textContent = 0;
  renderBookings();
});

// 🧾 Render booking list
function renderBookings() {
  bookingList.innerHTML = '';
  bookingData.forEach(b => {
    const li = document.createElement('li');
    li.dataset.id = b.id;
    li.innerHTML = `
      <strong>${b.name}</strong> (${b.email})<br>
      ${b.quantity} × ${b.type} on ${b.date}<br>
      Total: ₹${b.total}
      <button data-id="${b.id}">Delete</button>
    `;
    bookingList.appendChild(li);
  });
}
renderBookings();

// 🗑 Event delegation for delete
bookingList.addEventListener('click', (e) => {
  if (e.target.tagName === 'BUTTON') {
    const id = e.target.dataset.id;
    bookingData = bookingData.filter(b => b.id != id);
    localStorage.setItem('bookings', JSON.stringify(bookingData));
    renderBookings();
  }
});
