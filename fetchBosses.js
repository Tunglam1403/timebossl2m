import { google } from "googleapis";

export async function handler(event, context) {
  try {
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
      range: "Bosses!A2:F" // A=id, B=name, C=location, D=img, E=resetMinutes, F=chance, G=death
    });

    const rows = res.data.values || [];
    const bosses = rows.map(r => ({
      id: r[0],
      name: r[1],
      location: r[2],
      img: r[3],
      resetMinutes: Number(r[4] || 480),
      chance: Number(r[5] || 100),
      death: r[6] || "",
    }));

    return { statusCode: 200, body: JSON.stringify(bosses) };
  } catch(err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
