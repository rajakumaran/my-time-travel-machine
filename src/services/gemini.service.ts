
import { Injectable } from '@angular/core';
import { GoogleGenAI, GenerateVideosOperationResponse } from '@google/genai';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // The API key is sourced from environment variables, which is a secure practice.
    // Ensure `process.env.API_KEY` is set in the deployment environment.
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
    }
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async generateMarketVideo(prompt: string): Promise<string> {
    console.log("Starting video generation...");
    let operation = await this.ai.models.generateVideos({
      model: 'veo-2.0-generate-001',
      prompt: prompt,
      config: {
        numberOfVideos: 1
      }
    });

    console.log("Polling for video result...");
    while (!operation.done) {
      await this.sleep(10000); // Wait 10 seconds between checks
      try {
        operation = await this.ai.operations.getVideosOperation({ operation: operation }) as GenerateVideosOperationResponse;
        console.log("Polling status:", operation.done);
      } catch (error) {
        console.error("Error during polling:", error);
        throw new Error("Failed to get operation status.");
      }
    }

    if (operation.response?.generatedVideos?.[0]?.video?.uri) {
        const downloadLink = operation.response.generatedVideos[0].video.uri;
        console.log("Video generated. Fetching from:", downloadLink);
        
        // The download link requires the API key to be appended for access
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        
        if (!videoResponse.ok) {
            throw new Error(`Failed to fetch video: ${videoResponse.statusText}`);
        }
        
        const videoBlob = await videoResponse.blob();
        return URL.createObjectURL(videoBlob);
    } else {
        console.error("Video generation finished but no video URI found in response.", operation);
        throw new Error("Video generation failed to produce a valid output.");
    }
  }
}
