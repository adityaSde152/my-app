import { CONNECTION_STATE } from '../../../../utils/constants';

const LABEL = {
  [CONNECTION_STATE.IDLE]: 'Not connected',
  [CONNECTION_STATE.CONNECTING]: 'Establishing line…',
  [CONNECTION_STATE.CONNECTED]: 'Live · End-to-end encrypted',
  [CONNECTION_STATE.DISCONNECTED]: 'Line closed',
  [CONNECTION_STATE.FAILED]: 'Connection failed',
};

export default function ConnectionStatus({ state }) {
  const live = state === CONNECTION_STATE.CONNECTED;
  return (
    <div className="flex items-center gap-1.5 text-xs text-gray-500">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          live ? 'bg-brand-500 animate-pulse-live' : 'bg-gray-300'
        }`}
      />
      {LABEL[state] || state}
    </div>
  );
}
