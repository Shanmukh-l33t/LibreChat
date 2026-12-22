import { ViolationTypes } from 'librechat-data-provider';
import { getResumeDenialStatus } from './denial';

const resumeReq = (method = 'POST', originalUrl = '/api/agents/chat/resume') => ({
  method,
  originalUrl,
});

describe('getResumeDenialStatus', () => {
  it('returns 429 for a message limit denial and 403 for any other denial', () => {
    expect(getResumeDenialStatus(resumeReq(), { type: ViolationTypes.MESSAGE_LIMIT })).toBe(429);
    expect(getResumeDenialStatus(resumeReq(), { type: 'ban' })).toBe(403);
    expect(getResumeDenialStatus(resumeReq(), 'error in moderation check')).toBe(403);
    expect(getResumeDenialStatus(resumeReq(), null)).toBe(403);
  });

  it('matches the resume path despite query strings and trailing slashes', () => {
    expect(getResumeDenialStatus(resumeReq('POST', '/api/agents/chat/resume/?x=1'), {})).toBe(403);
    expect(getResumeDenialStatus(resumeReq('GET'), {})).toBeNull();
    expect(getResumeDenialStatus(resumeReq('POST', '/api/agents/chat'), {})).toBeNull();
  });
});
