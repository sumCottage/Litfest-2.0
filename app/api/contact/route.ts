import { enquiryCategories } from '@/lib/diaryContact';

function failure(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

export async function POST(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return failure(415, 'Expected a JSON submission.');
  }

  const body = await request.json().catch(() => null);
  const field = (key: string) => typeof body?.[key] === 'string' ? body[key].trim() : '';
  const name = field('name');
  const email = field('email');
  const message = field('message');
  const category = enquiryCategories.find((topic) => topic === field('category'));

  if (!name || /[\r\n]/.test(name) || !message || !category ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return failure(400, 'Please check your name, email, topic and message.');
  }

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (!accessKey) return failure(503, 'Diary delivery is not configured yet.');

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `[LitFest Diary] ${category} — ${name}`,
        from_name: 'LitFest Tom Riddle Diary',
        name, email, category, message,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 403) {
      return failure(502, 'The email provider rejected server delivery. Please contact the organizers.');
    }
    if (response.ok && (await response.json())?.success === true) {
      return Response.json({ success: true });
    }
  } catch {
    // Keep provider errors and credentials on the server.
  }

  return failure(502, 'Your message could not be sent. Please try again shortly.');
}
