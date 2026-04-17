import { NextResponse } from 'next/server';
import { YoutubeTranscript } from 'youtube-transcript';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'Falta la URL del video de YouTube' }, { status: 400 });
    }

    try {
      // Intentar obtener la transcripción
      const transcript = await YoutubeTranscript.fetchTranscript(url);
      
      if (!transcript || transcript.length === 0) {
        return NextResponse.json({ error: 'No se encontraron subtítulos para este video' }, { status: 404 });
      }

      // Concatenar el texto
      const text = transcript.map(t => t.text).join(' ');

      // Usar Gemini para resumir
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const prompt = `Actúa como un experto analizador de videos. Por favor, resume la siguiente transcripción de un video de YouTube. \n\nEstructura tu respuesta exactamente con estas tres secciones usando formato Markdown (con ## para los títulos):\n## Introducción\n[Tu introducción aquí]\n\n## Puntos Clave\n- [Punto 1]\n- [Punto 2]\n\n## Conclusión\n[Tu conclusión aquí]\n\nTranscripción:\n${text.substring(0, 60000)}`;

      let result;
      let attempt = 0;
      const MAX_ATTEMPTS = 3;
      const DELAY_MS = 2000;

      while (attempt < MAX_ATTEMPTS) {
        try {
          result = await model.generateContent(prompt);
          break; // Salir del bucle si tenemos éxito
        } catch (error: any) {
          attempt++;
          const msg = error.message?.toLowerCase() || '';
          
          // Verificar si es un error de congestión (503, over quota, high demand)
          if (msg.includes('503') || msg.includes('service unavailable') || msg.includes('high demand')) {
            console.warn(`Intento ${attempt} fallido por alta demanda. Reintentando en ${DELAY_MS}ms...`);
            if (attempt >= MAX_ATTEMPTS) {
              return NextResponse.json({ 
                error: 'Los servidores de IA están muy ocupados en este momento. Por favor, intenta de nuevo en un minuto.' 
              }, { status: 503 });
            }
            await new Promise(resolve => setTimeout(resolve, DELAY_MS));
          } else {
            // Lanzarlo al bloque catch exterior si es otro tipo de error
            throw error;
          }
        }
      }

      if (!result) {
        return NextResponse.json({ error: 'Error inesperado al generar el resumen.' }, { status: 500 });
      }

      const summary = result.response.text();

      return NextResponse.json({ summary });

    } catch (apiError: any) {
      console.error('API Error:', apiError.message);
      
      let errorMessage = 'Ocurrió un error al procesar la solicitud.';
      if (apiError.message.includes('GoogleGenerativeAI')) {
        errorMessage = `Error en Gemini AI: Permisos o modelo denegado. Asegúrate de tener permisos para usar gemini-2.5-flash. Detalle: ${apiError.message}`;
      } else if (apiError.message.includes('transcript')) {
        errorMessage = 'No se pudieron extraer los subtítulos de este video. Asegúrate de que tenga subtítulos habilitados.';
      } else {
        errorMessage = `Error interno: ${apiError.message}`;
      }

      return NextResponse.json({ error: errorMessage }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Error en el servidor:', error);
    return NextResponse.json({ error: 'Ocurrió un error interno en el servidor' }, { status: 500 });
  }
}
