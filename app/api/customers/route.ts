import { NextResponse } from 'next/server';
import { Storage } from '@/lib/repositories/storage';
import { CustomerCreateSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    const customers = await Storage.getCustomers();
    return NextResponse.json(customers);
  } catch (error: unknown) {
    console.error('Error in GET /api/customers:', error);
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CustomerCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const customer = await Storage.addCustomer(parsed.data);
    return NextResponse.json(customer, { status: 201 });
  } catch (error: unknown) {
    console.error('Error in POST /api/customers:', error);
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}
