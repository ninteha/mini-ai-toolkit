export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
export const SSE_URL = process.env.NEXT_PUBLIC_SSE_URL || 'http://localhost:4000/api/events';

export const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  generating: 'Generating',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  generating: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-800',
};

export const IMAGE_STYLES = [
  'photorealistic',
  'digital art',
  'oil painting',
  'watercolor',
  'sketch',
  'anime',
  'cyberpunk',
  'fantasy',
  'minimalist',
  'abstract',
];

export const IMAGE_SIZES = [
  { label: '512x512', width: 512, height: 512 },
  { label: '768x768', width: 768, height: 768 },
  { label: '1024x1024', width: 1024, height: 1024 },
  { label: '1024x768 (Landscape)', width: 1024, height: 768 },
  { label: '768x1024 (Portrait)', width: 768, height: 1024 },
];
