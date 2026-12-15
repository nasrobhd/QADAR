"""Private subprocess adapter. stdin is approved text only; errors are redacted."""
import json, os, sys
from google import genai
from google.genai import types

def main():
    data = json.load(sys.stdin)
    wire = []
    capture = sys.argv[1:] == ['--synthetic-wire-check']
    def inspect_request(request):
        if request.method != 'POST':
            return
        body = request.content.decode('utf-8')
        if request.url.host != 'generativelanguage.googleapis.com' or 'Synthetic test.' not in body:
            raise ValueError('SYNTHETIC_CAPTURE_ONLY')
        if 'smoke.person@example.test' in body or os.environ['GEMINI_API_KEY'] in body:
            raise ValueError('WIRE_LEAK_BLOCKED')
        wire.append(json.loads(body))  # Body only, never authorization headers or URL query.
    options = types.HttpOptions(timeout=40000, retry_options=types.HttpRetryOptions(attempts=1),
        client_args={'event_hooks': {'request': [inspect_request]}} if capture else None)
    with genai.Client(api_key=os.environ.get('GEMINI_API_KEY'), http_options=options) as client:
        if data['operation'] == 'models':
            names = [m.name.removeprefix('models/') for m in client.models.list()
                     if 'generateContent' in (m.supported_actions or []) and 'gemini' in m.name]
            return {'models': names}
        response = client.models.generate_content(model=data['model'], contents=data['contents'],
            config=types.GenerateContentConfig(**data['config']))
        if not response.text:
            return {'error': 'PROVIDER_EMPTY_RESPONSE'}
        if capture and len(wire) != 1:
            raise ValueError('WIRE_CAPTURE_FAILED')
        return {'text': response.text, **({'wire': wire[0]} if capture else {})}

try:
    result = main()
except Exception as exc:
    code = getattr(exc, 'code', None)
    result = {'error': {400:'PROVIDER_INVALID_REQUEST',401:'PROVIDER_INVALID_KEY',403:'PROVIDER_ACCESS_DENIED',404:'MODEL_UNAVAILABLE',429:'PROVIDER_QUOTA'}.get(code, 'PROVIDER_UNAVAILABLE')}
sys.stdout.write(json.dumps(result, ensure_ascii=True))
