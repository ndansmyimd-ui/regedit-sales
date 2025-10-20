import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { useState } from "react";
import { PixModal } from "@/components/PixModal";

interface Package {
  id: string;
  name: string;
  price: number;
  image: string;
  features: string[];
}

const packages: Package[] = [
  {
    id: "basic",
    name: "BASIC",
    price: 19.90,
    image: "/basic.png",
    features: [
      "AUXÍLIO",
      "MELHORA DE SENSI",
      "MIRA MAIS LEVE",
      "PAINEL",
      "ANTI BAN"
    ]
  },
  {
    id: "aux",
    name: "AUX",
    price: 34.90,
    image: "/aux.png",
    features: [
      "FOV",
      "AIMBOT",
      "AUXÍLIO",
      "MELHORA DE SENSI",
      "MIRA MAIS LEVE",
      "PAINEL",
      "ANTI BAN"
    ]
  },
  {
    id: "byt",
    name: "BYT",
    price: 79.90,
    image: "/byt.png",
    features: [
      "AUXÍLIO",
      "MELHORA SENSI",
      "AIMBOT",
      "MIRA MAIS LEVE",
      "PAINEL COM MAIS FUNÇÕES",
      "ANTI BAN",
      "MODO STREAMER",
      "BYPASS"
    ]
  }
];

export default function Home() {
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handlePurchase = (pkg: Package) => {
    setSelectedPackage(pkg);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Vídeo de fundo em loop */}
      <div className="fixed inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-30"
        >
          <source src="/video-demo.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80"></div>
      </div>

      {/* Conteúdo principal */}
      <div className="relative z-10">
        {/* Header */}
        <header className="container py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src="/logo.jpg" 
                alt="GOAT Vendas" 
                className="w-16 h-16 rounded-full border-2 border-primary"
              />
              <div>
                <h1 className="text-2xl font-bold text-white text-glow">GOAT VENDAS</h1>
                <p className="text-sm text-gray-300">Regedit Standoff 2</p>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container py-12 text-center">
          <div className="glass-effect rounded-2xl p-8 max-w-4xl mx-auto">
            <h2 className="text-5xl font-bold text-white mb-4 text-glow">
              REGEDIT STANDOFF 2
            </h2>
            <p className="text-xl text-gray-200 mb-6">
              Melhore seu desempenho com nossos pacotes exclusivos
            </p>
            <div className="flex flex-col gap-2 text-left max-w-2xl mx-auto glass-card rounded-xl p-6">
              <div className="flex items-center gap-2 text-primary">
                <Check className="w-5 h-5" />
                <span className="font-semibold">KEY PERMANENTE</span>
              </div>
              <div className="flex items-center gap-2 text-primary">
                <Check className="w-5 h-5" />
                <span className="font-semibold">ATUALIZAÇÕES FEITAS POR SERVIDOR EM NUVEM AUTOMATICAMENTE</span>
              </div>
            </div>
          </div>
        </section>

        {/* Pacotes */}
        <section className="container py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {packages.map((pkg) => (
              <Card key={pkg.id} className="glass-card border-primary/30 hover:border-primary/60 transition-all duration-300 hover:scale-105">
                <CardHeader>
                  <div className="aspect-video rounded-lg overflow-hidden mb-4">
                    <img 
                      src={pkg.image} 
                      alt={pkg.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardTitle className="text-3xl font-bold text-center gradient-orange bg-clip-text text-transparent">
                    {pkg.name}
                  </CardTitle>
                  <CardDescription className="text-center">
                    <span className="text-4xl font-bold text-white">
                      R$ {pkg.price.toFixed(2).replace('.', ',')}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {pkg.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-200">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button 
                    onClick={() => handlePurchase(pkg)}
                    className="w-full gradient-orange hover:opacity-90 text-white font-bold py-6 text-lg"
                  >
                    COMPRAR AGORA
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="container py-8 text-center">
          <div className="glass-effect rounded-xl p-6 max-w-2xl mx-auto">
            <p className="text-gray-300 text-sm">
              © 2025 GOAT Vendas - Regedit Standoff 2. Todos os direitos reservados.
            </p>
            <p className="text-gray-400 text-xs mt-2">
              Entrega automática após confirmação do pagamento
            </p>
          </div>
        </footer>
      </div>

      {/* Modal PIX */}
      <PixModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        package={selectedPackage}
      />
    </div>
  );
}

