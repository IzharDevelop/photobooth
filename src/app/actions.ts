
'use server';

import { generateFloralBackground } from '@/ai/flows/generate-floral-background';
import { z } from 'zod';

const schema = z.object({
  photoDataUri: z.string().refine(val => val.startsWith('data:image/'), {
    message: 'Invalid image data URI',
  }),
  existingBackgroundDescription: z.string().min(1, 'Description is required.'),
});

type State = {
  message: string | null;
  newImageDataUrl: string | null;
  error: boolean;
};

export async function generateBackgroundAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = schema.safeParse({
    photoDataUri: formData.get('photoDataUri'),
    existingBackgroundDescription: formData.get('existingBackgroundDescription'),
  });

  if (!validatedFields.success) {
    console.error('Validation failed:', validatedFields.error.flatten().fieldErrors);
    return {
      message: 'Invalid input. Please provide a description.',
      newImageDataUrl: null,
      error: true,
    };
  }

  try {
    const result = await generateFloralBackground(validatedFields.data);
    if (result.floralBackgroundPhotoDataUri) {
      const isUnchanged = result.floralBackgroundPhotoDataUri === validatedFields.data.photoDataUri;
      return {
        message: isUnchanged ? "The background is already lovely! No changes were made." : 'New background generated!',
        newImageDataUrl: result.floralBackgroundPhotoDataUri,
        error: false,
      };
    }
    return { message: 'Failed to generate background.', newImageDataUrl: null, error: true };
  } catch (error) {
    console.error('AI background generation error:', error);
    return { message: 'An unexpected error occurred while generating the background.', newImageDataUrl: null, error: true };
  }
}
