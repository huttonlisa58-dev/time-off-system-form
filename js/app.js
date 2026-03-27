// ============================================================
//  app.js  —  Employee Time-Off Request Form Logic
// ============================================================

// ── Pre-fill today's date ────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('today_date').value = today;

  // Partial day toggle
  document.querySelectorAll('input[name="partial_day"]').forEach(radio => {
    radio.addEventListener('change', togglePartialHours);
  });
});

function togglePartialHours() {
  const isYes = document.getElementById('partial_yes').checked;
  const group = document.getElementById('partial_hours_group');
  const input = document.getElementById('partial_hours');
  group.style.display = isYes ? 'block' : 'none';
  if (!isYes) { input.value = ''; clearError('partial_hours'); }
}

// ── Validation ───────────────────────────────────────────
function showError(fieldId, msg) {
  const el = document.getElementById('err_' + fieldId);
  const inp = document.getElementById(fieldId);
  if (el) el.textContent = msg;
  if (inp) inp.classList.add('is-invalid');
}
function clearError(fieldId) {
  const el = document.getElementById('err_' + fieldId);
  const inp = document.getElementById(fieldId);
  if (el) el.textContent = '';
  if (inp) inp.classList.remove('is-invalid');
}
function clearAllErrors() {
  ['full_name','department','position','supervisor','today_date',
   'start_date','end_date','leave_type','total_hours','partial_hours',
   'employee_signature'].forEach(clearError);
}

function validateForm(data) {
  let valid = true;
  clearAllErrors();

  const req = [
    ['full_name',            'Full name is required.'],
    ['department',           'Department is required.'],
    ['position',             'Position / title is required.'],
    ['supervisor',           'Supervisor name is required.'],
    ['today_date',           "Today's date is required."],
    ['start_date',           'Start date is required.'],
    ['end_date',             'End date is required.'],
    ['leave_type',           'Please select a leave type.'],
    ['employee_signature',   'Electronic signature is required.'],
  ];

  req.forEach(([id, msg]) => {
    if (!data[id] || String(data[id]).trim() === '') {
      showError(id, msg); valid = false;
    }
  });

  // total_hours
  if (!data.total_hours || data.total_hours <= 0) {
    showError('total_hours', 'Enter a valid number of hours.'); valid = false;
  }

  // date order
  if (data.start_date && data.end_date && data.end_date < data.start_date) {
    showError('end_date', 'End date must be on or after start date.'); valid = false;
  }

  // partial hours
  if (data.partial_day && (!data.partial_hours || data.partial_hours <= 0)) {
    showError('partial_hours', 'Please specify the partial hours.'); valid = false;
  }

  return valid;
}

// ── Collect form data ────────────────────────────────────
function collectFormData() {
  const g = id => document.getElementById(id)?.value?.trim() || '';
  const isPartial = document.getElementById('partial_yes').checked;

  return {
    full_name:           g('full_name'),
    department:          g('department'),
    position:            g('position'),
    supervisor:          g('supervisor'),
    today_date:          g('today_date'),
    start_date:          g('start_date'),
    end_date:            g('end_date'),
    leave_type:          g('leave_type'),
    total_hours:         parseInt(g('total_hours')) || 0,
    partial_day:         isPartial,
    partial_hours:       isPartial ? (parseFloat(g('partial_hours')) || null) : null,
    reason:              g('reason'),
    employee_signature:  g('employee_signature'),
    status:              'Pending',
  };
}

// ── Submit ───────────────────────────────────────────────
document.getElementById('timeOffForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = collectFormData();
  if (!validateForm(data)) return;

  const btn     = document.getElementById('submitBtn');
  const txt     = document.getElementById('btnText');
  const spinner = document.getElementById('btnSpinner');
  const errBox  = document.getElementById('errorMsg');

  btn.disabled = true;
  txt.textContent = 'Submitting…';
  spinner.classList.remove('hidden');
  errBox.classList.add('hidden');

  try {
    const db = await getSupabase();
    const { error } = await db.from('time_off_requests').insert([data]);

    if (error) throw error;

    // Success
    document.getElementById('timeOffForm').classList.add('hidden');
    document.getElementById('successMsg').classList.remove('hidden');

  } catch (err) {
    console.error('Submission error:', err);
    errBox.textContent = 'Something went wrong: ' + (err.message || 'Please try again.');
    errBox.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    txt.textContent = 'Submit Request';
    spinner.classList.add('hidden');
  }
});

// ── Reset ────────────────────────────────────────────────
function resetForm() {
  document.getElementById('timeOffForm').reset();
  document.getElementById('timeOffForm').classList.remove('hidden');
  document.getElementById('successMsg').classList.add('hidden');
  document.getElementById('partial_hours_group').style.display = 'none';
  clearAllErrors();
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('today_date').value = today;
}
