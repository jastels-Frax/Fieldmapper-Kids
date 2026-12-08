import { LOCAL_KEY, describeBackup, describeRestored, packBackup, readBackup } from './backup.ts';
import { DB_VERSION, dumpForBackup, restoreFromBackup } from './storage.ts';
import { saveFile } from './exportData.ts';
import { askYesNo, h, toast } from './ui.ts';

/** The tour steps each explorer has seen (localStorage `scout.tour.<profile id>`): small, and worth keeping. */
function localThings(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && LOCAL_KEY.test(k)) out[k] = localStorage.getItem(k) ?? '';
    }
  } catch { /* private mode: nothing to carry */ }
  return out;
}

/** Makes the backup file and hands it to the device to save. Says so if some old pictures could not be read. */
export async function saveBackup(): Promise<void> {
  const { dump, lost } = await dumpForBackup();
  const zip = packBackup(dump, { dbVersion: DB_VERSION, appVersion: __APP_VERSION__, createdAt: new Date().toISOString(), local: localThings() });
  await saveFile(new Blob([zip as Uint8Array<ArrayBuffer>], { type: 'application/zip' }), `ozone-kids-backup-${new Date().toISOString().slice(0, 10)}.zip`);
  if (lost) toast(`${lost} old ${lost === 1 ? 'picture' : 'pictures'} could not be read and ${lost === 1 ? 'is' : 'are'} not in the backup.`, 6000);
}

/**
 * Asks for a backup file, says what it holds, and on a yes brings it back and starts the app again so every screen
 * reads the restored data. Resolves false when nothing was restored (no file, not a backup, a no). Only ever adds.
 */
export function restoreBackup(): Promise<boolean> {
  return new Promise(resolve => {
    const input = h('input', { type: 'file', accept: '.zip,application/zip', hidden: true }) as HTMLInputElement;
    input.addEventListener('cancel', () => { input.remove(); resolve(false); });
    input.addEventListener('change', async () => {
      const f = input.files?.[0];
      input.remove();
      if (!f) return resolve(false);
      try {
        const read = readBackup(new Uint8Array(await f.arrayBuffer()), DB_VERSION);
        if (typeof read === 'string') { toast(read, 6000); return resolve(false); }
        const damaged = read.missing ? ` ${read.missing} of its pictures or recordings are missing from the file.` : '';
        if (!(await askYesNo(`${describeBackup(read.manifest)}${damaged} Bring it back? Only what is missing from this device is added: nothing here is changed or removed.`, '📥 Bring it back', 'Not now', 'go'))) return resolve(false);
        const added = await restoreFromBackup(read.dump);
        try {
          for (const [k, v] of Object.entries(read.manifest.local ?? {})) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
        } catch { /* private mode */ }
        // Nothing added: nothing to read again, so the app carries on where it was.
        if (!Object.values(added).some(n => n > 0)) { toast(describeRestored(added), 5000); return resolve(false); }
        toast(`${describeRestored(added)} Starting again…`, 4000);
        resolve(true);
        setTimeout(() => location.reload(), 2200);
      } catch {
        toast('Bringing the backup back did not work. Nothing on this device was changed.', 6000);
        resolve(false);
      }
    });
    document.body.append(input);
    input.click();
  });
}
