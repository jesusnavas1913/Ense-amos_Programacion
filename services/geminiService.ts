import { GoogleGenerativeAI } from "@google/generative-ai";
import { GeminiFeedback, ValidateCodeWithGemini } from "../types";

// 1. CARGA DE LLAVE MAESTRA (ÚNICA)
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  console.error("ERROR CRÍTICO: No se detectó la VITE_GEMINI_API_KEY en el entorno.");
} else {
  console.log("Sistema de IA Iniciado: Núcleo único activo.");
}

export const validateCodeWithGemini: ValidateCodeWithGemini = async (
  taskInstruction: string,
  userCode: string,
  context: {
    moduleTitle: string;
    theoryText: string;
  }
): Promise<GeminiFeedback> => {
  if (!apiKey) {
    return {
      correct: false,
      message: "ERROR DE SISTEMA: No hay conexión con el núcleo de IA. Verifica tu API Key en el archivo .env",
      tips: ["Configura VITE_GEMINI_API_KEY"]
    };
  }

  // Inicialización con la librería estable
  const genAI = new GoogleGenerativeAI(apiKey);
  
  // USAMOS "gemini-pro" QUE ES EL MODELO MÁS ESTABLE Y COMPATIBLE
  // Evitamos configuraciones avanzadas de SchemaType que pueden fallar en algunas versiones/cuentas
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  try {
    console.log("Procesando solicitud con IA (Core v1.0 Stable)...");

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

      IMPORTANTE: DEBES RESPONDER ÚNICAMENTE CON UN JSON VÁLIDO. NO AÑADAS TEXTO ANTES NI DESPUÉS.
      FORMATO JSON ESPERADO:
      {
        "correct": boolean,
        "message": "Feedback magistral explicando el qué, por qué y cómo mejorar",
        "tips": ["Consejo pedagógico 1", "Consejo de buena práctica 2"]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Limpieza de Markdown si la IA devuelve ```json ... ```
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const parsedFeedback = JSON.parse(cleanText) as GeminiFeedback;
    
    // Attach real token usage if available
    if (result.response.usageMetadata) {
        parsedFeedback.tokenUsage = {
            prompt: result.response.usageMetadata.promptTokenCount || 0,
            response: result.response.usageMetadata.candidatesTokenCount || 0,
            total: result.response.usageMetadata.totalTokenCount || 0
        };
    }

    return parsedFeedback;

  } catch (error: any) {
    console.error("Error en validación con Gemini:", error);
    
    // Fallback para errores JSON
    if (error.message && (error.message.includes("JSON") || error.message.includes("Unexpected token"))) {
        return {
            correct: false,
            message: "La IA tuvo un pequeño hipo procesando la respuesta (Error de formato). Intenta de nuevo.",
            tips: ["Intenta enviar tu código otra vez"]
        };
    }

    return {
        correct: false,
        message: "⚠️ Error de conexión con el Tutor IA (Posible 404/Quota). Verifica tu internet o intenta de nuevo.",
        tips: ["Intenta de nuevo", "Revisa tu conexión"]
    };
  }
};
