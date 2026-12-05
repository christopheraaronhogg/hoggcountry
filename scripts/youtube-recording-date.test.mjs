import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  attachRecordingDates,
  clearRecordingDateCache,
  parseRecordingDates,
  sortByRecordedThenPublished
} from '../apps/openclaw-web/src/lib/server/youtube-recording.ts';

beforeEach(() => clearRecordingDateCache());

const fillIn = { id: 'fillin', published: '2026-12-01T12:00:00+00:00' };
const katahdin = { id: 'katahdin', published: '2026-09-20T12:00:00+00:00' };
const springer = { id: 'springer', published: '2026-02-15T12:00:00+00:00' };

function apiReturning(payload, calls = []) {
  return async (url) => {
    calls.push(url);
    return { ok: true, json: async () => payload };
  };
}

test('a video with a recording date sorts by when it was filmed, not uploaded', async () => {
  const fetcher = apiReturning({
    items: [
      { id: 'fillin', recordingDetails: { recordingDate: '2026-04-10T00:00:00Z' } },
      { id: 'katahdin', recordingDetails: {} },
      { id: 'springer' }
    ]
  });

  const dated = await attachRecordingDates([fillIn, katahdin, springer], 'key', fetcher);
  const order = sortByRecordedThenPublished(dated).map((video) => video.id);

  assert.deepEqual(order, ['katahdin', 'fillin', 'springer']);
  assert.equal(dated[0].recorded, '2026-04-10T00:00:00.000Z');
  assert.equal(dated[1].recorded, undefined);
});

test('without an API key the publish date order is unchanged and nothing is fetched', async () => {
  const calls = [];
  const dated = await attachRecordingDates([fillIn, katahdin], '', apiReturning({ items: [] }, calls));

  assert.equal(calls.length, 0);
  assert.deepEqual(sortByRecordedThenPublished(dated).map((video) => video.id), ['fillin', 'katahdin']);
});

test('a failing YouTube API falls back to publish dates', async () => {
  const dated = await attachRecordingDates([fillIn, katahdin], 'key', async () => {
    throw new Error('offline');
  });

  assert.deepEqual(sortByRecordedThenPublished(dated).map((video) => video.id), ['fillin', 'katahdin']);
});

test('recording dates are requested in batches of 50 and cached', async () => {
  const calls = [];
  const videos = Array.from({ length: 60 }, (_, index) => ({ id: `v${index}`, published: '2026-03-01T00:00:00Z' }));
  const fetcher = apiReturning({ items: [] }, calls);

  await attachRecordingDates(videos, 'key', fetcher, 1_000);
  await attachRecordingDates(videos, 'key', fetcher, 2_000);

  assert.equal(calls.length, 2);
  assert.match(calls[0], /part=recordingDetails/);
  assert.equal(new URL(calls[0]).searchParams.get('id').split(',').length, 50);
});

test('unparseable recording dates are ignored', () => {
  const dates = parseRecordingDates({ items: [{ id: 'a', recordingDetails: { recordingDate: 'soon' } }] });
  assert.equal(dates.get('a'), '');
});

test('after a failed lookup the API is not called again for five minutes', async () => {
  let calls = 0;
  const failing = async () => {
    calls += 1;
    return { ok: false, json: async () => ({}) };
  };

  await attachRecordingDates([fillIn], 'key', failing, 0);
  await attachRecordingDates([fillIn], 'key', failing, 60_000);
  assert.equal(calls, 1);

  await attachRecordingDates([fillIn], 'key', failing, 6 * 60_000);
  assert.equal(calls, 2);
});

test('the lookup is aborted if YouTube hangs', async () => {
  let signal;
  await attachRecordingDates([fillIn], 'key', async (_url, init) => {
    signal = init?.signal;
    return { ok: true, json: async () => ({ items: [] }) };
  });
  assert.ok(signal instanceof AbortSignal);
});
