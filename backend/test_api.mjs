// Integration verification script for SmartQueue AI backend API
// Run with: node test_api.mjs (while backend is running on http://localhost:4000)

const BASE = 'http://localhost:4000/api';

async function req(path, options = {}, token = null) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`${path} failed (${res.status}): ${data.error || 'Unknown error'}`);
  }
  return data;
}

async function main() {
  console.log('1. Checking /api/health...');
  const health = await req('/health');
  console.log('   OK:', health);

  const stamp = Date.now();
  const email = `customer.${stamp}@smartqueue.test`;
  console.log('2. Registering customer...');
  const reg = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Integration Test Customer',
      email,
      phone: '9999999999',
      password: 'Password123',
      confirmPassword: 'Password123'
    })
  });
  console.log('   Registered:', reg.user.email, reg.user.role);

  console.log('3. Generating Hospital token...');
  const created = await req(
    '/tickets',
    {
      method: 'POST',
      body: JSON.stringify({
        customerName: reg.user.full_name,
        phone: reg.user.phone,
        sector: 'HOSPITAL',
        serviceName: 'General Consultation'
      })
    },
    reg.token
  );
  console.log('   Token:', created.token_code, 'Wait:', created.wait_minutes, 'Method:', created.prediction?.method);

  console.log('4. Verifying customer isolated /api/tickets/my...');
  const mine = await req('/tickets/my', {}, reg.token);
  if (!mine.tickets.some(t => t.id === created.id)) {
    throw new Error('Created ticket not found in /api/tickets/my');
  }
  console.log('   Found ticket in customer history:', mine.tickets.length);

  console.log('5. Logging in as demo staff...');
  const staff = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'staff@smartqueue.demo', password: 'Staff@123' })
  });

  console.log('6. Calling, starting, and completing token...');
  const counters = await req('/counters?sector=HOSPITAL');
  const counterId = counters[0]?.id || null;
  await req(`/tickets/${created.id}/call`, { method: 'POST', body: JSON.stringify({ counterId }) }, staff.token);
  await req(`/tickets/${created.id}/start`, { method: 'POST' }, staff.token);
  const done = await req(`/tickets/${created.id}/complete`, { method: 'POST' }, staff.token);
  console.log('   Completed:', done.token_code, 'Status:', done.status, 'Service min:', done.service_minutes);

  console.log('7. Verifying additive missed-token workflow...');
  const missedToken = await req('/tickets', {
    method: 'POST',
    body: JSON.stringify({
      customerName: reg.user.full_name,
      phone: reg.user.phone,
      sector: 'HOSPITAL',
      serviceName: 'Pharmacy'
    })
  }, reg.token);
  await req(`/tickets/${missedToken.id}/call`, { method: 'POST', body: JSON.stringify({ counterId }) }, staff.token);
  const missed = await req(`/tickets/${missedToken.id}/miss`, { method: 'POST' }, staff.token);
  if (missed.status !== 'MISSED' || !missed.missed_at) throw new Error('Missed-token workflow did not persist MISSED status.');
  console.log('   Missed token recorded:', missed.token_code);

  console.log('8. Logging in as demo admin and checking analytics...');
  const admin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@smartqueue.demo', password: 'Admin@123' })
  });
  const analytics = await req('/admin/analytics', {}, admin.token);
  console.log('   Analytics summary:', analytics.summary);
  for (const field of ['serviceBreakdown', 'heatmap', 'counterActivity']) {
    if (!Array.isArray(analytics[field])) throw new Error(`Missing admin analytics field: ${field}`);
  }
  if (Number(analytics.summary.missed) < 1) throw new Error('Missed-token KPI did not update.');

  console.log('9. Checking public /api/display...');
  const display = await req('/display');
  console.log('   Public display active tokens:', display.tokens.length);

  console.log('\nALL API INTEGRATION CHECKS PASSED.');
}

main().catch(err => {
  console.error('\nTEST FAILED:', err.message);
  process.exit(1);
});
