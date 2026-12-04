/**
 * One-time setup script — creates the Google Spreadsheet and Drive folder
 * using the service account, then prints the IDs needed for Firebase config.
 *
 * Run from project root:  node functions/setup-integration.mjs
 */

import { google } from 'googleapis'
import { execSync } from 'child_process'

// ── Read credentials from Firebase Functions config ──────────────────────────
let config
try {
  config = JSON.parse(execSync('firebase functions:config:get', { encoding: 'utf8' }))
} catch (err) {
  console.error('Could not read Firebase config. Are you logged in? (firebase login)')
  process.exit(1)
}

const clientEmail = config?.google?.client_email
const privateKey  = (config?.google?.private_key || '').replace(/\\n/g, '\n')

if (!clientEmail || !privateKey) {
  console.error('Missing google.client_email or google.private_key in Firebase config.')
  process.exit(1)
}

console.log('Using service account:', clientEmail)

// ── Auth ─────────────────────────────────────────────────────────────────────
const auth = new google.auth.JWT({
  email: clientEmail,
  key: privateKey,
  scopes: [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive',
  ],
})

const sheets = google.sheets({ version: 'v4', auth })
const drive  = google.drive({ version: 'v3', auth })

// ── Helper ───────────────────────────────────────────────────────────────────
function step(msg) { console.log('\n▶', msg) }
function ok(msg)   { console.log('  ✓', msg) }
function warn(msg) { console.log('  ⚠', msg) }

// ── 1. Drive folder ───────────────────────────────────────────────────────────
step('Setting up Drive folder for article docs...')

// Use already-created folder, or check existing, or create new
const CREATED_FOLDER_ID = '17KQMrgBw4-MtKNUMDlXtRvSldZkterC_'
const EXISTING_FOLDER_ID = '1DXSa6NabC3VhQ2lGTKPe7tw-uBp1R5V7'
let folderId = config?.google?.drive_folder_id || null

if (folderId) {
  ok(`Using already-configured folder: ${folderId}`)
} else {
  // Try the previously-created service account folder first
  try {
    await drive.files.get({ fileId: CREATED_FOLDER_ID, fields: 'id,name' })
    folderId = CREATED_FOLDER_ID
    ok(`Using previously created folder: ${folderId}`)
  } catch {
    // Try the original hardcoded folder
    try {
      await drive.files.get({ fileId: EXISTING_FOLDER_ID, fields: 'id,name' })
      folderId = EXISTING_FOLDER_ID
      ok(`Using existing folder: ${folderId}`)
    } catch {
      warn('Creating a new Drive folder...')
      const folder = await drive.files.create({
        requestBody: { name: 'Headlight Articles', mimeType: 'application/vnd.google-apps.folder' },
        fields: 'id',
      })
      folderId = folder.data.id
      ok(`Created Drive folder: ${folderId}`)
    }
  }
}

// ── 2. Spreadsheet ────────────────────────────────────────────────────────────
step('Creating article tracker spreadsheet...')

let spreadsheetId = config?.articles?.spreadsheet_id || null

if (spreadsheetId) {
  ok(`Spreadsheet already configured: ${spreadsheetId} — skipping creation.`)
} else {
  const spreadsheet = await sheets.spreadsheets.create({
    requestBody: {
      properties: { title: 'The Headlight — Article Tracker' },
      sheets: [{ properties: { title: 'Articles', sheetId: 0 } }],
    },
  })
  spreadsheetId = spreadsheet.data.spreadsheetId
  ok(`Created spreadsheet: ${spreadsheetId}`)

  // Set headers
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Articles!A1:J1',
    valueInputOption: 'RAW',
    requestBody: {
      values: [[
        'ID', 'Title', 'Writers', 'Editors', 'Status',
        'Category', 'Google Doc Link', 'Word Count', 'Published At', 'Last Modified',
      ]],
    },
  })

  // Bold + freeze header row
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          repeatCell: {
            range: { sheetId: 0, startRowIndex: 0, endRowIndex: 1 },
            cell: { userEnteredFormat: { textFormat: { bold: true }, backgroundColor: { red: 0.2, green: 0.2, blue: 0.2 }, horizontalAlignment: 'CENTER' } },
            fields: 'userEnteredFormat(textFormat,backgroundColor,horizontalAlignment)',
          },
        },
        {
          updateSheetProperties: {
            properties: { sheetId: 0, gridProperties: { frozenRowCount: 1 } },
            fields: 'gridProperties.frozenRowCount',
          },
        },
      ],
    },
  })
  ok('Headers and formatting applied.')

  // Make spreadsheet viewable by anyone with the link
  await drive.permissions.create({
    fileId: spreadsheetId,
    requestBody: { type: 'anyone', role: 'reader' },
  })
  ok('Spreadsheet is now viewable by anyone with the link.')
}

// ── 3. Set Firebase Functions config ─────────────────────────────────────────
step('Setting Firebase Functions config...')

execSync(
  `firebase functions:config:set google.drive_folder_id="${folderId}" articles.spreadsheet_id="${spreadsheetId}" 2>/dev/null || firebase functions:config:set google.drive_folder_id="${folderId}" articles.spreadsheet_id="${spreadsheetId}"`,
  { stdio: 'inherit', shell: true }
)
ok('Config updated.')

// ── 4. Summary ────────────────────────────────────────────────────────────────
console.log(`
╔══════════════════════════════════════════════════════════════╗
║              GOOGLE INTEGRATION SETUP COMPLETE               ║
╠══════════════════════════════════════════════════════════════╣
║  Drive folder ID : ${folderId.padEnd(41)}║
║  Spreadsheet ID  : ${spreadsheetId.padEnd(41)}║
╠══════════════════════════════════════════════════════════════╣
║  Spreadsheet URL :                                           ║
║  https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit
╚══════════════════════════════════════════════════════════════╝

Next: deploy Cloud Functions with  firebase deploy --only functions
`)
