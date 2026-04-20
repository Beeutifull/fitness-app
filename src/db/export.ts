import { exportDB, importInto } from 'dexie-export-import'
import { db } from './database'

export async function exportDatabase(): Promise<Blob> {
  return await exportDB(db, { prettyJson: true })
}

export async function importDatabase(blob: Blob, clearExisting = false): Promise<void> {
  if (clearExisting) {
    await db.delete()
    await db.open()
  }
  await importInto(db, blob, { overwriteValues: true })
}

export async function downloadBackup(): Promise<void> {
  const blob = await exportDatabase()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-')
  a.href = url
  a.download = `fitness-backup-${timestamp}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function resetDatabase(): Promise<void> {
  await db.delete()
  await db.open()
}
