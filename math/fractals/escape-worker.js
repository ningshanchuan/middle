import { cpuImage } from './escape.js';

onmessage = ({ data }) => {
  const pixels = cpuImage(data);
  postMessage({ width: data.width, height: data.height, pixels }, [pixels.buffer]);
};
