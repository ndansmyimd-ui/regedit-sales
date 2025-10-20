import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Copy, Loader2, QrCode } from "lucide-react";
import { useEffect, useState } from "react";
import QRCodeLib from "qrcode";
import { toast } from "sonner";

interface Package {
  id: string;
  name: string;
  price: number;
}

interface PixModalProps {
  isOpen: boolean;
  onClose: () => void;
  package: Package | null;
}

export function PixModal({ isOpen, onClose, package: pkg }: PixModalProps) {
  const [pixQrCode, setPixQrCode] = useState("");
  const [qrCodeImage, setQrCodeImage] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [pixGenerated, setPixGenerated] = useState(false);

  const [createTransactionState, setCreateTransactionState] = useState({
    isPending: false,
    error: null,
  });
    onSuccess: async (data) => {
      setPixQrCode(data.pixQrCode);
      setTransactionId(data.transactionId);
      
      // Gerar imagem do QR Code
      try {
        const qrImage = await QRCodeLib.toDataURL(data.pixQrCode, {
          width: 300,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
        });
        setQrCodeImage(qrImage);
      } catch (error) {
        console.error("Erro ao gerar QR Code:", error);
      }
      
      setPixGenerated(true);
      toast.success("PIX gerado com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao gerar PIX: " + error.message);
    },
  });

  const handleGeneratePix = () => {
    if (!pkg) return;

    setCreateTransactionState({ ...createTransactionState, isPending: true });

    try {
      const response = await fetch("/api/create-pix-transaction", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          packageId: pkg.id,
          packageName: pkg.name,
          amount: pkg.price,
          customerName: "Cliente",
          customerEmail: "cliente@email.com",
          customerPhone: "11999999999",
          customerDocument: "00000000000",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao criar transação PIX");
      }

      setPixQrCode(data.pixQrCode);
      setTransactionId(data.transactionId);

      // Gerar imagem do QR Code
      try {
        const qrImage = await QRCodeLib.toDataURL(data.pixQrCode, {
          width: 300,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
        });
        setQrCodeImage(qrImage);
      } catch (error) {
        console.error("Erro ao gerar QR Code:", error);
      }

      setPixGenerated(true);
      toast.success("PIX gerado com sucesso!");
    } catch (error: any) {
      toast.error("Erro ao gerar PIX: " + error.message);
      setCreateTransactionState({ ...createTransactionState, error: error });
    } finally {
      setCreateTransactionState({ ...createTransactionState, isPending: false });
    }

  };

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(pixQrCode);
      toast.success("Código PIX copiado!");
    } catch (error) {
      toast.error("Erro ao copiar código PIX");
    }
  };

  const handleClose = () => {
    setPixQrCode("");
    setQrCodeImage("");
    setTransactionId("");
    setPixGenerated(false);
    onClose();
  };

  // Polling para verificar status do pagamento
  const [transactionStatus, setTransactionStatus] = useState<"pending" | "paid" | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!!transactionId && pixGenerated) {
      interval = setInterval(async () => {
        try {
          const response = await fetch("/api/check-pix-transaction", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ transactionId }),
          });
          const data = await response.json();
          if (response.ok && data.status === "paid") {
            setTransactionStatus("paid");
            clearInterval(interval);
          }
        } catch (error) {
          console.error("Erro ao verificar status da transação:", error);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [transactionId, pixGenerated]);

  useEffect(() => {
    if (transactionStatus === "paid") {
      toast.success("Pagamento confirmado! Obrigado pela compra.");
      setTimeout(() => {
        handleClose();
      }, 3000);
    }
  }, [transactionStatus]);

  if (!pkg) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] glass-card border-primary/30">
        {!pixGenerated ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl gradient-orange bg-clip-text text-transparent">
                Finalizar Compra - {pkg.name}
              </DialogTitle>
              <DialogDescription>
                Clique no botão abaixo para gerar o PIX de pagamento
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="glass-effect rounded-lg p-6 text-center">
                <p className="text-sm text-gray-300 mb-2">
                  <strong>Pacote:</strong> {pkg.name}
                </p>
                <p className="text-3xl font-bold text-white mb-4">
                  R$ {pkg.price.toFixed(2).replace('.', ',')}
                </p>
                <Button
                  onClick={handleGeneratePix}
                  className="w-full gradient-orange hover:opacity-90 text-white font-bold py-6 text-lg"
                  disabled={createTransactionState.isPending}
                >
                  {createTransactionState.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Gerando PIX...
                    </>
                  ) : (
                    <>
                      <QrCode className="mr-2 h-5 w-5" />
                      GERAR PIX
                    </>
                  )}
                </Button>
              </div>
              <div className="glass-effect rounded-lg p-4">
                <p className="text-xs text-gray-400 mb-2">
                  <strong>Instruções:</strong>
                </p>
                <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                  <li>Clique em "Gerar PIX"</li>
                  <li>Escaneie o QR Code ou copie o código</li>
                  <li>Abra o app do seu banco</li>
                  <li>Escolha a opção PIX</li>
                  <li>Cole o código ou escaneie o QR Code</li>
                  <li>Confirme o pagamento</li>
                </ul>
              </div>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl gradient-orange bg-clip-text text-transparent">
                Pague com PIX
              </DialogTitle>
              <DialogDescription>
                Escaneie o QR Code ou copie o código PIX abaixo
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {transaction?.status === "paid" ? (
              {transactionStatus === "paid" ? (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">✅</div>
                  <h3 className="text-2xl font-bold text-green-500 mb-2">
                    Pagamento Confirmado!
                  </h3>
                  <p className="text-gray-300">
                    Obrigado pela sua compra. Você receberá as instruções por email.
                  </p>
                </div>
              ) : (
              ) : (
                <>
                  <div className="flex justify-center">
                    {qrCodeImage && (
                      <img src={qrCodeImage} alt="QR Code PIX" className="rounded-lg" />
                    )}
                  </div>
                  <div className="grid gap-2">
                    <Label>Código PIX (Copia e Cola)</Label>
                    <div className="flex gap-2">
                      <Input
                        value={pixQrCode}
                        readOnly
                        className="font-mono text-xs"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleCopyPix}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="glass-effect rounded-lg p-4">
                    <p className="text-sm text-gray-300 mb-2">
                      <strong>Instruções:</strong>
                    </p>
                    <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                      <li>Abra o app do seu banco</li>
                      <li>Escolha a opção PIX</li>
                      <li>Escaneie o QR Code ou cole o código</li>
                      <li>Confirme o pagamento</li>
                      <li>Aguarde a confirmação (pode levar alguns segundos)</li>
                    </ul>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-400">
                      Aguardando pagamento... ⏳
                    </p>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

