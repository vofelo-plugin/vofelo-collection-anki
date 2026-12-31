# org.vofelo.anki

When available, the selected translation’s optional `phonetic` and up to three `examples` follow the meaning on the back of the note. All text is escaped. The front and duplicate policy stay unchanged. No additional network lookup is made.

The VOFELO v1 implementation lives under `native/`. The repository root retains the legacy Pot entry and settings. Keep releases for each format separate.

The collection export passes the supplied original and translation to AnkiConnect on loopback. OCR can supply an empty back. Configure an existing deck, note type and two distinct fields. Use canAddNotesWithErrorDetail for a read-only check. Test addNote and duplicate handling with a temporary collection or mock.

From this directory in Windows PowerShell run `.\package.ps1`. The package is written to `out/` with its manifest at the ZIP root. Import the resulting `.vofplugin` through VOFELO, review the requested permissions, configure and enable it. Keep built packages and user configuration out of Git.

For a Standard build, supply the reviewed artifact to the application packager and record its exact SHA-256 and source revision in the application's plugin lock. Never reuse a published version for changed content.
