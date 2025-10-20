import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { 
  createTransaction, 
  getTransaction, 
  getTransactionByTransactionId,
  updateTransactionStatus,
  updateTransactionNotificationSent
} from "./db";
import { createParadiseTransaction, sendWhatsAppNotification } from "./paradise";
import { nanoid } from "nanoid";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  transactions: router({
    create: publicProcedure
      .input(z.object({
        packageId: z.string(),
        packageName: z.string(),
        amount: z.number(),
        customerName: z.string(),
        customerEmail: z.string().email(),
        customerPhone: z.string(),
        customerDocument: z.string(),
      }))
      .mutation(async ({ input }) => {
        const transactionId = nanoid();
        const reference = `REF-${Date.now()}`;

        // Criar transação na API Paradise
        const paradiseResponse = await createParadiseTransaction({
          amount: Math.round(input.amount * 100), // Converter para centavos
          description: `Regedit ${input.packageName}`,
          reference,
          productHash: "prod_0ebb6d09d1e81a1a",
          customer: {
            name: input.customerName,
            email: input.customerEmail,
            phone: input.customerPhone,
            document: input.customerDocument,
          },
          tracking: {
            utm_source: "website",
            utm_medium: "checkout",
            utm_campaign: "regedit_sales",
          },
        });

        // Salvar transação no banco de dados
        const transaction = await createTransaction({
          id: transactionId,
          transactionId: paradiseResponse.data.transaction_id,
          packageId: input.packageId,
          packageName: input.packageName,
          amount: input.amount,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          customerDocument: input.customerDocument,
          pixQrCode: paradiseResponse.data.pix_qr_code,
          status: "pending",
          notificationSent: "no",
          expiresAt: paradiseResponse.data.expires_at ? new Date(paradiseResponse.data.expires_at) : new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        return {
          transactionId: transaction.id,
          pixQrCode: paradiseResponse.data.pix_qr_code,
          amount: input.amount,
          expiresAt: transaction.expiresAt,
        };
      }),

    get: publicProcedure
      .input(z.object({
        transactionId: z.string(),
      }))
      .query(async ({ input }) => {
        const transaction = await getTransaction(input.transactionId);
        return transaction;
      }),

    updateStatus: publicProcedure
      .input(z.object({
        transactionId: z.string(),
        status: z.enum(["pending", "paid", "expired", "cancelled"]),
      }))
      .mutation(async ({ input }) => {
        await updateTransactionStatus(input.transactionId, input.status);

        // Se o status for "paid", enviar notificação WhatsApp
        if (input.status === "paid") {
          const transaction = await getTransaction(input.transactionId);
          if (transaction && transaction.notificationSent === "no") {
            const message = `🎉 *NOVA COMPRA APROVADA!*\n\n` +
              `📦 Pacote: ${transaction.packageName}\n` +
              `💰 Valor: R$ ${transaction.amount.toFixed(2).replace('.', ',')}\n` +
              `👤 Cliente: ${transaction.customerName}\n` +
              `📧 Email: ${transaction.customerEmail}\n` +
              `📱 Telefone: ${transaction.customerPhone}\n` +
              `🆔 Transação: ${transaction.transactionId}\n\n` +
              `Comprovante anexado.`;

            const sent = await sendWhatsAppNotification("+5511951384326", message);
            
            if (sent) {
              await updateTransactionNotificationSent(input.transactionId);
            }
          }
        }

        return { success: true };
      }),

    // Webhook para receber notificações da Paradise
    webhook: publicProcedure
      .input(z.object({
        transaction_id: z.string(),
        status: z.string(),
        amount: z.number().optional(),
        reference: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const transaction = await getTransactionByTransactionId(input.transaction_id);
        
        if (!transaction) {
          throw new Error("Transaction not found");
        }

        // Mapear status da Paradise para nosso status
        let status: "pending" | "paid" | "expired" | "cancelled" = "pending";
        if (input.status === "paid" || input.status === "approved") {
          status = "paid";
        } else if (input.status === "expired") {
          status = "expired";
        } else if (input.status === "cancelled") {
          status = "cancelled";
        }

        await updateTransactionStatus(transaction.id, status);

        // Se o status for "paid", enviar notificação WhatsApp
        if (status === "paid" && transaction.notificationSent === "no") {
          const message = `🎉 *NOVA COMPRA APROVADA!*\n\n` +
            `📦 Pacote: ${transaction.packageName}\n` +
            `💰 Valor: R$ ${transaction.amount.toFixed(2).replace('.', ',')}\n` +
            `👤 Cliente: ${transaction.customerName}\n` +
            `📧 Email: ${transaction.customerEmail}\n` +
            `📱 Telefone: ${transaction.customerPhone}\n` +
            `🆔 Transação: ${transaction.transactionId}\n\n` +
            `Comprovante anexado.`;

          const sent = await sendWhatsAppNotification("+5511951384326", message);
          
          if (sent) {
            await updateTransactionNotificationSent(transaction.id);
          }
        }

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

