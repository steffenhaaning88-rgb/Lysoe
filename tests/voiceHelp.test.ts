import { describe, it, expect } from 'vitest';
import { detectPlatform, voiceHelpHtml } from '../src/ui/voiceHelp.ts';

describe('voice help', () => {
  it('recognises devices', () => {
    expect(detectPlatform('Mozilla/5.0 (X11; CrOS x86_64 15359.58.0)', 1)).toBe('chromeos');
    expect(detectPlatform('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', 5)).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('ios'); // iPadOS
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe('mac');
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0)).toBe('windows');
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8)', 5)).toBe('android');
  });
  it('shows the right steps first, in the right language', () => {
    const da = voiceHelpHtml('da', 'chromeos');
    expect(da).toContain('dansk stemme');
    expect(da.indexOf('Chromebook')).toBeLessThan(da.indexOf('Windows'));
    expect(voiceHelpHtml('en', 'ios')).toContain('English voice');
    expect(voiceHelpHtml('da', 'mac', 'Sara')).toContain('„Sara“');
  });
});
