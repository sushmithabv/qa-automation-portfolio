import { test, expect } from '@playwright/test';

/**
 * REST API tests against the public JSONPlaceholder test API.
 * Write requests (POST/PUT/DELETE) are simulated by the service and not stored,
 * so the tests check the response contract, not persistence.
 */
interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const expectPostShape = (post: Post) => {
  expect(post).toEqual(
    expect.objectContaining({
      userId: expect.any(Number),
      id: expect.any(Number),
      title: expect.any(String),
      body: expect.any(String),
    }),
  );
};

test.describe('Posts API', () => {
  test('GET /posts/1 returns one post with the expected fields @smoke', async ({ request }) => {
    const response = await request.get('/posts/1');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    const post: Post = await response.json();
    expectPostShape(post);
    expect(post.id).toBe(1);
  });

  // Data-driven: the filter must return only posts of the requested user
  for (const userId of [1, 2, 3]) {
    test(`GET /posts?userId=${userId} returns only that user's posts`, async ({ request }) => {
      const response = await request.get('/posts', { params: { userId } });

      expect(response.status()).toBe(200);
      const posts: Post[] = await response.json();
      expect(posts.length).toBeGreaterThan(0);
      for (const post of posts) {
        expect(post.userId).toBe(userId);
      }
    });
  }

  test('POST /posts creates a post and echoes the sent data', async ({ request }) => {
    const newPost = { title: 'Regression suite ready', body: 'All smoke tests passed.', userId: 1 };

    const response = await request.post('/posts', { data: newPost });

    expect(response.status()).toBe(201);
    const created: Post = await response.json();
    expect(created).toMatchObject(newPost);
    expect(created.id).toEqual(expect.any(Number));
  });

  test('PUT /posts/1 replaces the post', async ({ request }) => {
    const update = { id: 1, title: 'Updated title', body: 'Updated body', userId: 1 };

    const response = await request.put('/posts/1', { data: update });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject(update);
  });

  test('DELETE /posts/1 succeeds', async ({ request }) => {
    const response = await request.delete('/posts/1');

    expect(response.status()).toBe(200);
  });

  test('GET /posts/9999 returns 404 for a post that does not exist', async ({ request }) => {
    const response = await request.get('/posts/9999');

    expect(response.status()).toBe(404);
  });
});
