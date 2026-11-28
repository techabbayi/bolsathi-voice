import { NextResponse } from 'next/server';
import { Storage } from '@/lib/repositories/storage';
import { SettingsUpdateSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    const profile = await Storage.getBusiness();
    return NextResponse.json(profile);
  } catch (error: unknown) {
    console.error('Error in GET /api/settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = SettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const updated = await Storage.updateBusiness(parsed.data);
    return NextResponse.json(updated);
  } catch (error: unknown) {
    console.error('Error in PATCH /api/settings:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
