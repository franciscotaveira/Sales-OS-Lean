import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = request.nextUrl;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const status = searchParams.get('status');
    const tipo = searchParams.get('tipo');
    const vendedorId = searchParams.get('vendedorId');
    const scoreMin = searchParams.get('scoreMin');
    const scoreMax = searchParams.get('scoreMax');

    const where: any = {};
    if (status) where.status = status;
    if (tipo) where.tipo = tipo;
    if (vendedorId) where.vendedorId = vendedorId;
    if (scoreMin || scoreMax) {
      where.analise = {
        path: ['score'],
        gte: scoreMin ? parseInt(scoreMin) : undefined,
        lte: scoreMax ? parseInt(scoreMax) : undefined,
      };
    }

    const [calls, total] = await Promise.all([
      prisma.call.findMany({
        where,
        orderBy: { dataHora: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { vendedor: true, lead: true },
      }),
      prisma.call.count({ where }),
    ]);

    return NextResponse.json({
      data: calls,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Erro ao buscar ligações:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { leadId, clienteNome, clienteTelefone, dataHora, duracao, tipo, status, recordingUrl, transcricao, analise, vendedorId } = body;

    if (!leadId || !clienteNome || !clienteTelefone || !dataHora || duracao === undefined || !tipo || !status) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 });
    }

    const call = await prisma.call.create({
      data: {
        leadId,
        clienteNome,
        clienteTelefone: clienteTelefone.replace(/\D/g, ''),
        dataHora: new Date(dataHora),
        duracao,
        tipo,
        status,
        recordingUrl,
        transcricao,
        analise,
        vendedorId: vendedorId || session.user.id,
      },
    });

    return NextResponse.json(call, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar ligação:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}