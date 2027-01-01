# org.vofelo.anki

Version 1.3 declares the automatic template choice and Default deck in plugin.json. Automatic selection keeps legacy field overrides working. The three custom fields have conditional fallbacks only when using a custom note type.

With no model or field overrides, the first save creates the VOFELO note type in the selected existing deck. Its Word field stays first for duplicate detection. Definition, Senses, Phonetic, Audio, PhoneticUK, AudioUK, PhoneticUS, AudioUS, Examples, ExampleTranslations and Source are separate fields. Optional content is hidden when empty. Only inline base64 MP3 data is accepted, never a URL.

An existing VOFELO note type is checked for compatible fields and never overwritten. Select Basic / 自定义 to use an existing model with two field names (default Basic, Front, Back). Old model or field overrides continue to activate this mode unless VOFELO is explicitly selected. No existing notes are migrated. Verify model creation and reuse, HTML escaping, missing fields and duplicate handling using a mock or disposable collection.

The VOFELO v1 implementation lives under `native/`. The repository root retains the legacy Pot entry and settings. Keep releases for each format separate.

The collection export passes the supplied original and translation to AnkiConnect on loopback. OCR can supply an empty back. Configure an existing deck, note type and two distinct fields. Use canAddNotesWithErrorDetail for a read-only check. Test addNote and duplicate handling with a temporary collection or mock.

From this directory in Windows PowerShell run `.\package.ps1`. The package is written to `out/` with its manifest at the ZIP root. Import the resulting `.vofplugin` through VOFELO, review the requested permissions, configure and enable it. Keep built packages and user configuration out of Git.

For a Standard build, supply the reviewed artifact to the application packager and record its exact SHA-256 and source revision in the application's plugin lock. Never reuse a published version for changed content.
