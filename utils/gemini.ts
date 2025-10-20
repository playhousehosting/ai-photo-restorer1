import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI client
const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY,
});

const MODEL = "gemini-2.5-flash-image";

// Helper function to fetch and convert image to base64
async function imageUrlToBase64(imageUrl: string): Promise<string> {
  const response = await fetch(imageUrl);
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return buffer.toString("base64");
}

export type ImageOperation =
  | "restore"
  | "colorize"
  | "enhance"
  | "remove-defects"
  | "remove-background"
  | "custom";

interface GeminiImageResult {
  success: boolean;
  imageBase64?: string;
  error?: string;
}

/**
 * Restore old or damaged photos using Gemini
 */
export async function restorePhoto(imageUrl: string): Promise<GeminiImageResult> {
  try {
    const base64Image = await imageUrlToBase64(imageUrl);

    const prompt = [
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image,
        },
      },
      {
        text: `You are a professional photo restoration expert. Analyze this photograph and restore it to its best possible quality.

Please:
- Repair any tears, creases, scratches, or physical damage
- Remove spots, stains, and discoloration
- Restore faded areas and bring back detail
- Enhance clarity while maintaining the authentic look
- Fix any blurriness or focus issues
- Preserve the original composition and subject
- Keep the original era and style of the photograph
- Maintain natural skin tones and textures
- Do not add or remove any people or major elements

The goal is to make this photo look as if it was taken with high-quality equipment in its original time period, while preserving its authentic historical character.`,
      },
    ];

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseModalities: ["Image"],
      },
    });

    // Extract the image from the response
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return {
          success: true,
          imageBase64: part.inlineData.data,
        };
      }
    }

    return {
      success: false,
      error: "No image returned from Gemini API",
    };
  } catch (error: any) {
    console.error("Error restoring photo:", error);
    return {
      success: false,
      error: error.message || "Failed to restore photo",
    };
  }
}

/**
 * Colorize black and white photos using Gemini
 */
export async function colorizePhoto(imageUrl: string): Promise<GeminiImageResult> {
  try {
    const base64Image = await imageUrlToBase64(imageUrl);

    const prompt = [
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image,
        },
      },
      {
        text: `You are a professional photo colorization expert. Transform this black and white photograph into a natural, realistic color image.

Please:
- Add authentic, historically accurate colors
- Use natural skin tones appropriate for the era
- Apply realistic colors to clothing, backgrounds, and objects
- Maintain the original lighting and shadows
- Preserve all details and textures
- Keep the composition unchanged
- Use period-appropriate color palettes
- Ensure colors look natural, not oversaturated
- Pay special attention to fabric textures, metal finishes, and natural elements

The result should look like a naturally colored photograph from the same era, not artificially tinted.`,
      },
    ];

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseModalities: ["Image"],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return {
          success: true,
          imageBase64: part.inlineData.data,
        };
      }
    }

    return {
      success: false,
      error: "No image returned from Gemini API",
    };
  } catch (error: any) {
    console.error("Error colorizing photo:", error);
    return {
      success: false,
      error: error.message || "Failed to colorize photo",
    };
  }
}

/**
 * Enhance photo quality and resolution using Gemini
 */
export async function enhancePhoto(imageUrl: string): Promise<GeminiImageResult> {
  try {
    const base64Image = await imageUrlToBase64(imageUrl);

    const prompt = [
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image,
        },
      },
      {
        text: `You are a professional photo enhancement specialist. Enhance this photograph to its highest possible quality while maintaining authenticity.

Please:
- Increase sharpness and clarity
- Enhance fine details and textures
- Improve contrast and tonal range
- Reduce noise and grain where appropriate
- Optimize brightness and exposure
- Enhance color vibrancy (if color photo)
- Improve dynamic range
- Sharpen edges and important features
- Preserve natural look - avoid over-processing
- Maintain the original composition

The goal is to create a crisp, clear, professional-quality image that looks natural and authentic, as if it was captured with high-end equipment.`,
      },
    ];

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseModalities: ["Image"],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return {
          success: true,
          imageBase64: part.inlineData.data,
        };
      }
    }

    return {
      success: false,
      error: "No image returned from Gemini API",
    };
  } catch (error: any) {
    console.error("Error enhancing photo:", error);
    return {
      success: false,
      error: error.message || "Failed to enhance photo",
    };
  }
}

/**
 * Remove defects, scratches, and spots from photos using Gemini
 */
export async function removeDefects(imageUrl: string): Promise<GeminiImageResult> {
  try {
    const base64Image = await imageUrlToBase64(imageUrl);

    const prompt = [
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image,
        },
      },
      {
        text: `You are a professional photo retoucher specializing in defect removal. Clean up this photograph by removing all imperfections.

Please remove:
- Scratches and scuff marks
- Dust spots and specks
- Stains and discoloration
- Water damage marks
- Creases and fold lines
- Tears and rips
- Fingerprints and smudges
- Any physical damage to the photo

But preserve:
- Original composition
- All people and important subjects
- Natural textures and details
- Original lighting and shadows
- The authentic character of the photo
- Historical accuracy

Fill in damaged areas naturally so they blend seamlessly with the surrounding image. The result should look clean and pristine while maintaining authenticity.`,
      },
    ];

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseModalities: ["Image"],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return {
          success: true,
          imageBase64: part.inlineData.data,
        };
      }
    }

    return {
      success: false,
      error: "No image returned from Gemini API",
    };
  } catch (error: any) {
    console.error("Error removing defects:", error);
    return {
      success: false,
      error: error.message || "Failed to remove defects",
    };
  }
}

/**
 * Remove or replace background using Gemini
 */
export async function removeBackground(
  imageUrl: string,
  newBackground?: string
): Promise<GeminiImageResult> {
  try {
    const base64Image = await imageUrlToBase64(imageUrl);

    const backgroundInstruction = newBackground
      ? `Replace the background with: ${newBackground}. Ensure the new background complements the subject and maintains realistic lighting and perspective.`
      : "Remove the background completely, leaving only the main subject on a clean white background.";

    const prompt = [
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image,
        },
      },
      {
        text: `You are a professional photo editor specializing in background editing. ${backgroundInstruction}

Please:
- Preserve the main subject(s) perfectly
- Maintain clean, precise edges around the subject
- Keep all details of hair, clothing, and fine features
- Ensure natural transitions and no halos
- Match lighting between subject and background
- Maintain proper depth and perspective
- Keep shadows realistic if applicable
- Preserve the original quality of the subject

The result should look professional and natural, with seamless integration between subject and background.`,
      },
    ];

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseModalities: ["Image"],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return {
          success: true,
          imageBase64: part.inlineData.data,
        };
      }
    }

    return {
      success: false,
      error: "No image returned from Gemini API",
    };
  } catch (error: any) {
    console.error("Error removing background:", error);
    return {
      success: false,
      error: error.message || "Failed to remove background",
    };
  }
}

/**
 * Custom image editing with user-provided prompt
 */
export async function customEdit(
  imageUrl: string,
  editPrompt: string
): Promise<GeminiImageResult> {
  try {
    const base64Image = await imageUrlToBase64(imageUrl);

    const prompt = [
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image,
        },
      },
      {
        text: `You are a professional photo editor. ${editPrompt}

Please ensure:
- High-quality, professional results
- Natural-looking edits
- Preservation of important details
- Realistic lighting and shadows
- Seamless integration of changes`,
      },
    ];

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseModalities: ["Image"],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return {
          success: true,
          imageBase64: part.inlineData.data,
        };
      }
    }

    return {
      success: false,
      error: "No image returned from Gemini API",
    };
  } catch (error: any) {
    console.error("Error with custom edit:", error);
    return {
      success: false,
      error: error.message || "Failed to perform custom edit",
    };
  }
}

/**
 * Main function to process images based on operation type
 */
export async function processImage(
  imageUrl: string,
  operation: ImageOperation,
  customPrompt?: string
): Promise<GeminiImageResult> {
  switch (operation) {
    case "restore":
      return restorePhoto(imageUrl);
    case "colorize":
      return colorizePhoto(imageUrl);
    case "enhance":
      return enhancePhoto(imageUrl);
    case "remove-defects":
      return removeDefects(imageUrl);
    case "remove-background":
      return removeBackground(imageUrl);
    case "custom":
      if (!customPrompt) {
        return {
          success: false,
          error: "Custom prompt is required for custom operation",
        };
      }
      return customEdit(imageUrl, customPrompt);
    default:
      return {
        success: false,
        error: `Unknown operation: ${operation}`,
      };
  }
}
