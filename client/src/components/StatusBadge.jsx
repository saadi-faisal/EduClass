import { statusLabels } from '../services/helpers.js';

export default function StatusBadge({ status, label }) {
  return <span className={'badge badge-' + status}>{label || statusLabels[status] || status}</span>;
}
