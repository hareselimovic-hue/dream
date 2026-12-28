# Dream Video Engine

**The film plays in the browser.** There is no video file, sound or generated video. This document describes what exists and the plan for an engine.

## The film timeline

A film is a JSON file, `FilmTimeline` in `src/modules/video-rendering/types.ts`:

- **Shots** with a start, a duration, an image, a camera move (`from` and `to` frames) and a dissolve
- **Captions** with a start and an end
- **A version number**, so old films stay playable

`buildFilm()` creates it from a story. Words arrive already translated, so the timeline has no language of its own. `sampleShot()` answers "what does this shot look like at time t?" without any stored state. The preview uses it for every frame, and the engine should use the same maths. That way what people preview is what they export.

Today's film: title (4.5 s), three or four scenes (6 s each), the person's own moment over the last scene (5 s) and an end card (6.5 s) with their next step. That is 29 to 40 seconds. Tests keep it between 25 and 40.

The player fills the whole screen, tall on a phone and wide on a laptop. It works without sound, respects "reduce motion", and reads captions to screen readers.

## Planned engine

A separate service. Rendering is slow and heavy on the processor, so it doesn't belong in a web request.

```
app -> job (timeline + format) -> queue -> worker
                                             1. fetch images, clips and audio
                                             2. render shots
                                             3. dissolve, captions, audio mix
                                             4. encode and upload
app <- progress and a private, expiring link <-+
```

FFmpeg covers the list in the brief:

| Need | FFmpeg |
| --- | --- |
| Camera movement on stills | `zoompan`, or scale and crop per frame |
| Transitions | `xfade` |
| Captions | `ass` subtitles, with our own fonts |
| Narration and music | `amix`, with `sidechaincompress` to lower music under speech |
| Output | H.264 and AAC in MP4, with `+faststart` |

`zoompan` rounds to whole pixels and can jitter on slow moves. Render from an image several times larger, or draw frames another way and use FFmpeg only to encode. Settle this with a test before building anything else.

AI video clips fit in as another kind of shot source. If a clip fails, the still image takes its place, so a film always completes.

## Changes the timeline will need

- `source: image | clip` on shots
- Audio tracks for narration and music
- Where the user's photo goes. The player places it on the title shot itself today, because the photo never leaves the browser
- Scene lengths that follow the narration once there is a voice

## Formats

9:16 at 1080 x 1920 first, for phones and sharing, then 16:9 at 1920 x 1080. Both come from the same timeline. `focusX` keeps the subject in frame when a wide image is cropped tall.

## Open questions

1. **Where does it run?** A container service that scales to zero is the likely start. Decide after measuring how long one film takes to render.
2. **FFmpeg licence.** Builds with x264 are GPL, and H.264 has patent terms. Check both before launch.
3. **Music.** Which library allows use in films that customers download and post?
4. **Voice.** One house voice or a choice? Which provider?
5. **Labelling.** Should exports carry a visible note and embedded metadata (C2PA) that say they are AI-made? Recommended: both. Some countries require labelling.
6. **Storage.** How long do we keep finished films?
