const initialPatients = [
  { name: 'Nadia Amelia', id: 'PSN-2026-001', visitDate: '2026-12-17', clinic: 'Poli Umum', status: 'Selesai', initials: 'NA', color: 'avatar-peach' },
  { name: 'Budi Santoso', id: 'PSN-2026-002', visitDate: '2026-12-17', clinic: 'Poli Umum', status: 'Menunggu', initials: 'BS', color: 'avatar-blue' },
  { name: 'Siti Permata', id: 'PSN-2026-003', visitDate: '2026-12-17', clinic: 'Poli Gigi', status: 'Terjadwal', initials: 'SP', color: 'avatar-lavender' },
  { name: 'Rizky Hidayat', id: 'PSN-2026-004', visitDate: '2026-12-17', clinic: 'Poli Anak', status: 'Terjadwal', initials: 'RH', color: 'avatar-mint' }
];

const patients = [...initialPatients];
const palette = ['avatar-peach', 'avatar-blue', 'avatar-lavender', 'avatar-mint'];
const statusClass = { Selesai: 'status-done', Menunggu: 'status-wait', Terjadwal: 'status-next' };
const dashboardPage = document.querySelector('#dashboard-page');
const patientsPage = document.querySelector('#pasien-page');
const modal = document.querySelector('#patient-modal');
const form = document.querySelector('#patient-form');
const searchInput = document.querySelector('#patient-search');
const statusFilter = document.querySelector('#status-filter');
const toast = document.querySelector('#toast');
let toastTimer;
let lastFocusedElement;

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
}

function initialsFor(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function createPatientRow(patient) {
  const row = document.createElement('tr');
  const nameCell = document.createElement('td');
  const nameWrap = document.createElement('div');
  nameWrap.className = 'patient-name-cell';
  const avatar = document.createElement('span');
  avatar.className = `avatar ${patient.color}`;
  avatar.textContent = patient.initials;
  const name = document.createElement('span');
  name.textContent = patient.name;
  nameWrap.append(avatar, name);
  nameCell.append(nameWrap);

  const idCell = document.createElement('td');
  idCell.className = 'patient-id';
  idCell.textContent = patient.id;
  const dateCell = document.createElement('td');
  dateCell.textContent = formatDate(patient.visitDate);
  const clinicCell = document.createElement('td');
  clinicCell.textContent = patient.clinic;
  const statusCell = document.createElement('td');
  const badge = document.createElement('span');
  badge.className = `status ${statusClass[patient.status] || 'status-next'}`;
  badge.textContent = patient.status;
  statusCell.append(badge);
  row.append(nameCell, idCell, dateCell, clinicCell, statusCell);
  return row;
}

function renderPatients() {
  const query = (searchInput?.value || '').trim().toLocaleLowerCase('id-ID');
  const selectedStatus = statusFilter?.value || 'semua';
  const filtered = patients.filter((patient) => {
    const matchesQuery = patient.name.toLocaleLowerCase('id-ID').includes(query) || patient.id.toLocaleLowerCase('id-ID').includes(query);
    return matchesQuery && (selectedStatus === 'semua' || patient.status === selectedStatus);
  });
  const directoryRows = document.querySelector('#patient-rows');
  const recentRows = document.querySelector('#recent-patient-rows');
  directoryRows.replaceChildren(...filtered.map(createPatientRow));
  recentRows.replaceChildren(...[...patients].slice(-5).reverse().map(createPatientRow));
  document.querySelector('#empty-state').hidden = filtered.length !== 0;
  document.querySelector('#patient-count').textContent = `Menampilkan ${filtered.length} dari ${patients.length} pasien`;
  document.querySelector('#nav-count').textContent = String(patients.length).padStart(2, '0');
  document.querySelector('#total-patients').textContent = (1244 + patients.length).toLocaleString('id-ID');
  document.querySelector('#today-visits').textContent = String(28 + patients.filter((patient) => patient.visitDate === new Date().toISOString().slice(0, 10)).length).padStart(2, '0');
}

function showPage(page) {
  const showPatients = page === 'pasien';
  dashboardPage.hidden = showPatients;
  patientsPage.hidden = !showPatients;
  dashboardPage.classList.toggle('active', !showPatients);
  patientsPage.classList.toggle('active', showPatients);
  document.querySelector('#breadcrumb-title').textContent = showPatients ? 'Data Pasien' : 'Dashboard';
  document.querySelectorAll('.nav-item').forEach((item) => item.classList.toggle('active', item.dataset.page === page));
  document.querySelector('#sidebar').classList.remove('open');
  document.querySelector('#mobile-overlay').classList.remove('open');
}

function openForm() {
  lastFocusedElement = document.activeElement;
  modal.hidden = false;
  document.body.classList.add('modal-open');
  form.elements.name.focus();
  const dateInput = form.elements.visitDate;
  dateInput.value = new Date().toISOString().slice(0, 10);
}

function closeForm() {
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  form.reset();
  lastFocusedElement?.focus();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

document.querySelectorAll('[data-page]').forEach((button) => button.addEventListener('click', () => showPage(button.dataset.page)));
document.querySelectorAll('[data-page-link]').forEach((button) => button.addEventListener('click', () => showPage(button.dataset.pageLink)));
document.querySelectorAll('[data-open-form]').forEach((button) => button.addEventListener('click', openForm));
document.querySelectorAll('[data-close-form]').forEach((button) => button.addEventListener('click', closeForm));
searchInput.addEventListener('input', renderPatients);
statusFilter.addEventListener('change', renderPatients);
document.querySelector('#menu-toggle').addEventListener('click', () => {
  document.querySelector('#sidebar').classList.toggle('open');
  document.querySelector('#mobile-overlay').classList.toggle('open');
});
document.querySelector('#mobile-overlay').addEventListener('click', () => {
  document.querySelector('#sidebar').classList.remove('open');
  document.querySelector('#mobile-overlay').classList.remove('open');
});
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeForm();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.hidden) closeForm();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const name = String(values.get('name')).trim();
  const patient = {
    name,
    id: `PSN-${new Date().getFullYear()}-${String(patients.length + 1).padStart(3, '0')}`,
    visitDate: String(values.get('visitDate')),
    clinic: String(values.get('clinic')),
    status: String(values.get('status')),
    initials: initialsFor(name),
    color: palette[patients.length % palette.length]
  };
  patients.push(patient);
  renderPatients();
  closeForm();
  showToast(`${patient.name} berhasil ditambahkan.`);
});

document.querySelector('#today-label').textContent = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
renderPatients();
