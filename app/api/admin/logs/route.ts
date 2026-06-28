import { NextResponse } from 'next/server';
import { readLogContents, getLogFilePath, getLogEntryCount } from '@/db/logger';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdmin();
  if (auth instanceof NextResponse) return auth;

  const contents = await readLogContents();
  const filename = `has-art-skill-logs-${new Date().toISOString().slice(0, 10)}.log`;
  return new NextResponse(contents || 'No log entries yet.\n', {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

export async function HEAD() {
  const auth = await requireAdmin();
  if (auth instanceof NextResponse) return auth;
  const count = await getLogEntryCount();
  return NextResponse.json({ logFile: getLogFilePath(), entryCount: count });
}
