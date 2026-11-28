import { NextResponse } from 'next/server';
import { Storage } from '@/lib/repositories/storage';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const customer = await Storage.getCustomerById(id);
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }
    // Also fetch customer transaction ledger
    const ledger = await Storage.getTransactions({ customerId: id });
    return NextResponse.json({ customer, ledger });
  } catch (error: unknown) {
    console.error('Error in GET /api/customers/[id]:', error);
    return NextResponse.json({ error: 'Failed to fetch customer' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const updated = await Storage.updateCustomer(id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error: unknown) {
    console.error('Error in PATCH /api/customers/[id]:', error);
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const success = await Storage.deleteCustomer(id);
    if (!success) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Error in DELETE /api/customers/[id]:', error);
    return NextResponse.json({ error: 'Failed to delete customer' }, { status: 500 });
  }
}
