# Demo operations

Use fictional records only. All local data is stored in `data/crm.sqlite`. The server listens on `127.0.0.1`, never all interfaces. There are no accounts or permissions between local users, and no external delivery services.

## Everyday workflow

Select a contact to edit its fields or add a note, call or meeting. Set an owner, next action and follow-up date. Use search, stage and date filters to find work. Archive removes a contact from the normal list; **Show archived** makes it available to restore. Notes remain with the contact.

Opted in requires a consent note. These fields record a preference for learning purposes; the app cannot send messages, and a field change is not a production consent workflow. Stages do not confirm money received or create portal access.

Edits use record versions. If another tab saves first, your old edit is rejected with a conflict. Copy anything you need to preserve, refresh the contact and reconcile. The app does not silently overwrite newer changes.

## Import example

Save the following as `example-import.json`, choose **Import**, choose the file, click **Preview**, inspect the counts and then **Confirm import**.

```json
{
  "contacts": [
    {
      "name": "Taylor Example",
      "email": "taylor@example.com",
      "company": "Example Company",
      "role": "prospect",
      "stage": "new",
      "owner": "Demo owner",
      "next_action": "Arrange an introductory call",
      "next_follow_up": "2027-01-15",
      "marketing_status": "unknown",
      "consent_note": "",
      "archived": false
    }
  ]
}
```

Name is required; email is optional. Nonblank email is trimmed and lowercased; this is a demo uniqueness rule, not a complete identity-resolution system. Existing nonblank email matches and duplicates inside the batch are skipped, never merged or updated. Repeating those rows creates no extra contacts. **Rows without email create a new contact on every import** because the demo has no durable source-ID matching. Review those rows manually and do not replay them. Invalid rows reject the batch before writes. The apply step validates again, since another edit can occur after preview.

The whole HTTP request is limited to 1 MB. For a real migration, build the richer private staging workflow described in the playbook. Import does not restore activities, IDs or timestamps from an export. **Export JSON** includes contacts and activities for inspection; **Export CSV** contains contacts and neutralizes leading spreadsheet formulas. Use database backup/restore for full-fidelity recovery.

## Backup and restore

Create a consistent SQLite backup, including notes:

```sh
npm run backup
```

The command prints a timestamped file path under `backups/`. To choose a new destination:

```sh
npm run backup -- backups/my-demo.sqlite
```

Restore into a **new** file for a recovery rehearsal:

```sh
npm run restore -- backups/my-demo.sqlite data/restored-demo.sqlite
```

The restore command checks SQLite integrity and the starter's schema version. It refuses to overwrite a file. `restored-demo.sqlite` is a rehearsal artifact; the app still uses `data/crm.sqlite`.

To use a restored database in the app, stop the app first, preserve the existing database in a separate dated folder, and place the successfully restored database at `data/crm.sqlite`. If SQLite sidecar files are present, preserve them with the old database and do not mix them with the restored file. Keep the prior database until you have compared contact counts and recent activity. Do not delete the old database just to make a command succeed.

For a production adaptation, move backups to approved private storage with access control and a retention policy. This demo does not encrypt files or schedule backups. Treat exported data as private if the code is later adapted for real use; never commit it.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| `node:sqlite` unavailable | Confirm `node --version`; use Node 24.14 or a later supported Node 24 release. |
| SQLite experimental warning | Node 24 can print a built-in module warning; check the actual process/test result separately. |
| Port already in use | Stop the previous copy, or choose another local port: PowerShell `$env:PORT='4318'; npm start`; macOS/Linux `PORT=4318 npm start`. |
| Browser says request rejected | Use the exact local address printed at startup; do not put the demo behind a proxy or tunnel. |
| Old values after editing elsewhere | Refresh the page and reconcile with the other tab's saved record. |
| Import failed | Read the row error, correct the JSON and preview again; no partial valid rows should be applied. |
| Backup destination exists | Choose a new file name; existing backups are deliberately preserved. |

## Developer orientation

`server.mjs` handles the local HTTP routes and request boundaries. `lib/store.mjs` owns schema, validation, transactions and CSV export. `public/` is a plain browser UI. `test/` exercises database and HTTP behavior with fictional inputs. `scripts/` contains backup and restore commands. Run `npm test` after changes; no dependency installation is needed.

API writes require JSON, an exact local Origin and `X-CRM-Request: 1`. These are browser-origin protections for a local prototype, not authentication. Anyone with local process/filesystem access can read the database. Do not adapt the server into a public service simply by changing the listening address.
