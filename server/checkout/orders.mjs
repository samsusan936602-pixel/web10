export function initialiseOrders(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS fulfilled_orders (
    stripe_session_id TEXT PRIMARY KEY,
    amount_total INTEGER NOT NULL,
    fulfilled_at INTEGER NOT NULL
  )`);
}

export function recordFulfilledSession(db, session) {
  const result = db
    .prepare(
      "INSERT OR IGNORE INTO fulfilled_orders (stripe_session_id, amount_total, fulfilled_at) VALUES (?, ?, unixepoch())",
    )
    .run(session.id, session.amount_total ?? 0);
  return result.changes === 1;
}
