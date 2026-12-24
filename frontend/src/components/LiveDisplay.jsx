import React, { useEffect, useState } from 'react';
import { Monitor, RefreshCw } from 'lucide-react';
import { api, SECTORS, WS_URL } from '../api.js';

export default function LiveDisplay({ onNotice }) {
  const [tokens, setTokens] = useState([]);
  const [nextBySector, setNextBySector] = useState([]);

  async function loadDisplay() {
    try {
      const res = await api.display();
      setTokens(res.tokens || []);
      setNextBySector(res.nextBySector || []);
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadDisplay();
    const timer = setInterval(loadDisplay, 4000);
    let ws;
    try {
      ws = new WebSocket(WS_URL);
      ws.onmessage = () => loadDisplay();
    } catch {
      // Polling fallback active
    }
    return () => {
      clearInterval(timer);
      ws?.close();
    };
  }, []);

  return (
    <div className="display-board">
      <div className="display-head">
        <div>
          <span className="eyebrow light">PUBLIC QUEUE MONITOR</span>
          <h1>
            <Monitor size={26} /> Live Token Display
          </h1>
          <p>Real-time token numbers and counter assignments across all environments (no private customer data).</p>
        </div>
        <button type="button" className="btn btn-glass" onClick={loadDisplay}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="display-columns">
        {SECTORS.map(sec => {
          const list = tokens.filter(t => t.sector === sec.id);
          const nowServing = list.filter(t => t.status === 'SERVING' || t.status === 'CALLED');
          const waiting = list.filter(t => t.status === 'WAITING');

          return (
            <section key={sec.id} className={`display-card ${sec.themeClass}`}>
              <div className="display-card-head">
                <h2>{sec.label}</h2>
                <span>{list.length} active</span>
              </div>

              <div className="display-group-label">NOW SERVING / CALLED</div>
              {nowServing.length ? (
                <div className="display-list">
                  {nowServing.map(t => (
                    <div key={t.id} className="display-item highlight">
                      <strong>{t.token_code}</strong>
                      <span>{t.counter_name || 'Counter Pending'}</span>
                      <span className={`status-pill ${t.status.toLowerCase()}`}>{t.status}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="display-empty">No token currently at counter</div>
              )}

              <div className="display-group-label">NEXT TOKEN</div>
              {(() => {
                const next = nextBySector.find(item => item.sector === sec.id);
                return next?.token ? <div className="display-item highlight"><strong>{next.token.token_code}</strong><span>{next.token.service_name}</span><span>Est. wait ~{next.estimated_wait_minutes} min</span></div> : <div className="display-empty">No next token</div>;
              })()}

              <div className="display-group-label">UP NEXT ({waiting.length})</div>
              {waiting.length ? (
                <div className="display-waiting-chips">
                  {waiting.slice(0, 8).map(t => (
                    <span key={t.id} className="waiting-chip">
                      {t.token_code}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="display-empty">Queue is clear</div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
