import { google } from "googleapis";

export async function handler(event, context) {
  try {
    const body = JSON.parse(event.body); 
    const { id, column, value } = body;

    const sheetId = process.env.SHEET_ID;
    const key = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT);

    const auth = new google.auth.GoogleAuth({
      credentials: key,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"]
    });
    const client = await auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: client });

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Bosses!A2:A"
    });
    const ids = res.data.values.map(r => r[0]);
    const rowIndex = ids.indexOf(id);
    if(rowIndex === -1) return { statusCode: 404, body: JSON.stringify({ error: "ID not found" }) };

    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `Bosses!${column}${rowIndex+2}`,
      valueInputOption: "RAW",
      requestBody: { values: [[value]] }
    });

    return { statusCode: 200, body: JSON.stringify({ success:true }) };
  } catch(err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
