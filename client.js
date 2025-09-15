// Create shipment: returns ONLY the tracking number (no details)
document.getElementById('createForm').addEventListener('submit', async function(e){
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  const res = await fetch('/api/shipments', { method: 'POST', body: data });
  const json = await res.json();
  const el = document.getElementById('createResult');
  if (res.ok) {
    el.innerHTML = `<p><strong>Shipment created.</strong> Your tracking number is: <code>${json.tracking}</code></p><p>Share this tracking number with the receiver to view full details.</p>`;
    form.reset();
  } else {
    el.textContent = json.error || 'Error creating shipment';
  }
});

// Lookup: requires correct tracking number to reveal full details
document.getElementById('lookupForm').addEventListener('submit', async function(e){
  e.preventDefault();
  const tracking = new FormData(e.target).get('tracking').trim();
  const res = await fetch('/api/track/' + encodeURIComponent(tracking));
  const el = document.getElementById('result');
  if (res.ok) {
    const json = await res.json();
    el.innerHTML = `
      <div class="shipment">
        <p><strong>Tracking:</strong> ${json.tracking}</p>
        <p><strong>Status:</strong> ${json.status}</p>
        <h4>Shipper</h4>
        <p>${json.shipper_name}<br>${json.shipper_address}<br>${json.shipper_phone}</p>
        ${json.shipper_photo ? '<img src="'+json.shipper_photo+'">' : ''}
        <h4>Receiver</h4>
        <p>${json.receiver_name}<br>${json.receiver_address}<br>${json.receiver_phone}</p>
        ${json.receiver_photo ? '<img src="'+json.receiver_photo+'">' : ''}
      </div>
    `;
  } else {
    const json = await res.json();
    el.textContent = json.error || 'Invalid tracking number';
  }
});
