const PRODUCT = "PRODUCT_ID";
const COOKIE = "better-auth.session_token=YOUR_BETTER_AUTH_TOKEN";

const race = async () => {
    const out = (ref: string) => fetch(`${process.env.APP_URL}/api/v1/stock/stockout`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: COOKIE },
        body: JSON.stringify({ product: PRODUCT, quantity: 60, reason: "DEMAND", referenceNumber: ref }),
      }).then(async (r) => console.log(r.status, await r.text()));
    
    await Promise.all([out("RACE-1"), out("RACE-2")]);
}

race();