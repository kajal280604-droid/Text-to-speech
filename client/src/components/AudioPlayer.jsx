export default function AudioPlayer({ src }) {
  // key forces a fresh element whenever a new file is generated
  return (
    <audio key={src} className="audio-player" src={src} controls autoPlay preload="auto">
      Your browser does not support audio playback.
    </audio>
  );
}
