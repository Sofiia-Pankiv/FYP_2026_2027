
figma.showUI(__html__, { width: 340, height: 620 });

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "");
  const full = clean.length === 3
    ? clean.split("").map(c => c + c).join("")
    : clean;
  const value = parseInt(full, 16);

  return {
    r: ((value >> 16) & 255) / 255,
    g: ((value >> 8) & 255) / 255,
    b: (value & 255) / 255
  };
}

figma.ui.onmessage = async (msg: {
  type: string;
  shape?: string;
  width?: number;
  height?: number;
  rotation?: number;
  color?: string;
  content?: string;
  fontFamily?: string;
  fontSize?: number;
}) => {
  if (msg.type === "cancel") {
    figma.closePlugin();
    return;
  }

  if (msg.type === "create-shape") {
    const width = Math.max(1, Math.min(2000, Number(msg.width) || 200));
    const height = Math.max(1, Math.min(2000, Number(msg.height) || 150));

    let shape: RectangleNode | EllipseNode | PolygonNode;

    switch (msg.shape) {
      case "ellipse":
        shape = figma.createEllipse();
        break;
      case "triangle":
        shape = figma.createPolygon();
        shape.pointCount = 3;
        break;
      case "diamond":
        shape = figma.createPolygon();
        shape.pointCount = 4;
        break;
      default:
        shape = figma.createRectangle();
    }

    shape.resize(width, height);
    shape.rotation = Number(msg.rotation) || 0;
    shape.fills = [{
      type: "SOLID",
      color: hexToRgb(msg.color || "#A7193F")
    }];

    figma.currentPage.appendChild(shape);
    shape.x = figma.viewport.center.x - width / 2;
    shape.y = figma.viewport.center.y - height / 2;

    figma.currentPage.selection = [shape];
    figma.viewport.scrollAndZoomIntoView([shape]);

    figma.ui.postMessage({
      type: "status",
      message: "Shape created successfully!"
    });
    return;
  }

  if (msg.type === "add-text") {
    const content = String(msg.content || "");
    const fontFamily = String(msg.fontFamily || "Inter");
    const fontSize = Math.max(1, Math.min(300, Number(msg.fontSize) || 48));

    const text = figma.createText();

    try {
      await figma.loadFontAsync({
        family: fontFamily,
        style: "Regular"
      });

      text.fontName = {
        family: fontFamily,
        style: "Regular"
      };
      text.characters = content;
      text.fontSize = fontSize;
      text.fills = [{
        type: "SOLID",
        color: hexToRgb(msg.color || "#F5F5F5")
      }];

      figma.currentPage.appendChild(text);
      text.x = figma.viewport.center.x;
      text.y = figma.viewport.center.y;

      figma.currentPage.selection = [text];
      figma.viewport.scrollAndZoomIntoView([text]);

      figma.ui.postMessage({
        type: "status",
        message: "Text added successfully!"
      });
    } catch {
      figma.ui.postMessage({
        type: "status",
        message: "Could not load this font. Try Inter or another installed font."
      });
    }
  }
};
