import { NextResponse } from 'next/server';
import { Storage } from '@/lib/repositories/storage';
import { InventoryItemCreateSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    const items = await Storage.getInventory();
    return NextResponse.json(items);
  } catch (error: unknown) {
    console.error('Error in GET /api/inventory:', error);
    return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = InventoryItemCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const item = await Storage.addInventoryItem(parsed.data);
    return NextResponse.json(item, { status: 201 });
  } catch (error: unknown) {
    console.error('Error in POST /api/inventory:', error);
    return NextResponse.json({ error: 'Failed to create inventory item' }, { status: 500 });
  }
}
