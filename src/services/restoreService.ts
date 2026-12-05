import { getDatabase } from '../database/db';
import { recalculateAllAccountBalances } from '../database/accountRepo';

// Backup sections in restore order: parents first so foreign keys resolve.
const SECTION_TABLES: { key: string; table: string }[] = [
  { key: 'categories', table: 'categories' },
  { key: 'accounts', table: 'accounts' },
  { key: 'transactions', table: 'transactions' },
  { key: 'budgets', table: 'budgets' },
  { key: 'debts', table: 'debts' },
  { key: 'recurring', table: 'recurring_transactions' },
  { key: 'goals', table: 'savings_goals' },
  { key: 'shortcuts', table: 'shortcuts' },
  { key: 'noteSuggestions', table: 'note_suggestions' },
];

// Tables are emptied children-first before their section is re-inserted.
const DELETE_ORDER = [
  'transactions',
  'budgets',
  'recurring_transactions',
  'debts',
  'shortcuts',
  'savings_goals',
  'note_suggestions',
  'accounts',
  'categories',
];

export interface BackupPreview {
  exportedAt: string | null;
  counts: Record<string, number>;
}

function parseBackup(jsonString: string): any {
  let parsed: any;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err) {
    throw new Error('File tidak berisi JSON yang valid.');
  }
  if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
    throw new Error('Format file bukan backup SUFIKER+ (bagian "data" tidak ditemukan).');
  }
  const hasSection = SECTION_TABLES.some(({ key }) => Array.isArray(parsed.data[key]));
  if (!hasSection) {
    throw new Error('Format backup tidak dikenali: tidak ada data yang bisa dipulihkan.');
  }
  return parsed;
}

export function inspectBackup(jsonString: string): BackupPreview {
  const parsed = parseBackup(jsonString);
  const counts: Record<string, number> = {};
  for (const { key } of SECTION_TABLES) {
    if (Array.isArray(parsed.data[key])) {
      counts[key] = parsed.data[key].length;
    }
  }
  return { exportedAt: parsed.exportedAt ?? null, counts };
}

async function insertRows(
  db: Awaited<ReturnType<typeof getDatabase>>,
  table: string,
  rows: any[]
): Promise<number> {
  if (rows.length === 0) return 0;
  const colRows = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
  const validCols = new Set(colRows.map((c) => c.name));

  let inserted = 0;
  for (const raw of rows) {
    // noteSuggestions are exported as plain strings
    const row: Record<string, any> =
      typeof raw === 'string' ? { note: raw, last_used_at: '' } : raw;
    if (!row || typeof row !== 'object') continue;
    const cols = Object.keys(row).filter((k) => validCols.has(k));
    if (cols.length === 0) continue;
    const placeholders = cols.map(() => '?').join(', ');
    const values = cols.map((c) => {
      const v = row[c];
      if (v === undefined) return null;
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (v !== null && typeof v === 'object') return JSON.stringify(v);
      return v;
    });
    await db.runAsync(
      `INSERT OR REPLACE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`,
      values
    );
    inserted++;
  }
  return inserted;
}

// Restore a SUFIKER+ JSON backup. Every section present in the backup
// REPLACES the current data of that section; sections missing from older
// backups are left untouched. Runs in one transaction, then recalculates
// all account balances from the restored transactions.
export async function restoreFromBackupJSON(
  jsonString: string
): Promise<Record<string, number>> {
  const parsed = parseBackup(jsonString);
  const data = parsed.data;
  const db = await getDatabase();

  const presentTables = new Set(
    SECTION_TABLES.filter(({ key }) => Array.isArray(data[key])).map(({ table }) => table)
  );

  const counts: Record<string, number> = {};
  await db.withTransactionAsync(async () => {
    for (const table of DELETE_ORDER) {
      if (presentTables.has(table)) {
        await db.runAsync(`DELETE FROM ${table}`);
      }
    }
    for (const { key, table } of SECTION_TABLES) {
      if (Array.isArray(data[key])) {
        counts[key] = await insertRows(db, table, data[key]);
      }
    }
  });

  await recalculateAllAccountBalances();
  return counts;
}
