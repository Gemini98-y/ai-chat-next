import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const stream = new ReadableStream({
      async start(controller) {
        const reply = `我是你的AI助手～
你现在做的项目是：
- React + Next.js
- 流式输出
- 可直接用于面试！
`;
        const arr = reply.split('');
        for (const c of arr) {
          controller.enqueue(new TextEncoder().encode(c));
          await new Promise(r => setTimeout(r, 20));
        }
        controller.close();
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  } catch (err) {
    return NextResponse.json({ error: '出错' }, { status: 500 });
  }
}