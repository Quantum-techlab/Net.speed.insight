'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing speed test history.
 *
 * analyzeTestHistory - Analyzes a list of speed test results and provides insights.
 * AnalyzeTestHistoryInput - The input type for the analyzeTestHistory function.
 * AnalyzeTestHistoryOutput - The return type for the analyzeTestHistory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeTestHistoryInputSchema = z.array(
  z.object({
    timestamp: z.string().describe('The timestamp of the test.'),
    downloadSpeed: z.number().describe('The download speed in Mbps.'),
    uploadSpeed: z.number().describe('The upload speed in Mbps.'),
    latency: z.number().describe('The latency in ms.'),
    jitter: z.number().describe('The jitter in ms.'),
    ipAddress: z.string().describe('The IP address used for the test.'),
    isp: z.string().describe('The Internet Service Provider.'),
    location: z.string().describe('The approximate location (city/country).'),
  })
).describe('An array of speed test results to analyze.');

export type AnalyzeTestHistoryInput = z.infer<typeof AnalyzeTestHistoryInputSchema>;

const AnalyzeTestHistoryOutputSchema = z.object({
  summary: z.string().describe('A summary of the trends and issues identified in the test history.'),
  recurringIssues: z.array(z.string()).describe('A list of recurring network issues identified.'),
  patterns: z.array(z.string()).describe('A list of patterns observed in the network performance.'),
  recommendations: z.array(z.string()).describe('A list of recommendation to improve network performance based on test history.')
});

export type AnalyzeTestHistoryOutput = z.infer<typeof AnalyzeTestHistoryOutputSchema>;

export async function analyzeTestHistory(input: AnalyzeTestHistoryInput): Promise<AnalyzeTestHistoryOutput> {
  return analyzeTestHistoryFlow(input);
}

const analyzeTestHistoryPrompt = ai.definePrompt({
  name: 'analyzeTestHistoryPrompt',
  input: {schema: AnalyzeTestHistoryInputSchema},
  output: {schema: AnalyzeTestHistoryOutputSchema},
  prompt: `You are an expert network analyst. Analyze the following speed test history and provide a summary of trends, identify recurring issues, list patterns, and give actionable recommendations for improvement.

Test History:
{{#each this}}
- Timestamp: {{timestamp}}, Download Speed: {{downloadSpeed}} Mbps, Upload Speed: {{uploadSpeed}} Mbps, Latency: {{latency}} ms, Jitter: {{jitter}} ms, IP Address: {{ipAddress}}, ISP: {{isp}}, Location: {{location}}
{{/each}}

Summary: Provide a concise summary of the overall network performance based on the test history.
Recurring Issues: Identify any recurring issues that appear frequently in the test history.
Patterns: Describe any patterns observed in the network performance, such as time-based variations or location-based differences.
Recommendations: Based on the analysis, provide actionable recommendations to improve network performance.

Ensure the output is well-structured and easy to understand. Focus on providing practical insights that can help the user optimize their network.
`,
});

const analyzeTestHistoryFlow = ai.defineFlow(
  {
    name: 'analyzeTestHistoryFlow',
    inputSchema: AnalyzeTestHistoryInputSchema,
    outputSchema: AnalyzeTestHistoryOutputSchema,
  },
  async input => {
    const {output} = await analyzeTestHistoryPrompt(input);
    return output!;
  }
);
