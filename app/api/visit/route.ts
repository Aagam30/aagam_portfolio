import {sourceLabel, visitSource} from '../../../lib/visitSource';

const origin = 'https://aagamportfolio.vercel.app';

export async function POST(request: Request) {
  const headers = request.headers;
  if (headers.get('origin') !== origin || headers.get('sec-fetch-site') !== 'same-origin') {
    return new Response(null, {status: 403});
  }
  if (headers.get('content-type') !== 'application/json' || Number(headers.get('content-length')) > 160) {
    return new Response(null, {status: 400});
  }
  const body = await request.text();
  if (body.length > 160) return new Response(null, {status: 400});
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return new Response(null, {status: 400});
  }
  if (data?.event !== 'visit' && data?.event !== 'resume') return new Response(null, {status: 400});

  const url = process.env.VISIT_MAIL_WEBHOOK;
  if (!url) return new Response(null, {status: 503});
  const source = visitSource(data.source);
  try {
    const result = await fetch(url, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({event: data.event, source: sourceLabel(source)}),
      signal: AbortSignal.timeout(10000)
    });
    if (result.ok) {
      const status = await result.text();
      if (status === 'sent') return new Response(null, {status: 204});
      if (status === 'limited') return new Response(null, {status: 429});
    }
  } catch {
    // Keep the mail endpoint and provider errors out of the public response.
  }
  return new Response(null, {status: 502});
}
