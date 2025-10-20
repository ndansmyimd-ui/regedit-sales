import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createParadiseTransaction } from '../server/paradise';

export default async function (request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { packageId, packageName, amount, customerName, customerEmail, customerPhone, customerDocument } = request.body;

    if (!packageId || !packageName || !amount || !customerName || !customerEmail || !customerPhone || !customerDocument) {
      return response.status(400).json({ error: 'Missing required fields' });
    }

    const transactionRequest = {
      amount,
      description: `Compra do pacote ${packageName}`,
      reference: `package-${packageId}`,
      productHash: "prod_0ebb6d09d1e81a1a", // Hardcoded for now, should be dynamic or from env
      customer: {
        name: customerName,
        email: customerEmail,
        document: customerDocument,
        phone: customerPhone,
      },
      // postback_url: "YOUR_POSTBACK_URL_HERE", // Optional: Add your postback URL
    };

    const paradiseResponse = await createParadiseTransaction(transactionRequest);

    if (paradiseResponse.status === "success") {
      return response.status(200).json({
        pixQrCode: paradiseResponse.data.pix_qr_code,
        transactionId: paradiseResponse.data.transaction_id,
      });
    } else {
      return response.status(500).json({ error: 'Failed to create PIX transaction with Paradise API' });
    }
  } catch (error: any) {
    console.error('Error creating PIX transaction:', error.message);
    return response.status(500).json({ error: error.message });
  }
}

