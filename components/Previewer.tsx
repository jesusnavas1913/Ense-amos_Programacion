import React from 'react';

interface PreviewerProps {
  code: string;
}

const Previewer: React.FC<PreviewerProps> = ({ code }) => {
  // Renderizado nativo del navegador para mostrar la importancia de la semántica.
  const srcDoc = `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8">
      </head>
      <body style="padding: 20px; background: white; color: black; font-family: serif; line-height: normal;">
        ${code || '<div style="color: #888; text-align: center; margin-top: 100px; font-family: sans-serif;">La arquitectura real se renderizará aquí...</div>'}
      </body>
    </html>
  `;

  return (
    <div className="w-full h-full bg-white overflow-hidden shadow-inner">
      <iframe
        title="preview"
        srcDoc={srcDoc}
        className="w-full h-full border-none"
        sandbox="allow-scripts"
      />
    </div>
  );
};

export default Previewer;