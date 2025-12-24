
import { GoogleGenAI, VideoGenerationReferenceType } from "@google/genai";

export class GeminiService {
  private static instance: GeminiService;
  
  private constructor() {}

  static getInstance() {
    if (!this.instance) {
      this.instance = new GeminiService();
    }
    return this.instance;
  }

  private createClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateVideo(params: {
    prompt: string;
    aspectRatio?: '16:9' | '9:16';
    resolution?: '720p' | '1080p';
    startImage?: { data: string; mimeType: string };
    endImage?: { data: string; mimeType: string };
    referenceImages?: Array<{ data: string; mimeType: string }>;
    onProgress?: (message: string) => void;
  }): Promise<string> {
    const ai = this.createClient();
    const { prompt, aspectRatio = '16:9', resolution = '1080p', startImage, endImage, referenceImages } = params;

    let modelName = 'veo-3.1-fast-generate-preview';
    let config: any = {
      numberOfVideos: 1,
      resolution,
      aspectRatio
    };

    let operation;

    if (referenceImages && referenceImages.length > 0) {
      modelName = 'veo-3.1-generate-preview';
      config.resolution = '720p'; // Mandatory for multi-ref
      config.aspectRatio = '16:9';
      config.referenceImages = referenceImages.map(img => ({
        image: {
          imageBytes: img.data.split(',')[1] || img.data,
          mimeType: img.mimeType
        },
        referenceType: VideoGenerationReferenceType.ASSET
      }));
      
      operation = await ai.models.generateVideos({
        model: modelName,
        prompt,
        config
      });
    } else if (startImage) {
      operation = await ai.models.generateVideos({
        model: modelName,
        prompt,
        image: {
          imageBytes: startImage.data.split(',')[1] || startImage.data,
          mimeType: startImage.mimeType
        },
        config: {
          ...config,
          ...(endImage ? { 
            lastFrame: {
              imageBytes: endImage.data.split(',')[1] || endImage.data,
              mimeType: endImage.mimeType
            }
          } : {})
        }
      });
    } else {
      operation = await ai.models.generateVideos({
        model: modelName,
        prompt,
        config
      });
    }

    const progressMessages = [
      "Analyzing creative prompt...",
      "Dreaming up cinematic frames...",
      "Synthesizing visual dynamics...",
      "Rendering atmospheric lighting...",
      "Fine-tuning motion vectors...",
      "Finalizing masterpiece..."
    ];
    let msgIdx = 0;

    while (!operation.done) {
      if (params.onProgress) {
        params.onProgress(progressMessages[msgIdx % progressMessages.length]);
        msgIdx++;
      }
      await new Promise(resolve => setTimeout(resolve, 10000));
      try {
        operation = await ai.operations.getVideosOperation({ operation: operation });
      } catch (e: any) {
        if (e.message?.includes("Requested entity was not found")) {
          throw new Error("REAUTH_NEEDED");
        }
        throw e;
      }
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("No video generated in response");

    const videoRes = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await videoRes.blob();
    return URL.createObjectURL(blob);
  }

  async extendVideo(params: {
    videoUri: string;
    prompt: string;
    aspectRatio: '16:9' | '9:16';
    onProgress?: (message: string) => void;
  }): Promise<string> {
    const ai = this.createClient();
    
    // We need the original operation object or video object. 
    // In this demo context, we assume the user just wants to extend.
    // Note: To extend, we typically need the previous video object from the response.
    // This is a simplified illustrative path.
    throw new Error("Extension requires active session context.");
  }
}
