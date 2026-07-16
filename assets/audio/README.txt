These six .wav files are generated placeholder tones, not real
field recordings. They exist so every audio player control (play,
pause, stop, seek, volume, mute, speed, repeat, shuffle, next/prev)
has a real, playable file to work with out of the box.

To go live, replace track-01.wav ... track-06.wav with real
recordings using the same filenames, or update the `src` paths
in js/audio.js's `playlist` array to point to your files.
