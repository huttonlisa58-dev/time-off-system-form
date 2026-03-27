// ============================================================
//  admin.js  —  Admin Dashboard Logic
// ============================================================

let allRequests = [];
let activeFilter = 'All';

// ── Boot ─────────────────────────────────────────────────
document.addEventListener('supabaseReady', fetchRequests);
// Fallback: if SDK already loaded before this script ran
if (window._supabase) fetchRequests();

// ── Fetch all requests ───────────────────────────────────
async function fetchRequests() {
  try {
    const db = await getSupabase();
    const { data, error } = await db
      .from('time_off_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    allRequests = data || [];
    renderStats();
    renderTable(allRequests);
  } catch (err) {
    document.getElementById('loadingState').textContent = 'Failed to load requests: ' + err.message;
  }
}

// ── Stats ────────────────────────────────────────────────
function renderStats() {
  const total    = allRequests.length;
  const pending  = allRequests.filter(r => r.status === 'Pending').length;
  const approved = allRequests.filter(r => r.status === 'Approved').length;
  const denied   = allRequests.filter(r => r.status === 'Denied').length;

  document.getElementById('stat_total').textContent    = total;
  document.getElementById('stat_pending').textContent  = pending;
  document.getElementById('stat_approved').textContent = approved;
  document.getElementById('stat_denied').textContent   = denied;
}

// ── Render Table ─────────────────────────────────────────
function renderTable(requests) {
  const loading = document.getElementById('loadingState');
  const wrapper = document.getElementById('tableWrapper');
  const empty   = document.getElementById('emptyState');
  const tbody   = document.getElementById('requestsTableBody');

  loading.classList.add('hidden');

  if (!requests.length) {
    wrapper.classList.add('hidden');
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  wrapper.classList.remove('hidden');

  tbody.innerHTML = requests.map(r => `
    <tr>
      <td class="font-medium text-stone-800 whitespace-nowrap">${esc(r.full_name)}</td>
      <td class="whitespace-nowrap">${esc(r.department)}</td>
      <td class="whitespace-nowrap">${esc(r.leave_type)}</td>
      <td class="whitespace-nowrap">${fmtDate(r.start_date)}</td>
      <td class="whitespace-nowrap">${fmtDate(r.end_date)}</td>
      <td class="whitespace-nowrap">${r.total_hours}h</td>
      <td class="whitespace-nowrap text-stone-400">${fmtDate(r.created_at)}</td>
      <td><span class="badge badge-${r.status.toLowerCase()}">${esc(r.status)}</span></td>
      <td>
        <div class="flex gap-2 flex-wrap">
          <button class="btn-view" onclick="openModal('${r.id}')">View</button>
          ${r.status !== 'Approved' ? `<button class="btn-approve" onclick="updateStatus('${r.id}','Approved')">Approve</button>` : ''}
          ${r.status !== 'Denied'   ? `<button class="btn-deny"    onclick="updateStatus('${r.id}','Denied')">Deny</button>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

// ── Update Status ─────────────────────────────────────────
async function updateStatus(id, status) {
  try {
    const db = await getSupabase();
    const { error } = await db
      .from('time_off_requests')
      .update({ status })
      .eq('id', id);

    if (error) throw error;

    // Update local data
    allRequests = allRequests.map(r => r.id === id ? { ...r, status } : r);
    renderStats();
    applyFilter();
    closeModal();
  } catch (err) {
    alert('Update failed: ' + err.message);
  }
}

// ── Filter ────────────────────────────────────────────────
function filterRequests(status) {
  activeFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('filter_' + status)?.classList.add('active');
  applyFilter();
}

function applyFilter() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  let filtered = activeFilter === 'All'
    ? allRequests
    : allRequests.filter(r => r.status === activeFilter);

  if (search) {
    filtered = filtered.filter(r => r.full_name?.toLowerCase().includes(search));
  }
  renderTable(filtered);
}

function searchRequests() { applyFilter(); }

// ── Detail Modal ──────────────────────────────────────────
function openModal(id) {
  const r = allRequests.find(x => x.id === id);
  if (!r) return;

  document.getElementById('modal_name').textContent     = r.full_name;
  document.getElementById('modal_position').textContent = `${r.position} — ${r.department}`;

  const fields = [
    ['Supervisor',       r.supervisor],
    ['Leave Type',       r.leave_type],
    ['Start Date',       fmtDate(r.start_date)],
    ['End Date',         fmtDate(r.end_date)],
    ['Total Hours',      r.total_hours + ' hrs'],
    ['Partial Day',      r.partial_day ? `Yes (${r.partial_hours || '?'} hrs)` : 'No'],
    ['Submitted',        fmtDate(r.created_at)],
    ['Status',           `<span class="badge badge-${r.status.toLowerCase()}">${r.status}</span>`],
    ['Signature',        `<em>${esc(r.employee_signature)}</em>`],
    ['Reason',           r.reason || '<span class="text-stone-400">Not provided</span>'],
  ];

  document.getElementById('modal_body').innerHTML = fields.map(([label, val]) => `
    <div class="detail-row">
      <span class="detail-label">${label}</span>
      <span class="detail-value">${val}</span>
    </div>
  `).join('');

  document.getElementById('modal_actions').innerHTML = `
    ${r.status !== 'Approved' ? `<button class="btn-approve" onclick="updateStatus('${r.id}','Approved')">✓ Approve</button>` : ''}
    ${r.status !== 'Denied'   ? `<button class="btn-deny"    onclick="updateStatus('${r.id}','Denied')">✕ Deny</button>` : ''}
    <button class="btn-view ml-auto" onclick="closeModal()">Close</button>
  `;

  document.getElementById('detailModal').classList.remove('hidden');
  document.getElementById('detailModal').classList.add('flex');
}

function closeModal() {
  document.getElementById('detailModal').classList.add('hidden');
  document.getElementById('detailModal').classList.remove('flex');
}

// Close modal on backdrop click
document.getElementById('detailModal')?.addEventListener('click', (e) => {
  if (e.target === document.getElementById('detailModal')) closeModal();
});

// ── Helpers ───────────────────────────────────────────────
function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function fmtDate(d) {
  if (!d) return '—';
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
