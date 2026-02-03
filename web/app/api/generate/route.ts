import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { prompt } = await request.json();

        if (!prompt) {
            return NextResponse.json(
                { error: 'Prompt is required' },
                { status: 400 }
            );
        }

        const authHeader = request.headers.get('Authorization');

        console.log('--- API Request Debug ---');
        console.log('Prompt:', prompt);
        console.log('Auth Header Present:', !!authHeader);
        if (authHeader) {
            console.log('Auth Header Length:', authHeader.length);
            console.log('Auth Header Start:', authHeader.substring(0, 10) + '...');
        } else {
            console.log('WARNING: No Authorization Header found');
        }

        const seed = Math.floor(Math.random() * 1000000);
        // Using the new Gen endpoint which requires the key
        const imageUrl = `https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}?seed=${seed}&width=1024&height=1024&model=flux&nologo=true`;

        // Fetch the image server-side using the key
        const imageRes = await fetch(imageUrl, {
            headers: {
                'Authorization': authHeader || '',
                'User-Agent': 'Pollinations-NextJS-Client'
            }
        });

        if (!imageRes.ok) {
            const errorText = await imageRes.text();
            console.error('Pollinations API Error:', imageRes.status, errorText);

            if (imageRes.status === 401 || imageRes.status === 403) {
                return NextResponse.json(
                    { error: 'Invalid or missing API Key. Please check settings.' },
                    { status: 401 }
                );
            }

            throw new Error(`API Error ${imageRes.status}: ${errorText}`);
        }

        // Convert the image buffer to base64 to send to client
        const arrayBuffer = await imageRes.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const contentType = imageRes.headers.get('content-type') || 'image/jpeg';
        const base64Image = `data:${contentType};base64,${buffer.toString('base64')}`;

        return NextResponse.json({ imageUrl: base64Image });
    } catch (error) {
        console.error('Error processing request:', error);
        return NextResponse.json(
            { error: 'Failed to process request' },
            { status: 500 }
        );
    }
}
