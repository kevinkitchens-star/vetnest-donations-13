export default async function handler(req, res) {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_SECRET_KEY;
  const auth = Buffer.from(`${clientId}:${secret}`).toString("base64");

  try {
    const tokenResponse = await fetch("https://api.paypal.com/v1/oauth2/token", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: "grant_type=client_credentials"
    });

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    const transactionsResponse = await fetch(
      "https://api.paypal.com/v1/reporting/transactions?start_date=2024-07-01T00:00:00-0700&end_date=2024-08-03T23:59:59-0700&transaction_status=S",
      {
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        }
      }
    );

    const transactionsData = await transactionsResponse.json();
    let total = 0;
    if (transactionsData?.transaction_details) {
      transactionsData.transaction_details.forEach(t => {
        total += parseFloat(t.transaction_info.transaction_amount.value);
      });
    }

    res.status(200).json({ totalRaised: total.toFixed(2) });
  } catch (error) {
    res.status(500).json({ error: "Unable to fetch donation total" });
  }
}
