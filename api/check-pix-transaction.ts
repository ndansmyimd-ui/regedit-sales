import type { VercelRequest, VercelResponse } from '@vercel/node';
import { checkParadiseTransaction } from '../server/paradise';

export default async function (request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { transactionId } = request.body;

    if (!transactionId) {
      return response.status(400).json({ error: 'Missing transactionId' });
    }

    const paradiseResponse = await checkParadiseTransaction(transactionId);

    if (paradiseResponse.status === 'success') {
      return response.status(200).json({
        status: paradiseResponse.data.status,
      });
    } else {
      return response.status(500).json({ error: 'Failed to check PIX transaction status with Paradise API' });
    }
  } catch (error: any) {
    console.error('Error checking PIX transaction status:', error.message);
    return response.status(500).json({ error: error.message });
  }
}

