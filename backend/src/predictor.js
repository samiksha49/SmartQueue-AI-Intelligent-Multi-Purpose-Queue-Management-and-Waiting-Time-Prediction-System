import { query } from './db.js';

// Solves A * w = b for small dense linear system using Gaussian elimination with partial pivoting.
function solveLinearSystem(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) pivot = row;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    if (Math.abs(M[col][col]) < 1e-9) return null;

    for (let row = col + 1; row < n; row++) {
      const factor = M[row][col] / M[col][col];
      for (let k = col; k <= n; k++) M[row][k] -= factor * M[col][k];
    }
  }

  const w = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) sum -= M[i][j] * w[j];
    w[i] = sum / M[i][i];
  }
  return w;
}

// Fits ridge-stabilized OLS linear regression: wait ~ w0 + w1 * peopleAhead + w2 * isPriority
function fitLinearRegression(samples) {
  const dim = 3;
  const XtX = Array.from({ length: dim }, () => new Array(dim).fill(0));
  const XtY = new Array(dim).fill(0);

  for (const s of samples) {
    const x = [1, s.peopleAhead, s.isPriority];
    const y = s.actualWait;
    for (let i = 0; i < dim; i++) {
      XtY[i] += x[i] * y;
      for (let j = 0; j < dim; j++) {
        XtX[i][j] += x[i] * x[j];
      }
    }
  }

  // Light L2 regularization prevents singular matrices when priority variance is zero
  for (let i = 0; i < dim; i++) XtX[i][i] += i === 0 ? 1e-6 : 1e-2;
  return solveLinearSystem(XtX, XtY);
}

/**
 * Predict waiting time in minutes for a sector.
 * Uses OLS Linear Regression trained on completed PostgreSQL records when >= 5 samples exist;
 * otherwise uses an explicitly labelled queue-based baseline estimation formula.
 */
export async function estimateWait(sector, priority = 'NORMAL', overrideAhead = null) {
  const [historyRes, queueRes, countersRes] = await Promise.all([
    query(
      `SELECT
         GREATEST(1, EXTRACT(EPOCH FROM (COALESCE(t.started_at, t.called_at, t.completed_at) - t.created_at)) / 60.0)::float AS actual_wait,
         COALESCE(t.service_minutes, 8)::float AS service_minutes,
         CASE WHEN t.priority = 'PRIORITY' THEN 1 ELSE 0 END AS is_priority,
         (
           SELECT COUNT(*)::float FROM tickets prev
           WHERE prev.sector = t.sector
             AND prev.created_at < t.created_at
             AND COALESCE(prev.completed_at, NOW()) > t.created_at
             AND prev.status != 'CANCELLED'
         ) AS people_ahead
       FROM tickets t
       WHERE t.sector = $1
         AND t.status = 'COMPLETED'
         AND (t.started_at IS NOT NULL OR t.called_at IS NOT NULL OR t.service_minutes IS NOT NULL)
       ORDER BY t.completed_at DESC
       LIMIT 60`,
      [sector]
    ),
    query(
      `SELECT COUNT(*)::int AS count FROM tickets WHERE sector = $1 AND status IN ('WAITING','CALLED','SERVING')`,
      [sector]
    ),
    query(
      `SELECT COUNT(*)::int AS active_counters FROM counters WHERE sector = $1 AND is_active = true`,
      [sector]
    )
  ]);

  const activeCounters = Math.max(1, Number(countersRes.rows[0]?.active_counters || 1));
  const rawQueueCount = Number(queueRes.rows[0]?.count || 0);
  const peopleAhead = overrideAhead !== null
    ? Math.max(0, Number(overrideAhead))
    : Math.max(0, rawQueueCount - (priority === 'PRIORITY' ? 1 : 0));

  const samples = historyRes.rows.map(r => ({
    actualWait: Number(r.actual_wait),
    serviceMinutes: Number(r.service_minutes),
    isPriority: Number(r.is_priority),
    peopleAhead: Number(r.people_ahead || 0)
  }));

  if (samples.length >= 5) {
    const weights = fitLinearRegression(samples);
    if (weights && weights.every(Number.isFinite)) {
      const isPrio = priority === 'PRIORITY' ? 1 : 0;
      const rawPred = weights[0] + weights[1] * peopleAhead + weights[2] * isPrio;
      const counterAdjusted = rawPred / Math.max(1, Math.sqrt(activeCounters));
      const waitMinutes = Math.max(1, Math.min(180, Math.round(counterAdjusted)));
      return {
        wait_minutes: waitMinutes,
        method: 'ml_linear_regression',
        label: `ML Linear Regression (${samples.length} historical records)`,
        sample_size: samples.length,
        active_counters: activeCounters
      };
    }
  }

  const avgService = samples.length > 0
    ? samples.reduce((sum, s) => sum + s.serviceMinutes, 0) / samples.length
    : 8;
  const waitMinutes = peopleAhead === 0
    ? 0
    : Math.max(1, Math.round((avgService * peopleAhead) / activeCounters));

  return {
    wait_minutes: waitMinutes,
    method: 'baseline_estimate',
    label: 'Estimated Wait Formula (Insufficient ML History)',
    sample_size: samples.length,
    active_counters: activeCounters
  };
}
