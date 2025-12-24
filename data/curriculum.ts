import { ModuleData, ModuleStatus } from '../types';

export const INITIAL_MODULES: ModuleData[] = [
  {
    id: 1,
    title: "1. El Origen (Cimientos Digitales)",
    description: "Configura el cerebro invisible de tu web. Sin estos cimientos, nada puede existir.",
    status: ModuleStatus.ACTIVE,
    xpReward: 500,
    steps: [
      {
        id: "doctype",
        tag: "<!DOCTYPE html>",
        title: "Declaración de Estándar",
        explanation: "Es el 'Grito de Guerra'. Le dice al navegador: 'Oye, usa HTML5 moderno'. Sin esto, el sitio colapsa.",
        instruction: "Escribe `<!DOCTYPE html>` en la primera línea absoluta.",
        exampleSnippet: "<!DOCTYPE html>",
        validationPatterns: ["<!DOCTYPE html>"],
        xpReward: 50
      },
      {
        id: "html-lang",
        tag: "<html>",
        title: "El Territorio",
        explanation: "La etiqueta <html> envuelve TODO. El atributo 'lang' define el idioma para Google.",
        instruction: "Debajo del doctype, abre `<html lang=\"es\">` y ciérrala al final. Todo vivirá dentro.",
        exampleSnippet: "<html lang=\"es\">\n\n</html>",
        validationPatterns: ["<html lang=\"es\">", "</html>"],
        xpReward: 100
      },
      {
        id: "head-tag",
        tag: "<head>",
        title: "El Cerebro (Invisible)",
        explanation: "El <head> guarda configuraciones y secretos para Google. El usuario no lo ve, pero es vital.",
        instruction: "Dentro del <html>, crea la etiqueta `<head>` y su cierre `</head>`.",
        exampleSnippet: "<head>\n</head>",
        validationPatterns: ["<head>", "</head>"],
        xpReward: 100
      },
      {
        id: "body-tag",
        tag: "<body>",
        title: "El Escenario (Visible)",
        explanation: "El <body> es lo que ve el cliente. Si no está aquí, no existe visualmente.",
        instruction: "Debajo del </head>, crea las etiquetas `<body>` y `</body>`.",
        exampleSnippet: "<body>\n</body>",
        validationPatterns: ["<body>", "</body>"],
        xpReward: 150
      }
    ],
    theory: {
      text: "Arquitecto, antes de diseñar, necesitamos el terreno. El Doctype define la era, el HTML el idioma y el Body la realidad visual.",
      exampleCode: "<!DOCTYPE html>\n<html lang=\"es\">\n  <head></head>\n  <body></body>\n</html>",
      cleanCode: "Estructura Pura",
      visualIcon: "🏗️",
      proTip: "HTML es como una muñeca rusa: etiquetas siempre dentro de etiquetas."
    }
  },
  {
    id: 2,
    title: "2. Arquitectura Maestra (Zonificación)",
    description: "Organiza tu web en zonas profesionales: Cabecera, Contenido y Pie de Página.",
    status: ModuleStatus.ACTIVE,
    xpReward: 1000,
    steps: [
      {
        id: "header",
        tag: "<header>",
        title: "La Corona (Header)",
        explanation: "El <header> es lo primero que ve el usuario. Aquí irá tu logo y menú.",
        instruction: "DENTRO del `<body>`, crea un par de etiquetas `<header></header>`.",
        exampleSnippet: "<body>\n  <header></header>\n</body>",
        validationPatterns: ["<header>", "</header>"],
        xpReward: 250
      },
      {
        id: "main",
        tag: "<main>",
        title: "El Núcleo (Main)",
        explanation: "Solo hay un <main>. Aquí vive el contenido principal y valioso de tu página.",
        instruction: "Debajo del header, crea un contenedor `<main></main>`.",
        exampleSnippet: "<header>...</header>\n<main></main>",
        validationPatterns: ["<main>", "</main>"],
        xpReward: 300
      },
      {
        id: "footer",
        tag: "<footer>",
        title: "El Cierre (Footer)",
        explanation: "El <footer> da seguridad final: copyright, contacto y legal.",
        instruction: "Debajo del main (antes de cerrar body), añade un `<footer></footer>`.",
        exampleSnippet: "<main>...</main>\n<footer></footer>",
        validationPatterns: ["<footer>", "</footer>"],
        xpReward: 250
      }
    ],
    theory: {
      text: "La semántica separa a los aficionados de los ingenieros. Usar tags correctos (header, main, footer) hace que Google entienda tu estructura.",
      exampleCode: "<body>\n  <header></header>\n  <main></main>\n  <footer></footer>\n</body>",
      cleanCode: "Arquitectura",
      visualIcon: "🏛️",
      proTip: "Nunca uses <div> para todo. Las etiquetas semánticas valen oro para el SEO."
    }
  },
  {
    id: 3,
    title: "3. La Voz de la Marca (Contenido)",
    description: "Llena tu estructura con identidad. Títulos poderosos y textos persuasivos.",
    status: ModuleStatus.ACTIVE,
    xpReward: 600,
    steps: [
      {
        id: "meta-charset",
        tag: "<meta>",
        title: "Traductor Universal",
        explanation: "Sin UTF-8, las 'ñ' y tildes se rompen. Es obligatorio.",
        instruction: "Sube al `<head>` y añade `<meta charset=\"UTF-8\">`.",
        exampleSnippet: "<head>\n  <meta charset=\"UTF-8\">\n</head>",
        validationPatterns: ["<meta charset=\"UTF-8\">"],
        xpReward: 100
      },
      {
        id: "title-tag",
        tag: "<title>",
        title: "Nombre de Pestaña",
        explanation: "El título de la pestaña del navegador. Vital para que te encuentren.",
        instruction: "Dentro del `<head>`, escribe `<title>Mi Web Pro</title>`.",
        exampleSnippet: "<title>Mi Web Pro</title>",
        validationPatterns: ["<title>", "</title>"],
        xpReward: 100
      },
      {
        id: "h1",
        tag: "<h1>",
        title: "Gran Titular",
        explanation: "El H1 es el rey. Solo uno por página. Define de qué trata tu negocio.",
        instruction: "DENTRO del `<main>`, escribe tu titular: `<h1>Bienvenido a Cortex</h1>`.",
        exampleSnippet: "<main>\n  <h1>Título</h1>\n</main>",
        validationPatterns: ["<h1>", "</h1>"],
        xpReward: 200
      },
      {
        id: "p-tag",
        tag: "<p>",
        title: "Párrafo de Venta",
        explanation: "El párrafo convence. Explica tu propuesta de valor.",
        instruction: "Debajo del h1 (dentro de main), añade un párrafo `<p>Aprendiendo a programar...</p>`.",
        exampleSnippet: "<p>Descripción...</p>",
        validationPatterns: ["<p>", "</p>"],
        xpReward: 100
      }
    ],
    theory: {
      text: "El contenido es el rey, pero la estructura es el reino. Un buen H1 dentro de un Main le dice a Google: 'Esto es lo importante'.",
      exampleCode: "<main>\n  <h1>Hola</h1>\n  <p>Texto</p>\n</main>",
      cleanCode: "Jerarquía",
      visualIcon: "✍️",
      proTip: "Un buen título aumenta un 40% la retención del usuario."
    }
  },
  {
    id: 4,
    title: "4. Sistema de Navegación (Enlaces)",
    description: "Crea el mapa de tu sitio. Sin enlaces, es un callejón sin salida.",
    status: ModuleStatus.ACTIVE,
    xpReward: 700,
    steps: [
      {
        id: "nav-tag",
        tag: "<nav>",
        title: "Zona de Menú",
        explanation: "La etiqueta <nav> agrupa tus enlaces principales.",
        instruction: "DENTRO del `<header>`, crea una etiqueta `<nav></nav>`.",
        exampleSnippet: "<header>\n  <nav></nav>\n</header>",
        validationPatterns: ["<nav>", "</nav>"],
        xpReward: 200
      },
      {
        id: "a-tag",
        tag: "<a>",
        title: "Enlaces de Acción",
        explanation: "La etiqueta <a> (ancla) conecta mundos. 'href' es el destino.",
        instruction: "Dentro del `<nav>`, crea un enlace: `<a href=\"#\">Inicio</a>`.",
        exampleSnippet: "<a href=\"#\">Inicio</a>",
        validationPatterns: ["<a href=", "</a>"],
        xpReward: 200
      }
    ],
    theory: {
      text: "Una web sin navegación es una isla desierta. Colocar el menú en el Header es el estándar de oro de la usabilidad.",
      exampleCode: "<header>\n  <nav>\n    <a href=\"#\">Link</a>\n  </nav>\n</header>",
      cleanCode: "Navegación",
      visualIcon: "🧭",
      proTip: "Usa textos descriptivos en tus enlaces ('Servicios' mejor que 'Clic aquí')."
    }
  },
  {
    id: 5,
    title: "5. Impacto Visual (Multimedia)",
    description: "Una imagen vale más que mil líneas de código.",
    status: ModuleStatus.ACTIVE,
    xpReward: 800,
    steps: [
      {
        id: "img-tag",
        tag: "<img>",
        title: "Imagen Principal",
        explanation: "Las imágenes capturan la atención. 'alt' es obligatorio para accesibilidad.",
        instruction: "Dentro del `<main>`, añade una imagen: `<img src=\"https://via.placeholder.com/150\" alt=\"Demo\">`.",
        exampleSnippet: "<img src=\"...\" alt=\"...\">",
        validationPatterns: ["<img", "src=", "alt="],
        xpReward: 200
      }
    ],
    theory: {
      text: "El cerebro procesa imágenes 60,000 veces más rápido que el texto. Úsalas sabiamente dentro de tu contenido.",
      exampleCode: "<img src=\"foto.jpg\" alt=\"Descripción\">",
      cleanCode: "Visuales",
      visualIcon: "👁️",
      proTip: "Siempre usa el atributo 'alt' para que Google sepa qué hay en la foto."
    }
  },
  {
    id: 6,
    title: "6. Captación de Leads (Formularios)",
    description: "Convierte visitas en dinero capturando datos.",
    status: ModuleStatus.ACTIVE,
    xpReward: 1500,
    steps: [
      {
        id: "section-form",
        tag: "<section>",
        title: "Sección de Contacto",
        explanation: "Separemos el contacto del resto. <section> divide temas.",
        instruction: "Dentro del `<main>`, crea una nueva `<section></section>` al final.",
        exampleSnippet: "<section>\n</section>",
        validationPatterns: ["<section>", "</section>"],
        xpReward: 150
      },
      {
        id: "form",
        tag: "<form>",
        title: "El Formulario",
        explanation: "El recinto donde ocurre el intercambio de datos.",
        instruction: "Dentro de la `<section>`, crea un `<form></form>`.",
        exampleSnippet: "<form>\n</form>",
        validationPatterns: ["<form>", "</form>"],
        xpReward: 200
      },
      {
        id: "input",
        tag: "Input",
        title: "Campo de Email",
        explanation: "Pide el dato clave. type='email' valida automáticamente.",
        instruction: "Dentro del form, añade `<input type=\"email\" placeholder=\"Tu Correo\">`.",
        exampleSnippet: "<input type=\"email\">",
        validationPatterns: ["<input", "type=\"email\""],
        xpReward: 300
      },
      {
        id: "button",
        tag: "Botón",
        title: "Call to Action",
        explanation: "El botón que cierra el trato.",
        instruction: "Añade un `<button type=\"submit\">Enviar</button>` al final del form.",
        exampleSnippet: "<button type=\"submit\">Go</button>",
        validationPatterns: ["<button", "</button>"],
        xpReward: 300
      }
    ],
    theory: {
      text: "Un formulario es una conversación. Mantenla corta y directa.",
      exampleCode: "<form><input><button>Enviar</button></form>",
      cleanCode: "Conversión",
      visualIcon: "🤝",
      proTip: "Usa placeholders claros para guiar al usuario."
    }
  },
  {
    id: 7,
    title: "7. Organización (Listas)",
    description: "Estructura beneficios o características con claridad.",
    status: ModuleStatus.ACTIVE,
    xpReward: 1200,
    steps: [
      {
        id: "ul",
        tag: "<ul>",
        title: "Lista de Beneficios",
        explanation: "Las listas sin orden (bullet points) son fáciles de escanear.",
        instruction: "Dentro del `<main>`, crea una lista `<ul>` con 3 items `<li>`.",
        exampleSnippet: "<ul>\n  <li>Rápido</li>\n  <li>Seguro</li>\n</ul>",
        validationPatterns: ["<ul>", "<li>", "</li>", "</ul>"],
        xpReward: 300
      }
    ],
    theory: {
      text: "Rompe los bloques de texto. Las listas dan aire y claridad a tu diseño.",
      exampleCode: "<ul><li>Item 1</li><li>Item 2</li></ul>",
      cleanCode: "Claridad",
      visualIcon: "📋",
      proTip: "Máximo 5-7 items por lista para no abrumar."
    }
  },
  {
    id: 8,
    title: "8. SEO & Social (Meta Tags)",
    description: "Prepara tu web para triunfar en Google y Facebook.",
    status: ModuleStatus.ACTIVE,
    xpReward: 2000,
    steps: [
      {
        id: "meta-desc",
        tag: "Meta Desc",
        title: "Descripción Google",
        explanation: "Lo que aparece en gris en los resultados de búsqueda.",
        instruction: "En el `<head>`, añade: `<meta name=\"description\" content=\"Mi sitio web\">`.",
        exampleSnippet: "<meta name=\"description\" content=\"...\">",
        validationPatterns: ["name=\"description\""],
        xpReward: 500
      },
      {
        id: "og-title",
        tag: "OG Title",
        title: "Título Social",
        explanation: "Controla cómo se ve en redes sociales (Open Graph).",
        instruction: "En el `<head>`, añade: `<meta property=\"og:title\" content=\"Mi Sitio\">`.",
        exampleSnippet: "<meta property=\"og:title\" content=\"...\">",
        validationPatterns: ["property=\"og:title\""],
        xpReward: 500
      }
    ],
    theory: {
      text: "El código invisible es lo que trae tráfico. Si Google no te entiende, nadie te ve.",
      exampleCode: "<meta name=\"description\" content=\"...\">",
      cleanCode: "Visibilidad",
      visualIcon: "🚀",
      proTip: "Personaliza estos tags para cada página de tu sitio."
    }
  },
  {
    id: 9,
    title: "9. CSS: El Estilista (Fundamentos)",
    description: "HTML es el esqueleto. CSS es la piel, la ropa y el maquillaje. Da vida a tu web.",
    status: ModuleStatus.LOCKED,
    xpReward: 1000,
    steps: [
      {
        id: "css-link",
        tag: "<style>",
        title: "Conexión de Estilos",
        explanation: "Para escribir CSS dentro de HTML, usamos la etiqueta <style> en el <head>.",
        instruction: "Dentro del `<head>`, añade las etiquetas `<style>` y `</style>`.",
        exampleSnippet: "<head>\n  <style>\n  </style>\n</head>",
        validationPatterns: ["<style>", "</style>"],
        xpReward: 100
      },
      {
        id: "css-selector",
        tag: "body { }",
        title: "Tu Primer Selector",
        explanation: "Seleccionamos el 'body' para cambiar el fondo de toda la página.",
        instruction: "Dentro de `<style>`, escribe: `body { background-color: #f0f0f0; }`.",
        exampleSnippet: "body { background-color: #f0f0f0; }",
        validationPatterns: ["body", "{", "background-color:", "}"],
        xpReward: 150
      },
      {
        id: "css-color",
        tag: "color",
        title: "Color de Texto",
        explanation: "La propiedad 'color' cambia el color de la letra.",
        instruction: "Añade una regla para `h1`: `h1 { color: blue; }` dentro del style.",
        exampleSnippet: "h1 { color: blue; }",
        validationPatterns: ["h1", "color:", "blue"],
        xpReward: 150
      }
    ],
    theory: {
      text: "CSS (Cascading Style Sheets) transforma el aburrido texto negro sobre blanco en experiencias visuales.",
      exampleCode: "<style>\n  body { background: black; color: white; }\n</style>",
      cleanCode: "Estilo",
      visualIcon: "🎨",
      proTip: "Siempre termina tus líneas de CSS con punto y coma (;)."
    }
  },
  {
    id: 10,
    title: "10. El Modelo de Caja (Dimensiones)",
    description: "Todo en web es una caja rectangular. Aprende a controlar su tamaño y bordes.",
    status: ModuleStatus.LOCKED,
    xpReward: 1100,
    steps: [
      {
        id: "width-height",
        tag: "width",
        title: "Ancho y Alto",
        explanation: "Controla el tamaño de los elementos.",
        instruction: "Dale al `main` un ancho: `main { width: 80%; }`.",
        exampleSnippet: "main { width: 80%; }",
        validationPatterns: ["main", "width:", "%"],
        xpReward: 200
      },
      {
        id: "border",
        tag: "border",
        title: "Bordes",
        explanation: "Dibuja líneas alrededor de tus cajas.",
        instruction: "Añade al `main`: `border: 2px solid red;`.",
        exampleSnippet: "border: 1px solid black;",
        validationPatterns: ["border:", "solid"],
        xpReward: 200
      },
      {
        id: "padding",
        tag: "padding",
        title: "Relleno Interno",
        explanation: "El padding es el aire DENTRO de la caja, separando el contenido del borde.",
        instruction: "Añade `padding: 20px;` al selector `main`.",
        exampleSnippet: "padding: 20px;",
        validationPatterns: ["padding:", "px"],
        xpReward: 200
      },
      {
        id: "margin",
        tag: "margin",
        title: "Margen Externo",
        explanation: "El margin es el espacio FUERA de la caja, separándola de los vecinos.",
        instruction: "Centra el main usando: `margin: 0 auto;`.",
        exampleSnippet: "margin: 0 auto;",
        validationPatterns: ["margin:", "auto"],
        xpReward: 200
      }
    ],
    theory: {
      text: "El Box Model es sagrado: Content + Padding + Border + Margin. Si lo entiendes, dominas el layout.",
      exampleCode: "div { width: 100px; padding: 10px; border: 1px solid; margin: 20px; }",
      cleanCode: "Espaciado",
      visualIcon: "📦",
      proTip: "Usa 'margin: 0 auto' para centrar bloques horizontalmente."
    }
  },
  {
    id: 11,
    title: "11. Colores y Fondos Pro",
    description: "Más allá del azul y rojo. Gradientes, transparencias e imágenes de fondo.",
    status: ModuleStatus.LOCKED,
    xpReward: 1200,
    steps: [
      {
        id: "hex-color",
        tag: "#HEX",
        title: "Códigos Hexadecimales",
        explanation: "Los pros usan códigos como #FF5733, no nombres como 'red'.",
        instruction: "Cambia el fondo del body a un gris suave: `background-color: #333;`.",
        exampleSnippet: "background-color: #333;",
        validationPatterns: ["background-color:", "#"],
        xpReward: 200
      },
      {
        id: "bg-image",
        tag: "url()",
        title: "Imagen de Fondo",
        explanation: "Pon una textura o foto detrás de todo.",
        instruction: "En `header`, añade `background-image: url('https://via.placeholder.com/800');`.",
        exampleSnippet: "background-image: url('...');",
        validationPatterns: ["background-image:", "url("],
        xpReward: 300
      }
    ],
    theory: {
      text: "El color comunica emoción. Aprende a usar códigos HEX y RGBA para transparencia.",
      exampleCode: "background: linear-gradient(to right, #ff0000, #0000ff);",
      cleanCode: "Atmósfera",
      visualIcon: "🌈",
      proTip: "Usa herramientas online para elegir paletas de colores armónicas."
    }
  },
  {
    id: 12,
    title: "12. Tipografía Maestra",
    description: "Las letras tienen voz. Cambia fuentes, tamaños y pesos.",
    status: ModuleStatus.LOCKED,
    xpReward: 1300,
    steps: [
      {
        id: "font-family",
        tag: "font-family",
        title: "Familia de Fuente",
        explanation: "Cambia la tipografía por defecto (Times New Roman) a algo moderno.",
        instruction: "En el `body`, pon `font-family: Arial, sans-serif;`.",
        exampleSnippet: "font-family: Arial, sans-serif;",
        validationPatterns: ["font-family:", "Arial"],
        xpReward: 200
      },
      {
        id: "text-align",
        tag: "text-align",
        title: "Alineación",
        explanation: "Centra tus títulos para darles importancia.",
        instruction: "En `h1`, añade `text-align: center;`.",
        exampleSnippet: "text-align: center;",
        validationPatterns: ["text-align:", "center"],
        xpReward: 200
      }
    ],
    theory: {
      text: "La legibilidad es lo primero. Una buena fuente hace que quieran leer tu contenido.",
      exampleCode: "font-family: 'Roboto', sans-serif; font-weight: 700;",
      cleanCode: "Lectura",
      visualIcon: "🔤",
      proTip: "No uses más de 2 tipos de fuente diferentes en una sola web."
    }
  },
  {
    id: 13,
    title: "13. Posicionamiento (Layout)",
    description: "Mueve elementos donde quieras. Relative, Absolute y Fixed.",
    status: ModuleStatus.LOCKED,
    xpReward: 1400,
    steps: [
      {
        id: "pos-relative",
        tag: "relative",
        title: "Posición Relativa",
        explanation: "Activa las coordenadas para mover un elemento desde su posición original.",
        instruction: "Crea una clase `.caja` en CSS con `position: relative;`.",
        exampleSnippet: ".caja { position: relative; }",
        validationPatterns: ["position:", "relative"],
        xpReward: 200
      },
      {
        id: "top-left",
        tag: "top/left",
        title: "Moviendo Coordenadas",
        explanation: "Mueve la caja 20px desde arriba.",
        instruction: "Añade `top: 20px;` a tu clase `.caja`.",
        exampleSnippet: "top: 20px;",
        validationPatterns: ["top:", "px"],
        xpReward: 200
      }
    ],
    theory: {
      text: "El flujo normal pone cosas una tras otra. El posicionamiento rompe esas reglas.",
      exampleCode: "position: absolute; top: 0; right: 0;",
      cleanCode: "Ubicación",
      visualIcon: "📍",
      proTip: "Absolute siempre busca a su padre Relative más cercano."
    }
  },
  {
    id: 14,
    title: "14. Flexbox (Diseño Moderno)",
    description: "La herramienta definitiva para alinear elementos en filas o columnas.",
    status: ModuleStatus.LOCKED,
    xpReward: 1500,
    steps: [
      {
        id: "display-flex",
        tag: "flex",
        title: "Activar Flexbox",
        explanation: "Convierte un contenedor en flexible. Sus hijos se pondrán en fila.",
        instruction: "Al `nav` (o header), ponle `display: flex;`.",
        exampleSnippet: "nav { display: flex; }",
        validationPatterns: ["display:", "flex"],
        xpReward: 250
      },
      {
        id: "justify-content",
        tag: "justify",
        title: "Alineación Horizontal",
        explanation: "Distribuye el espacio entre los elementos.",
        instruction: "Añade `justify-content: space-between;` al flex container.",
        exampleSnippet: "justify-content: space-between;",
        validationPatterns: ["justify-content:", "space-between"],
        xpReward: 250
      },
      {
        id: "align-items",
        tag: "align",
        title: "Alineación Vertical",
        explanation: "Centra los elementos verticalmente en el contenedor.",
        instruction: "Añade `align-items: center;`.",
        exampleSnippet: "align-items: center;",
        validationPatterns: ["align-items:", "center"],
        xpReward: 250
      }
    ],
    theory: {
      text: "Flexbox salvó al diseño web. Antes era una pesadilla centrar cosas. Ahora es una línea de código.",
      exampleCode: "display: flex; justify-content: center; align-items: center;",
      cleanCode: "Flexibilidad",
      visualIcon: "🧘",
      proTip: "Usa Flexbox para menús y barras de navegación."
    }
  },
  {
    id: 15,
    title: "15. CSS Grid (Grillas)",
    description: "Divide tu página en una cuadrícula 2D perfecta.",
    status: ModuleStatus.LOCKED,
    xpReward: 1600,
    steps: [
      {
        id: "grid-container",
        tag: "grid",
        title: "Modo Grilla",
        explanation: "Activa el poder de la cuadrícula.",
        instruction: "A un selector `main` o `.galeria`, ponle `display: grid;`.",
        exampleSnippet: "display: grid;",
        validationPatterns: ["display:", "grid"],
        xpReward: 250
      },
      {
        id: "grid-columns",
        tag: "columns",
        title: "Columnas",
        explanation: "Define cuántas columnas quieres. 'fr' es una fracción del espacio.",
        instruction: "Añade `grid-template-columns: 1fr 1fr;` (dos columnas iguales).",
        exampleSnippet: "grid-template-columns: 1fr 1fr;",
        validationPatterns: ["grid-template-columns:", "fr"],
        xpReward: 300
      },
      {
        id: "gap",
        tag: "gap",
        title: "Huecos",
        explanation: "Espacio entre celdas sin usar margin.",
        instruction: "Añade `gap: 20px;`.",
        exampleSnippet: "gap: 20px;",
        validationPatterns: ["gap:", "px"],
        xpReward: 200
      }
    ],
    theory: {
      text: "Grid es para el layout general de la página. Flexbox es para los detalles en una dimensión.",
      exampleCode: "display: grid; grid-template-columns: repeat(3, 1fr);",
      cleanCode: "Cuadrícula",
      visualIcon: "🕸️",
      proTip: "Grid + Flexbox es la combinación ganadora."
    }
  },
  {
    id: 16,
    title: "16. Responsive Design (Móviles)",
    description: "Tu sitio debe verse bien en celulares, tablets y PC.",
    status: ModuleStatus.LOCKED,
    xpReward: 1800,
    steps: [
      {
        id: "media-query",
        tag: "@media",
        title: "Media Queries",
        explanation: "Reglas que solo aplican si la pantalla es pequeña.",
        instruction: "Escribe `@media (max-width: 600px) { ... }` al final del CSS.",
        exampleSnippet: "@media (max-width: 600px) {\n  body { background: blue; }\n}",
        validationPatterns: ["@media", "max-width:", "600px"],
        xpReward: 400
      },
      {
        id: "responsive-change",
        tag: "Adaptación",
        title: "Cambio Móvil",
        explanation: "Vamos a cambiar el color de fondo en móviles.",
        instruction: "Dentro de la media query, pon `body { background-color: lightblue; }`.",
        exampleSnippet: "body { background-color: lightblue; }",
        validationPatterns: ["body", "background-color:"],
        xpReward: 300
      }
    ],
    theory: {
      text: "Mobile First: Diseña primero para el celular y luego expande para escritorio.",
      exampleCode: "@media (min-width: 768px) { ... }",
      cleanCode: "Adaptabilidad",
      visualIcon: "📱",
      proTip: "Usa porcentajes (%) en lugar de pixeles fijos para anchos."
    }
  },
  {
    id: 17,
    title: "17. Efectos Visuales",
    description: "Sombras, bordes redondeados y opacidad.",
    status: ModuleStatus.LOCKED,
    xpReward: 1500,
    steps: [
      {
        id: "border-radius",
        tag: "radius",
        title: "Bordes Redondos",
        explanation: "Suaviza las esquinas de tus botones o cajas.",
        instruction: "Añade `border-radius: 10px;` a cualquier selector.",
        exampleSnippet: "border-radius: 10px;",
        validationPatterns: ["border-radius:", "px"],
        xpReward: 200
      },
      {
        id: "box-shadow",
        tag: "shadow",
        title: "Sombra",
        explanation: "Da profundidad 3D.",
        instruction: "Añade `box-shadow: 5px 5px 10px #888;`.",
        exampleSnippet: "box-shadow: 2px 2px 5px black;",
        validationPatterns: ["box-shadow:"],
        xpReward: 250
      }
    ],
    theory: {
      text: "Los detalles sutiles hacen que un diseño parezca profesional.",
      exampleCode: "box-shadow: 0 4px 6px rgba(0,0,0,0.1);",
      cleanCode: "Pulido",
      visualIcon: "✨",
      proTip: "Menos es más. Sombras suaves mejor que sombras duras."
    }
  },
  {
    id: 18,
    title: "18. Animaciones CSS",
    description: "Da vida a tu web con movimiento.",
    status: ModuleStatus.LOCKED,
    xpReward: 2000,
    steps: [
      {
        id: "transition",
        tag: "transition",
        title: "Transiciones Suaves",
        explanation: "Cuando cambies un color, que no sea de golpe.",
        instruction: "Añade `transition: all 0.3s;` a un botón o enlace.",
        exampleSnippet: "transition: all 0.3s;",
        validationPatterns: ["transition:", "s"],
        xpReward: 300
      },
      {
        id: "hover",
        tag: ":hover",
        title: "Efecto Hover",
        explanation: "Cambia el estilo cuando el mouse pasa por encima.",
        instruction: "Crea una regla `button:hover { transform: scale(1.1); }`.",
        exampleSnippet: "a:hover { color: red; }",
        validationPatterns: [":hover", "{", "}"],
        xpReward: 300
      }
    ],
    theory: {
      text: "El movimiento guía la atención del usuario. Úsalo para indicar interactividad.",
      exampleCode: "transform: rotate(45deg); transition: transform 0.5s;",
      cleanCode: "Vida",
      visualIcon: "🎬",
      proTip: "Usa 'transform' y 'opacity' para animaciones de alto rendimiento."
    }
  }
];
