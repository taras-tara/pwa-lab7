import { useInstallPrompt } from '../hooks/useInstallPrompt';

export default function InstallButton() {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;
  return <button className="btn btn--install" onClick={install}>⬇ Встановити додаток</button>;
}
