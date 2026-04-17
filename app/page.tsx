'use client';

import { useState } from 'react';
import { MonitorPlay, Search, Loader2, AlertCircle, Sparkles, Target, Lightbulb, FileText } from 'lucide-react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<{intro: string, points: string[], conclusion: string} | null>(null);

  const handleSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    setSummary(null);

    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Ocurrió un error inesperado');
      }

      // Parse summary layout
      const text = data.summary;
      
      const introMatch = text.match(/## Introducción\n([\s\S]*?)## Puntos Clave/i);
      const pointsMatch = text.match(/## Puntos Clave\n([\s\S]*?)## Conclusión/i);
      const conclusionMatch = text.match(/## Conclusión\n([\s\S]*)/i);

      let pointsArray: string[] = [];
      if (pointsMatch?.[1]) {
        // Extract bullet points properly avoiding empty ones
        pointsArray = pointsMatch[1]
          .split('\n')
          .filter((point: string) => point.trim().startsWith('-') || point.trim().startsWith('*'))
          .map((point: string) => point.replace(/^[-*]\s*/, '').trim())
          .filter((point: string) => point.length > 0);
      }

      setSummary({
        intro: introMatch ? introMatch[1].trim() : 'No se pudo generar la introducción.',
        points: pointsArray.length > 0 ? pointsArray : ['No se detectaron puntos clave formateados.'],
        conclusion: conclusionMatch ? conclusionMatch[1].trim() : text
      });

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-red-500/10 rounded-2xl mb-6">
            <MonitorPlay className="w-12 h-12 text-red-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-white">
            YouTube <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-indigo-500">Summarizer</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Ahorra tiempo y extrae el conocimiento clave de cualquier video. Ingresa la URL y deja que la Inteligencia Artificial haga el resto.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl mb-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5" />
          <form onSubmit={handleSummarize} className="relative z-10 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="block w-full pl-12 pr-4 py-4 bg-slate-950/50 border border-slate-700 rounded-2xl text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-2xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)]"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                  Procesando...
                </>
              ) : (
                <>
                  <Sparkles className="-ml-1 mr-2 h-5 w-5 text-white" />
                  Resumir
                </>
              )}
            </button>
          </form>
        </div>

        {/* Error State */}
        {error && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 rounded-2xl bg-red-500/10 border border-red-500/20 p-6 flex flex-col items-center justify-center text-center mb-12">
            <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
            <h3 className="text-red-400 font-semibold text-lg mb-1">Hubo un problema</h3>
            <p className="text-red-300/80">{error}</p>
          </div>
        )}

        {/* Results Area */}
        {summary && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-6 pt-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <span className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center mr-3">
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </span>
              Resumen Generado
            </h2>

            <div className="grid gap-6">
              {/* Introduction */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8 hover:bg-slate-900/60 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/10 rounded-xl">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">Introducción</h3>
                </div>
                <p className="text-slate-300 leading-relaxed text-lg">
                  {summary.intro}
                </p>
              </div>

              {/* Key Points */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8 hover:bg-slate-900/60 transition-colors">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-emerald-500/10 rounded-xl">
                    <Target className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">Puntos Clave</h3>
                </div>
                <ul className="space-y-4">
                  {summary.points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950/50 border border-slate-800/50">
                      <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-sm">
                        {idx + 1}
                      </span>
                      <p className="text-slate-300 leading-relaxed pt-1 flex-1">{point}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Conclusion */}
              <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-500/20 rounded-3xl p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <Lightbulb className="w-32 h-32 text-indigo-500" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-500/20 rounded-xl">
                      <Lightbulb className="w-5 h-5 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-white">Conclusión</h3>
                  </div>
                  <p className="text-indigo-100/80 leading-relaxed text-lg font-medium">
                    {summary.conclusion}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
