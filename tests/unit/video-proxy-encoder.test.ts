import { describe, expect, it } from 'vitest';

import {
  encoderUsesHardwareName,
  ffmpegOneFrameEncodeArgs,
  listedH264ProxyEncoders,
  parseFfmpegEncoderTokens,
} from '../../src/worker/video-proxy-encoder';

describe('video proxy encoder listing', () => {
  it('prefers listed hardware names but does not treat the name as a capability', () => {
    const available = parseFfmpegEncoderTokens(' V..... h264_videotoolbox V..... libx264 V..... libopenh264');
    expect(listedH264ProxyEncoders(available)).toEqual(['h264_videotoolbox', 'libopenh264']);
    expect(encoderUsesHardwareName('h264_videotoolbox')).toBe(true);
    expect(encoderUsesHardwareName('libopenh264')).toBe(false);
  });

  it('uses a raw frame supported by the bundled FFmpeg for the encoder probe', () => {
    const args = ffmpegOneFrameEncodeArgs('h264_videotoolbox', '/tmp/frame.yuv', '/tmp/probe.mp4');
    expect(args).toEqual(expect.arrayContaining(['rawvideo', '128x72', '/tmp/frame.yuv', 'h264_videotoolbox']));
    expect(args).not.toContain('lavfi');
    expect(args.at(-1)).toBe('/tmp/probe.mp4');
  });
});
