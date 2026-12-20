# Unity Will Shine

Public page: `/theme-song/index.html`. Accessible from the Global Classroom Connect welcome screen without authentication. The original user-supplied MP3 is stored as `public/theme-song/unity-will-shine.mp3` (1,976,005 bytes, approximately 1:51).

- English lyrics are separate from explanatory translations (three meaning paragraphs per language).
- 197 country entries use the existing GCC country master; 75 language/script options are locally stored. Language recommendations cover selected widely used or official languages; they do not represent all languages in the countries. Where a local-language translation is not available, a widely used or official language option is provided. Translations, including less commonly used languages, should be reviewed by native speakers before institutional publication.
- The static page needs no authentication, database, translation service, or server-side API. The country and world data are existing local assets. Audio loads only metadata initially and playback starts on user interaction.
- Player supports play/pause, seek, restart, repeat and mute. Lyrics are not time-aligned karaoke captions because no time-coded transcript was supplied.
- Test: `node --test tests/themeSong.test.mjs` and `npm run build`.
