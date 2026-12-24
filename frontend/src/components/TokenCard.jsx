import React, { useMemo } from 'react';
import { BrainCircuit, Clock3, Hash, MapPin, XCircle } from 'lucide-react';

// Generates a clean deterministic 7x7 matrix SVG visual for digital token verification
function TokenQrSvg({ code }) {
  const cells = useMemo(() => {
    const str = String(code || 'SQ-000');
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const grid = [];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isCorner =
          (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
        const bit = ((hash >>> ((r * 7 + c) % 28)) ^ (r * 3 + c)) & 1;
        if (isCorner || bit === 1) grid.push({ r, c });
      }
    }
    return grid;
  }, [code]);

  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 70 70"
      className="token-qr"
      role="img"
      aria-label={`Digital token badge for ${code}`}
    >
      <rect width="70" height="70" rx="10" fill="#ffffff" />
      {cells.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={6 + c * 8.4}
          y={6 + r * 8.4}
          width="7.2"
          height="7.2"
          rx="1.6"
          fill="#17172d"
        />
      ))}
    </svg>
  );
}

export default function TokenCard({ token, onCancel }) {
  if (!token) return null;

  const waitMinutes = token.prediction?.wait_minutes ?? token.wait_minutes ?? null;
  const predLabel = token.prediction?.label || 'Estimated Wait';
  const isMl = token.prediction?.method === 'ml_linear_regression';

  return (
    <div className={`digital-token-card sector-${(token.sector || 'HOSPITAL').toLowerCase()}`}>
      <div className="token-card-top">
        <div>
          <span className="token-sector-label">
            {token.sector} · {token.service_name}
          </span>
          <div className="token-big-code">{token.token_code}</div>
          <small className="token-customer-name">{token.customer_name}</small>
        </div>
        <div className="token-qr-col">
          <TokenQrSvg code={token.token_code} />
          <span className={`status-pill ${token.status?.toLowerCase()}`}>{token.status}</span>
        </div>
      </div>

      <div className="token-metrics">
        <div>
          <span>
            <Hash size={13} /> Position
          </span>
          <strong>{token.queue_position ? `#${token.queue_position}` : '—'}</strong>
        </div>
        <div>
          <span>People Ahead</span>
          <strong>{token.people_ahead ?? '—'}</strong>
        </div>
        <div>
          <span>
            <MapPin size={13} /> Counter
          </span>
          <strong>{token.counter_name || 'Pending'}</strong>
        </div>
        <div>
          <span>
            <Clock3 size={13} /> Est. Wait
          </span>
          <strong>{waitMinutes !== null ? `${waitMinutes} min` : '—'}</strong>
        </div>
      </div>

      <div className="token-card-foot">
        <span className={`ml-tag ${isMl ? 'ml' : 'base'}`}>
          <BrainCircuit size={14} /> {predLabel}
        </span>
        {onCancel && token.status === 'WAITING' && (
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={() => onCancel(token.id)}
          >
            <XCircle size={14} /> Cancel Token
          </button>
        )}
      </div>
    </div>
  );
}
