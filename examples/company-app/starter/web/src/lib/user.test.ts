import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { api } from './api';
import { userId } from './user';

describe('userId', () => {
  it('stays the same for this browser', () => {
    const id = userId();

    expect(id).toMatch(/^[0-9a-f]{32}$/);
    expect(userId()).toBe(id);
    expect(localStorage.getItem('company.userId')).toBe(id);
  });

  it('is sent as X-User-Id on every API call', async () => {
    let sent: string | null = null;
    server.use(
      http.get('/api/employees', ({ request }) => {
        sent = request.headers.get('X-User-Id');
        return HttpResponse.json([]);
      }),
    );

    await api('/api/employees');

    expect(sent).toBe(userId());
  });
});
