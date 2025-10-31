'use server';

/**
 * @fileOverview A flow that generates a floral-themed background for photos using AI.
 *
 * - generateFloralBackground - A function that handles the background generation process.
 * - GenerateFloralBackgroundInput - The input type for the generateFloralBackground function.
 * - GenerateFloralBackgroundOutput - The return type for the generateFloralBackground function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFloralBackgroundInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo to which a floral background will be added, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' /* data:<mimetype>;base64,<encoded_data> */
    ),
  existingBackgroundDescription: z
    .string()
    .describe('A description of the existing background in the photo.'),
});
export type GenerateFloralBackgroundInput = z.infer<typeof GenerateFloralBackgroundInputSchema>;

const GenerateFloralBackgroundOutputSchema = z.object({
  floralBackgroundPhotoDataUri: z
    .string()
    .describe(
      'A photo with a floral background, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' /* data:<mimetype>;base64,<encoded_data> */
    ),
});
export type GenerateFloralBackgroundOutput = z.infer<typeof GenerateFloralBackgroundOutputSchema>;

export async function generateFloralBackground(
  input: GenerateFloralBackgroundInput
): Promise<GenerateFloralBackgroundOutput> {
  return generateFloralBackgroundFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFloralBackgroundPrompt',
  input: {schema: GenerateFloralBackgroundInputSchema},
  output: {schema: GenerateFloralBackgroundOutputSchema},
  prompt: `You are an AI that generates cute, floral-themed backgrounds for photos.

You will receive a photo and a description of the existing background.
If the existing background is already elaborate or clashes with a floral theme, you should return the original photo without modification.
Otherwise, generate a new image with a cute, floral-themed background, focusing on pink and flower aesthetics.

Existing Background Description: {{{existingBackgroundDescription}}}
Photo: {{media url=photoDataUri}}

Output a data URI of the newly generated image. Retain the same subject, but change the background with a floral one. Return the original image if the existing background does not need to be changed.
`,
});

const generateFloralBackgroundFlow = ai.defineFlow(
  {
    name: 'generateFloralBackgroundFlow',
    inputSchema: GenerateFloralBackgroundInputSchema,
    outputSchema: GenerateFloralBackgroundOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      prompt: [
        {media: {url: input.photoDataUri}},
        {
          text: `generate a cute, floral-themed background for the photo, focusing on pink and flower aesthetics.  Take into account the existing background: ${input.existingBackgroundDescription}. If the existing background is already elaborate or clashes with a floral theme, return the original photo without modification.`,
        },
      ],
      model: 'googleai/gemini-2.5-flash-image-preview',
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });
    return {floralBackgroundPhotoDataUri: media!.url};
  }
);
