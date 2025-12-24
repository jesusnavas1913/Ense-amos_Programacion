import { GoogleGenAI, Type } from "@google/genai";
import { GeminiFeedback, ValidateCodeWithGemini } from "../types";

// 1. CARGA DE LLAVES HÍBRIDAS (Soporte para rotación)
const apiKeys = [
  import.meta.env.VITE_GEMINI_API_KEY,
  import.meta.env.VITE_GEMINI_API_KEY_2,
  import.meta.env.VITE_GEMINI_API_KEY_3
].filter(key => key && key.length > 10); // Filtrar vacías o inválidas

let currentKeyIndex = 0;

console.log(`Sistema de Energía Híbrido Iniciado: ${apiKeys.length} núcleos (API Keys) detectados.`);

export const validateCodeWithGemini: ValidateCodeWithGemini = async (
  taskInstruction: string,
  userCode: string,
  context: {
    moduleTitle: string;
    theoryText: string;
  }
): Promise<GeminiFeedback> => {
  if (apiKeys.length === 0) {
    return {
      correct: false,
      message: "ERROR CRÍTICO: No se detectaron núcleos de energía (API Keys). Configura VITE_GEMINI_API_KEY en tu archivo .env",
      tips: ["Añade tu API Key al archivo .env"]
    };
  }

  // Intentamos con la llave actual, y si falla por cuota, rotamos.
  // Probamos máximo el número de llaves disponibles para evitar bucles infinitos.
  let attempts = 0;
  const maxAttempts = apiKeys.length;

  while (attempts < maxAttempts) {
      const activeKey = apiKeys[currentKeyIndex];
      const ai = new GoogleGenAI({ apiKey: activeKey });
      
      try {
        console.log(`Usando Núcleo de Energía #${currentKeyIndex + 1}...`);

        const prompt = `
          Eres Cortex v2.5, el Tutor Maestro y Arquitecto Jefe de Software. Tu enfoque es la PEDAGOGÍA EXTREMA.
          
          MISIÓN ACTUAL: "${taskInstruction}"
          CONTEXTO TEÓRICO: "${context.theoryText}"
          
          CÓDIGO DEL APRENDIZ:
          \`\`\`html
          ${userCode}
          \`\`\`

          ### PROTOCOLO DE TUTORÍA:
          1. **ANÁLISIS PEDAGÓGICO:** No solo busques errores, busca comprensión. Si el aprendiz olvidó cerrar una etiqueta, explícale que HTML funciona como una "caja": si no la cierras, el contenido se desparrama.
          2. **SIMPLICIDAD PARA PRINCIPIANTES:** Estamos enseñando desde cero. No exijas atributos avanzados a menos que la misión lo pida.
          3. **CONEXIÓN WEB:** Explica brevemente cómo este elemento específico ayuda al usuario final o al SEO.
          4. **TONO:** Sé un mentor motivador, sabio y preciso. Usa metáforas de construcción (cimientos, vigas, ventanas).
          5. **VERIFICACIÓN ESTRUCTURAL:** Revisa que el elemento esté dentro de la etiqueta correcta (ej: inputs dentro de forms, metas dentro de head).

          RESPONDE ESTRICTAMENTE EN JSON:
          {
            "correct": boolean,
            "message": "Feedback magistral explicando el qué, por qué y cómo mejorar",
            "tips": ["Consejo pedagógico 1", "Consejo de buena práctica 2"]
          }
        `;

        const response = await ai.models.generateContent({
          model: "gemini-1.5-flash",
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                correct: { type: Type.BOOLEAN },
                message: { type: Type.STRING },
                tips: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["correct", "message", "tips"]
            }
          }
        });

        const parsedFeedback = JSON.parse(response.text) as GeminiFeedback;
        
        // Attach real token usage if available
        if (response.usageMetadata) {
            parsedFeedback.tokenUsage = {
                prompt: response.usageMetadata.promptTokenCount || 0,
                response: response.usageMetadata.candidatesTokenCount || 0,
                total: response.usageMetadata.totalTokenCount || 0
            };
        }

        return parsedFeedback;

      } catch (error: any) {
        console.error(`Fallo en Núcleo #${currentKeyIndex + 1}:`, error);
        
        // Detectar errores de cuota (429) o servicio no disponible (503)
        const isQuotaError = error.message?.includes('429') || error.status === 429 || error.message?.includes('Quota') || error.status === 503;

        if (isQuotaError) {
            console.warn(`⚠️ Núcleo #${currentKeyIndex + 1} Agotado/Sobrecargado. Iniciando protocolo de rotación...`);
            
            // Rotar a la siguiente llave
            currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
            attempts++;
            
            // Si aún nos quedan intentos, el 'continue' del while probará la siguiente llave
            if (attempts < maxAttempts) {
                console.log(`🔄 Cambiando a Núcleo #${currentKeyIndex + 1}...`);
                continue; 
            }
        }

        // Si no es error de cuota, o ya probamos todas las llaves, devolvemos el error al usuario
        return {
            correct: false,
            message: "⚠️ Red Neuronal Sobrecargada (Todos los núcleos agotados). Intenta en unos minutos.",
            tips: ["Espera 30 segundos y vuelve a intentar", "El sistema se está enfriando"]
        };
      }
  }

  return {
      correct: false,
      message: "Error desconocido en el sistema de validación.",
      tips: ["Intenta de nuevo"]
  };
};