// Basic API helper
async function api(path, opts) {
  const res = await fetch(path, opts);
  return res;
}

// Login
document.getElementById('loginForm').addEventListener('submit', async function(e){
  e.preventDefault();
  const data = new FormData(e.target);
  const res = await api('/api/admin/login', { method: 'POST', body: new URLSearchParams(data) });
  const json = await res.json();
  if (res.ok) {
    document.getElementById('loginBox').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
    loadShipments();
  } else {
    document.getElementById('loginMsg').textContent = json.error || 'Login failed';
  }
});

document.getElementById('logoutBtn').addEventListener('click', async function(){
  await api('/api/admin/logout', { method: 'POST' });
  location.reload();
});

// Admin create shipment form
document.getElementById('adminCreate').addEventListener('submit', async function(e){
  e.preventDefault();
  const data = new FormData(e.target);
  const res = await fetch('/api/shipments', { method: 'POST', body: data });
  const json = await res.json();
  if (res.ok) {
    alert('Shipment created. Tracking #: ' + json.tracking);
    e.target.reset();
    loadShipments();
  } else {
    alert(json.error || 'Create failed');
  }
});

async function loadShipments() {
  const res = await api('/api/admin/shipments');
  if (!res.ok) {
    document.getElementById('shipmentsList').textContent = 'Unable to load (not logged in?)';
    return;
  }
  const rows = await res.json();
  const el = document.getElementById('shipmentsList');
  el.innerHTML = '';
  rows.forEach(s => {
    const div = document.createElement('div');
    div.className = 'shipment';
    div.innerHTML = `
      <p><strong>${s.tracking}</strong> — ${s.status} 
        <button data-id="${s.id}" class="editBtn">Edit</button> 
        <button data-id="${s.id}" class="delBtn">Delete</button>
      </p>
      <div><strong>Shipper:</strong> ${s.shipper_name} / ${s.shipper_phone}</div>
      <div><strong>Receiver:</strong> ${s.receiver_name} / ${s.receiver_phone}</div>
      ${s.shipper_photo ? '<img src="'+s.shipper_photo+'">' : ''}
      ${s.receiver_photo ? '<img src="'+s.receiver_photo+'">' : ''}
    `;
    el.appendChild(div);
  });
  document.querySelectorAll('.editBtn').forEach(b => b.addEventListener('click', editShipment));
  document.querySelectorAll('.delBtn').forEach(b => b.addEventListener('click', deleteShipment));
}

async function editShipment(e) {
  const id = e.target.dataset.id;
  const newStatus = prompt('Enter new status (e.g., In Transit, Delivered):');
  if (!newStatus) return;
  const res = await api('/api/admin/shipments/' + id, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ status: newStatus }) });
  if (res.ok) loadShipments();
  else alert('Update failed');
}

async function deleteShipment(e) {
  if (!confirm('Delete this shipment?')) return;
  const id = e.target.dataset.id;
  const res = await api('/api/admin/shipments/' + id, { method: 'DELETE' });
  if (res.ok) loadShipments();
  else alert('Delete failed');
}
