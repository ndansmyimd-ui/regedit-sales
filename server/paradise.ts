/**
 * Integração com API Paradise para geração de PIX
 */

interface ParadiseCustomer {
  name: string;
  email: string;
  document: string;
  phone: string;
}

interface ParadiseTracking {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

interface ParadiseTransactionRequest {
  amount: number;
  description: string;
  reference: string;
  productHash: string;
  customer: ParadiseCustomer;
  tracking?: ParadiseTracking;
  postback_url?: string;
}

interface ParadiseTransactionResponse {
  status: string;
  data: {
    transaction_id: string;
    pix_qr_code: string;
    qr_code_base64?: string;
    amount: number;
    expires_at?: string;
  };
}

const PARADISE_API_KEY = "sk_b8b2362aaee1123db6977a01afb27cac22ef2b60628b6175dc61f82ff2d4e757";
const PARADISE_API_URL = "https://multi.paradisepags.com/api/v1/transaction.php";

export async function createParadiseTransaction(
  request: ParadiseTransactionRequest
): Promise<ParadiseTransactionResponse> {
  try {
    const response = await fetch(PARADISE_API_URL, {
      method: "POST",
      headers: {
        "X-API-Key": PARADISE_API_KEY,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Paradise API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    // Verificar se a resposta contém os dados necessários
    if (!data || !data.qr_code) {
      throw new Error("Resposta inválida da API Paradise");
    }

    // Formatar resposta para o padrão esperado
    return {
      status: "success",
      data: {
        transaction_id: data.transaction_id,
        pix_qr_code: data.qr_code,
        qr_code_base64: data.qr_code_base64,
        amount: data.amount,
        expires_at: data.expires_at
      }
    };
  } catch (error) {
    console.error("Erro ao criar transação Paradise:", error);
    throw error;
  }
}

export async function sendWhatsAppNotification(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    // Aqui você pode integrar com uma API de WhatsApp como Twilio, WhatsApp Business API, etc.
    // Por enquanto, vamos apenas logar a mensagem
    console.log(`[WhatsApp] Enviando para ${phoneNumber}: ${message}`);
    
    // TODO: Implementar integração real com API de WhatsApp
    // Exemplo com Twilio:
    // const response = await fetch('https://api.twilio.com/2010-04-01/Accounts/YOUR_ACCOUNT_SID/Messages.json', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': 'Basic ' + Buffer.from('YOUR_ACCOUNT_SID:YOUR_AUTH_TOKEN').toString('base64'),
    //     'Content-Type': 'application/x-www-form-urlencoded'
    //   },
    //   body: new URLSearchParams({
    //     From: 'whatsapp:+14155238886',
    //     To: `whatsapp:${phoneNumber}`,
    //     Body: message
    //   })
    // });
    
    return true;
  } catch (error) {
    console.error("Erro ao enviar notificação WhatsApp:", error);
    return false;
  }
}

interface ParadiseCheckTransactionResponse {
  status: string;
  data: {
    transaction_id: string;
    status: string;
    amount: number;
  };
}

export async function checkParadiseTransaction(
  transactionId: string
): Promise<ParadiseCheckTransactionResponse> {
  try {
    const response = await fetch(`${PARADISE_API_URL}?transaction_id=${transactionId}&api_key=${PARADISE_API_KEY}`, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Paradise API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    if (!data || !data.transaction_id || !data.status) {
      throw new Error("Resposta inválida da API Paradise para verificação de transação");
    }

    return {
      status: "success",
      data: {
        transaction_id: data.transaction_id,
        status: data.status,
        amount: data.amount,
      }
    };
  } catch (error) {
    console.error("Erro ao verificar transação Paradise:", error);
    throw error;
  }
}

