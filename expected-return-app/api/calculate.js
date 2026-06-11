export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const { company } = await req.json();
    if (!company) {
      return new Response(JSON.stringify({ error: '기업명을 입력해주세요' }), { status: 400 });
    }

    const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
    if (!ANTHROPIC_API_KEY) {
      return new Response(JSON.stringify({ error: 'API 키가 설정되지 않았습니다' }), { status: 500 });
    }

    const prompt = `Search Naver Finance for the Korean stock "${company}".
1. Go to https://finance.naver.com/search/searchList.naver?query=${encodeURIComponent(company)} and find the 6-digit stock code.
2. Go to https://finance.naver.com/item/coinfo.naver?code=XXXXXX and read ROE(%) and PBR(x) from the investment indicators table.

Return ONLY this JSON object (no other text):
{"success":true,"corp_name":"NAME","stock_code":"CODE","market":"코스피 or 코스닥","roe":NUMBER,"pbr":NUMBER,"data_period":"PERIOD"}

If not found: {"success":false,"reason":"REASON"}`;

    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: 'You are a financial data API. Respond with valid JSON only. No markdown, no code fences, no explanations. Your entire response must be a single JSON object.',
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text();
      return new Response(JSON.stringify({ error: `Anthropic API 오류: ${errText.slice(0, 200)}` }), { status: 500 });
    }

    const data = await anthropicRes.json();
    const raw = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    const match = raw.match(/\{[\s\S]*\}/);

    if (!match) {
      return new Response(JSON.stringify({ error: 'JSON 파싱 실패: ' + raw.slice(0, 200) }), { status: 500 });
    }

    const result = JSON.parse(match[0]);

    return new Response(JSON.stringify(result), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }
}
