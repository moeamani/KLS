import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import { createServer } from 'vite';

// Keep browser persistence isolated from the user's demo data.
const storage = new Map();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
} });

// Load the app's real selectors and store with the same TS path aliases as Vite.
const server = await createServer({
  appType: 'custom', server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true },
});
after(() => server.close());
const { useApp } = await server.ssrLoadModule('/src/store/app.ts');
const { reportAvailable } = await server.ssrLoadModule('/src/data/status.ts');
const { bandHistory, bookingAction } = await server.ssrLoadModule('/src/features/dash/data.ts');
const { getState } = useApp;
const { demoMock, startAttempt, submitAttempt, saveWritingGrade, saveSpeakingGrade, releaseResults } = getState();
const { attempt, writing, speaking } = getState().bookings.find((b) => b.writing && b.speaking);
const booking = (id) => getState().bookings.find((b) => b.id === id);
const point = (id) => bandHistory(getState(), 'st1').find((p) => p.id === id);
beforeEach(() => useApp.setState(useApp.getInitialState(), true));

function submit(skills) {
  const id = demoMock('st1', 'academic', skills ? { kind: 'single', skills } : {});
  startAttempt(id);
  submitAttempt(id, attempt);
  return id;
}

function assertWaiting(id) {
  assert.equal(reportAvailable(booking(id)), false);
  assert.equal(bookingAction(getState(), booking(id)).to, undefined);
  assert.equal(point(id), undefined);
}

test('no partial report, history entry or early release notification', () => {
  const id = submit();
  assertWaiting(id);
  saveWritingGrade(id, writing);
  const notices = getState().notices.length;
  releaseResults([id], 'sf1');
  assert.equal(getState().notices.length, notices);
  assertWaiting(id);
  assert.equal(reportAvailable({ ...booking(id), status: 'released' }), false);
  saveSpeakingGrade(id, speaking);
  assert.equal(bookingAction(getState(), booking(id)).to, `/exam/${id}/result`);
  for (const key of ['listening', 'reading', 'writing', 'speaking', 'overall']) {
    assert.ok(Number.isFinite(point(id)[key]), key);
  }
});

test('speaking first and manual approval keep the complete report private until release', () => {
  const s = getState();
  s.updateSettings({ mock: { ...s.settings.mock, autoRelease: false } }, 'sf1');
  const id = submit();
  saveSpeakingGrade(id, speaking);
  assertWaiting(id);
  saveWritingGrade(id, writing);
  assert.equal(booking(id).status, 'graded');
  assertWaiting(id);
  releaseResults([id], 'sf1');
  assert.ok(point(id));
});

test('a recorded Speaking absence is a final zero, only released after Writing', () => {
  const id = submit();
  getState().speakingNoShow(id, 'te1');
  assertWaiting(id);
  saveWritingGrade(id, writing);
  assert.equal(point(id).speaking, 0);
});

for (const skill of ['listening', 'reading', 'writing', 'speaking']) {
  test(`single ${skill} requires only the booked skill`, () => {
    const id = skill === 'speaking' ? demoMock('st1', 'academic', { kind: 'single', skills: [skill] }) : submit([skill]);
    if (skill === 'writing' || skill === 'speaking') {
      assert.equal(reportAvailable(booking(id)), false);
      if (skill === 'writing') saveWritingGrade(id, writing);
      else saveSpeakingGrade(id, speaking);
    } else {
      assertWaiting(id);
      assert.equal(booking(id).status, 'graded');
      releaseResults([id], 'sf1');
    }
    assert.equal(reportAvailable(booking(id)), true);
    for (const key of ['listening', 'reading', 'writing', 'speaking', 'overall']) {
      assert.equal(Number.isFinite(point(id)[key]), key === skill);
    }
  });
}
