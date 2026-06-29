import { NextResponse } from 'next/server';
// @ts-ignore
import midtransClient from 'midtrans-client';

export async function POST(req: Request) {
  try {
    const { order_id, total_price, customer_name } = await req.json();

    const snap = new midtransClient.Snap({
      isProduction: false,
      serverKey: process.env.MIDTRANS_SERVER_KEY,
      clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY,
    });

    const transaction = await snap.createTransaction({
      transaction_details: {
        order_id: order_id,
        // Math.round memastikan angka bulat, Math.max memastikan minimal 1000
        gross_amount: Math.max(1000, Math.round(Number(total_price))),
      },
      customer_details: { first_name: customer_name },
      enabled_payments: ["other_qris", "gopay", "shopeepay"],
    });

    return NextResponse.json({ token: transaction.token });
  } catch (error: any) {
    console.error("Midtrans Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}