'use client';

import React from 'react';

const PY_LINES = [
  "import pandas as pd",
  "from sklearn.ensemble import RandomForestClassifier",
  "from sklearn.metrics import roc_auc_score",
  "",
  "# Kredi portfoyu yukle",
  "df = pd.read_csv('loans.csv')",
  "df = df.merge(customers, on='id')",
  "df['dpd'] = df['days_past_due']",
  "",
  "def risk_tier(dpd):",
  "    if dpd <= 30: return 'Normal'",
  "    if dpd <= 90: return 'Watchlist'",
  "    return 'NPL'",
  "",
  "df['tier'] = df['dpd'].apply(risk_tier)",
  "X = df[features]",
  "y = df['default']",
  "model = RandomForestClassifier(300)",
  "model.fit(X_train, y_train)",
  "p = model.predict(X_test)",
  "print(roc_auc_score(y_test, p))",
];

const SQL_LINES = [
  "-- risk segmentasyonu",
  "SELECT c.city,",
  "  l.loan_type,",
  "  SUM(i.amount) AS total,",
  "  CASE",
  "    WHEN i.dpd <= 30 THEN 'Normal'",
  "    WHEN i.dpd <= 90 THEN 'Watch'",
  "    ELSE 'NPL'",
  "  END AS tier",
  "FROM customers c",
  "INNER JOIN loans l ON l.cid = c.id",
  "INNER JOIN installments i",
  "  ON i.loan_id = l.id",
  "GROUP BY c.city, l.loan_type",
  "ORDER BY total DESC;",
  "",
  "WITH npl AS (",
  "  SELECT * FROM loans",
  "  WHERE dpd > 90",
  ")",
  "SELECT COUNT(*) FROM npl;",
];

const KEYWORDS = new Set([
  'import', 'from', 'as', 'def', 'return', 'SELECT', 'FROM', 'JOIN',
  'INNER', 'ON', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'GROUP BY',
  'ORDER BY', 'WITH', 'AS', 'AND', 'for', 'in', 'if',
]);

const FUNCS = new Set([
  'read_csv', 'merge', 'groupby', 'fit', 'predict', 'roc_auc_score',
  'SUM', 'COUNT', 'AVG', 'plot', 'print', 'train_test_split',
  'RandomForestClassifier',
]);

function renderHighlightedLine(line: string, lineKey: string): React.ReactNode {
  if (/^\s*(#|--)/.test(line)) {
    return (
      <span key={lineKey} className="c">
        {line}
      </span>
    );
  }

  const tokenRegex = /('[^']*'|\b(?:GROUP BY|ORDER BY|[A-Za-z_]\w*|\d+(?:\.\d+)?)\b)/g;
  const parts = line.split(tokenRegex);

  return (
    <React.Fragment key={lineKey}>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith("'") && part.endsWith("'")) {
          return (
            <span key={i} className="s">
              {part}
            </span>
          );
        }
        if (KEYWORDS.has(part)) {
          return (
            <span key={i} className="k">
              {part}
            </span>
          );
        }
        if (FUNCS.has(part)) {
          return (
            <span key={i} className="f">
              {part}
            </span>
          );
        }
        if (/^\d+(\.\d+)?$/.test(part)) {
          return (
            <span key={i} className="n">
              {part}
            </span>
          );
        }
        return part;
      })}
    </React.Fragment>
  );
}

function CodeTrack({ lines, prefix }: { lines: string[]; prefix: string }) {
  const doubled = [...lines, '', ...lines, ''];
  return (
    <code className="mon-code-track">
      {doubled.map((line, idx) => (
        <React.Fragment key={`${prefix}-${idx}`}>
          {renderHighlightedLine(line, `${prefix}-l-${idx}`)}
          {'\n'}
        </React.Fragment>
      ))}
    </code>
  );
}

const DASH_BARS: [number, number][] = [
  [0.35, 0.8],
  [0.5, 0.95],
  [0.3, 0.65],
  [0.6, 1],
  [0.4, 0.75],
  [0.55, 0.9],
  [0.25, 0.6],
  [0.5, 0.85],
  [0.35, 0.7],
];

const BIT_CHARS = ['</>', '{ }', '01', 'SQL', 'df', 'AUC', '=>', 'ML', '1010', 'NPL'];

export function HeroScene() {
  return (
    <div
      id="hero-scene-mount"
      className="hero-scene"
      data-char="assets/efe_character.png"
      data-alt="Efe Fevzi Türkel - animasyon karakteri"
    >
      <div className="scene-stage">
        <img
          className="scene-bg"
          src="assets/desk_scene.jpg"
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          fetchPriority="high"
        />
        <div className="screen-glow g-left"></div>
        <div className="screen-glow g-center"></div>
        <div className="screen-glow g-right"></div>

        <div className="scene-screen s-left">
          <div className="screen-inner">
            <div className="mon-bar">
              <i></i>
              <i></i>
              <i></i>
              <span>risk_model.py</span>
            </div>
            <div className="mon-code">
              <CodeTrack lines={PY_LINES} prefix="py" />
            </div>
          </div>
        </div>

        <div className="scene-screen s-center">
          <div className="screen-inner">
            <div className="mon-bar">
              <i></i>
              <i></i>
              <i></i>
              <span>credit_risk.sql</span>
            </div>
            <div className="mon-code">
              <CodeTrack lines={SQL_LINES} prefix="sql" />
            </div>
          </div>
        </div>

        <div className="scene-screen s-right">
          <div className="screen-inner">
            <div className="mon-bar">
              <i></i>
              <i></i>
              <i></i>
              <span>dashboard.xlsx</span>
            </div>
            <div className="mon-dash">
              <div className="dash-kpis">
                <div className="dash-kpi">
                  AUC<b>0.94</b>
                </div>
                <div className="dash-kpi">
                  NPL<b>1.8%</b>
                </div>
                <div className="dash-kpi">
                  ROWS<b>250K</b>
                </div>
              </div>
              <div className="dash-bars">
                {DASH_BARS.map((b, i) => (
                  <span
                    key={i}
                    style={
                      {
                        '--b1': b[0],
                        '--b2': b[1],
                        '--bd': `${(2 + (i % 4) * 0.45).toFixed(2)}s`,
                        '--bdel': `${(i * 0.18).toFixed(2)}s`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
              <svg
                className="dash-line"
                viewBox="0 0 120 30"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0,24 C12,22 18,10 30,14 C42,18 48,6 62,9 C76,12 82,20 96,12 C106,7 112,5 120,3" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="scene-backlight"></div>
      <div className="scene-bits" aria-hidden="true">
        {BIT_CHARS.map((c, i) => (
          <span
            key={i}
            style={
              {
                '--x': `${8 + i * 9}%`,
                '--t': `${8 + (i % 4) * 2}s`,
                '--d': `${(-i * 1.3).toFixed(1)}s`,
              } as React.CSSProperties
            }
          >
            {c}
          </span>
        ))}
      </div>
      <img
        className="scene-char"
        id="profile-img"
        src="assets/efe_character.png"
        alt="Efe Fevzi Türkel - animasyon karakteri"
        draggable={false}
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
}
