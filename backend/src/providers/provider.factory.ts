import { JobType } from '../types/job.types';
import { GenerationProvider } from './provider.interface';
import { PollinationsImageProvider } from './pollinations/image.provider';
import { PollinationsTextProvider } from './pollinations/text.provider';

const imageProvider = new PollinationsImageProvider();
const textProvider = new PollinationsTextProvider();

export function getProvider(type: JobType): GenerationProvider {
  switch (type) {
    case JobType.IMAGE:
      return imageProvider;
    case JobType.TEXT:
      return textProvider;
    default:
      throw new Error(`Unknown job type: ${type}`);
  }
}
