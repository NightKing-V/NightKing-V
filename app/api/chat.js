export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.DIFY_API_KEY;
  const apiUrl = (process.env.DIFY_API_URL || 'https://api.dify.ai/v1').replace(/\/$/, '');

  if (!apiKey) {
    return res.status(500).json({ error: 'DIFY_API_KEY is not configured on the server.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { query, conversation_id = '', user = 'portfolio-visitor', inputs = {} } = body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Missing required "query" field.' });
    }

    const upstream = await fetch(`${apiUrl}/chat-messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs,
        query,
        response_mode: 'streaming',
        conversation_id,
        user,
      }),
    });

    if (!upstream.ok) {
      const errorText = await upstream.text();
      return res.status(upstream.status).json({ error: errorText || 'Dify API request failed' });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(decoder.decode(value, { stream: true }));
    }

    res.end();
  } catch (err) {
    console.error('Dify proxy error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to reach Anita AI backend.' });
    } else {
      res.end();
    }
  }
}
