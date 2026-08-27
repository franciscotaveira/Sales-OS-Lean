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
    const stage = searchParams.get('stage');
    const origin = searchParams.get('origin');
    const search = searchParams.get('search');

    const where: any = {};
    if (stage) where.etapa = stage;
    if (origin) where.origem = origin;
    if (search) {
      where.OR = [
        { nome: { contains: search, mode: 'insensitive' } },
        { telefone: { contains: search } },
      ];
    }

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: { ultimaInteracao: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { vendedor: true },
      }),
      prisma.lead.count({ where }),
    ]);

    return NextResponse.json({
      data: leads,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Erro ao buscar leads:', error);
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
    const { nome, telefone, origem, etapa, servico, dataAgendamento, valor, vendedorId, proximaAcao, tags } = body;

    if (!nome || !telefone || !origem) {
      return NextResponse.json({ error: 'Nome, telefone e origem são obrigatórios' }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        nome,
        telefone: telefone.replace(/\D/g, ''),
        origem,
        etapa: etapa || 'NOVO',
        servico: servico || 'NAO_DEFINIDO',
        dataAgendamento: dataAgendamento ? new Date(dataAgendamento) : null,
        valor: valor ? Math.round(valor * 100) : null,
        vendedorId: vendedorId || session.user.id,
        proximaAcao,
        tags: tags || [],
      },
    });

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar lead:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}