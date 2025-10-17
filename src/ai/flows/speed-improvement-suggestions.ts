'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized internet speed improvement suggestions based on network test results.
 *
 * - `generateSpeedImprovementSuggestions`: A function that generates speed improvement suggestions.
 * - `SpeedImprovementSuggestionsInput`: The input type for the `generateSpeedImprovementSuggestions` function.
 * - `SpeedImprovementSuggestionsOutput`: The return type for the `generateSpeedImprovementSuggestions` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SpeedImprovementSuggestionsInputSchema = z.object({
  downloadSpeedMbps: z.number().describe('The user\'s download speed in Mbps.'),
  uploadSpeedMbps: z.number().describe('The user\'s upload speed in Mbps.'),
  latencyMs: z.number().describe('The network latency in milliseconds.'),
  jitterMs: z.number().describe('The network jitter in milliseconds.'),
  connectionType: z.string().describe('The type of internet connection (e.g., WiFi, Ethernet, Cellular).'),
  location: z.string().describe('The approximate location of the user (city, country).'),
  isp: z.string().describe('The Internet Service Provider of the user.'),
});
export type SpeedImprovementSuggestionsInput = z.infer<typeof SpeedImprovementSuggestionsInputSchema>;

const SpeedImprovementSuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of personalized tips to improve internet speed.'),
});
export type SpeedImprovementSuggestionsOutput = z.infer<typeof SpeedImprovementSuggestionsOutputSchema>;

export async function generateSpeedImprovementSuggestions(
  input: SpeedImprovementSuggestionsInput
): Promise<SpeedImprovementSuggestionsOutput> {
  return speedImprovementSuggestionsFlow(input);
}

const speedImprovementSuggestionsPrompt = ai.definePrompt({
  name: 'speedImprovementSuggestionsPrompt',
  input: {schema: SpeedImprovementSuggestionsInputSchema},
  output: {schema: SpeedImprovementSuggestionsOutputSchema},
  prompt: `You are an AI assistant specialized in providing personalized internet speed improvement suggestions.

  Based on the user's network test results, provide a list of actionable tips to improve their internet speed. Consider the following factors:

  - Download Speed: {{downloadSpeedMbps}} Mbps
  - Upload Speed: {{uploadSpeedMbps}} Mbps
  - Latency: {{latencyMs}} ms
  - Jitter: {{jitterMs}} ms
  - Connection Type: {{connectionType}}
  - Location: {{location}}
  - ISP: {{isp}}

  The suggestions should be tailored to the user's specific situation and should be easy to understand and implement.

  Example suggestions:
  - "Consider upgrading to a higher bandwidth internet plan with your ISP."
  - "If using WiFi, try moving closer to the router or switching to a 5GHz network."
  - "Check for and eliminate any bandwidth-hogging applications or devices on your network."
  - "Contact your ISP to report any issues with your internet connection."
  - "Ensure your router firmware is up to date."
  - "Consider a wired connection to reduce interference."
  - "Optimize router placement for better signal coverage."
  - "Use a more performant DNS server."
  - "Reset your modem and router."

  Provide at least three suggestions.

  Format your response as a JSON object with a "suggestions" field containing an array of strings.
  Here is the output schema as a Zod description: {{{ zodToJson(outputSchema) }}}`,
});

const speedImprovementSuggestionsFlow = ai.defineFlow(
  {
    name: 'speedImprovementSuggestionsFlow',
    inputSchema: SpeedImprovementSuggestionsInputSchema,
    outputSchema: SpeedImprovementSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await speedImprovementSuggestionsPrompt(input);
    return output!;
  }
);
