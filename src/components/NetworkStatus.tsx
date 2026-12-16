import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function NetworkStatus() {
  const online = useOnlineStatus();
  return (
    <div className={`status ${online ? 'status--on' : 'status--off'}`} role="status" aria-live="polite">
      <span className="dot" />
      {online ? 'Онлайн' : 'Офлайн — показано збережені дані'}
    </div>
  );
}
