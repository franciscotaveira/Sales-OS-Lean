import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import crypto from 'crypto';

const VERIFY_TOKEN = process.env.META_WEBHOOK_VERIFY_TOKEN || 'sales_os_lean_verify_token_2026';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');
  
  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verificado com sucesso');
    return new NextResponse(challenge, { status: 200 });
  }
  
  console.log('Falha na verificação do webhook');
  return new NextResponse('Forbidden', { status: 403 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const signature = headers().get('x-hub-signature-256');
    
    // Verify signature (optional but recommended)
    if (signature && process.env.META_APP_SECRET) {
      const expectedSignature = 'sha256=' + crypto
        .createHmac('sha256', process.env.META_APP_SECRET)
        .update(JSON.stringify(body))
        .digest('hex');
      
      if (signature !== expectedSignature) {
        console.warn('Assinatura do webhook inválida');
        return new NextResponse('Invalid signature', { status: 401 });
      }
    }
    
    // Process webhook entry
    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          if (change.field === 'messages') {
            await processMessageChange(change.value);
          }
        }
      }
    }
    
    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('Erro ao processar webhook:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

async function processMessageChange(value: any) {
  const { metadata, contacts, messages, statuses } = value;
  
  // Process incoming messages
  if (messages) {
    for (const message of messages) {
      console.log('Mensagem recebida:', {
        id: message.id,
        from: message.from,
        type: message.type,
        timestamp: message.timestamp,
      });
      
      // Here you would:
      // 1. Find or create lead in CRM
      // 2. Store message in database
      // 3. Trigger Meta Business Agent if configured
      // 4. Send webhook to Make/n8n for automation
    }
  }
  
  // Process message statuses
  if (statuses) {
    for (const status of statuses) {
      console.log('Status da mensagem:', {
        id: status.id,
        status: status.status,
        timestamp: status.timestamp,
      });
      
      // Update message status in database
    }
  }
  
  // In production, forward to your automation layer (Make/n8n)
  // await forwardToAutomation(value);
}

// async function forwardToAutomation(data: any) {
//   const webhookUrl = process.env.AUTOMATION_WEBHOOK_URL;
//   if (webhookUrl) {
//     await fetch(webhookUrl, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(data),
//     });
//   }
// }