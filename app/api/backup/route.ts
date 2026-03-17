import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { WeekRecord } from '@/app/lib/types';

interface BackupBody {
  weeks: WeekRecord[];
}

export async function POST(req: NextRequest) {
  try {
    const { weeks } = (await req.json()) as BackupBody;

    if (!weeks || !Array.isArray(weeks)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    const clientEmail   = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKeyRaw = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

    if (!spreadsheetId || !clientEmail || !privateKeyRaw) {
      return NextResponse.json(
        { error: 'Google Sheets credentials are not configured on the server.' },
        { status: 500 },
      );
    }

    // 改行がエスケープされている環境変数を復元
    const privateKey = privateKeyRaw.replace(/\\n/g, '\n');

    const auth = new google.auth.JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // シート「Backup」のA1にJSON文字列としてまるごと保存
    const json = JSON.stringify(weeks);

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'Backup!A1',
      valueInputOption: 'RAW',
      requestBody: {
        values: [[json]],
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Backup failed:', error);
    return NextResponse.json({ error: 'Backup failed' }, { status: 500 });
  }
}

