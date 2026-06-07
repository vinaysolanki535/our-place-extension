import { GlassPanel, IconButton } from '@/components/ui';
import {
  MicIcon,
  MicOffIcon,
  PhoneOffIcon,
  VideoIcon,
  VideoOffIcon,
} from '@/components/ui';
import { cn } from '@lib/cn';

interface CallControlsProps {
  micEnabled: boolean;
  cameraEnabled: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onEnd: () => void;
}

/** A compact glass control cluster: mute, camera toggle, hang up. */
export function CallControls({
  micEnabled,
  cameraEnabled,
  onToggleMic,
  onToggleCamera,
  onEnd,
}: CallControlsProps) {
  return (
    <GlassPanel className="flex items-center gap-1 rounded-full px-1.5 py-1.5">
      <IconButton
        onClick={onToggleMic}
        aria-label={micEnabled ? 'Mute microphone' : 'Unmute microphone'}
        className={cn('h-9 w-9', !micEnabled && 'bg-rose-500/25 text-rose-200')}
      >
        {micEnabled ? <MicIcon /> : <MicOffIcon />}
      </IconButton>

      <IconButton
        onClick={onToggleCamera}
        aria-label={cameraEnabled ? 'Turn camera off' : 'Turn camera on'}
        className={cn('h-9 w-9', !cameraEnabled && 'text-white/55')}
      >
        {cameraEnabled ? <VideoIcon /> : <VideoOffIcon />}
      </IconButton>

      <IconButton
        onClick={onEnd}
        aria-label="End call"
        className="h-9 w-9 bg-rose-500/90 text-white hover:bg-rose-500"
      >
        <PhoneOffIcon />
      </IconButton>
    </GlassPanel>
  );
}
