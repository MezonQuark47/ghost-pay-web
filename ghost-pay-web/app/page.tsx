export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white p-4">
      
      {/* Arkaplan Efekti (Hayalet Hissi) */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[20%] w-96 h-96 bg-purple-600 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[20%] w-96 h-96 bg-emerald-600 rounded-full blur-3xl"></div>
      </div>

      {/* Ana İçerik */}
      <div className="z-10 text-center max-w-2xl space-y-8">
        
        {/* Logo / Başlık */}
        <h1 className="text-6xl font-bold tracking-tighter bg-gradient-to-r from-purple-400 to-emerald-400 text-transparent bg-clip-text">
          GHOST PAY
        </h1>
        
        {/* Slogan */}
        <p className="text-xl text-slate-400">
          Solana Ağında <span className="text-white font-semibold">Görünmez</span> Olun.
          <br />
          İzlenebilirliği ortadan kaldıran gizlilik protokolü.
        </p>

        {/* Butonlar */}
        <div className="flex gap-4 justify-center pt-4">
          <button className="px-8 py-3 bg-white text-slate-950 font-bold rounded-full hover:bg-slate-200 transition-colors">
            Cüzdan Bağla
          </button>
          <button className="px-8 py-3 border border-slate-700 text-slate-300 font-medium rounded-full hover:bg-slate-900 transition-colors">
            Nasıl Çalışır?
          </button>
        </div>

      </div>
    </main>
  );
}