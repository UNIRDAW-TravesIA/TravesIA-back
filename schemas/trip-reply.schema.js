import { z } from 'zod';
import { MAX_TRIP_DAYS } from '../constants/trip.js';

const activitySchema = z.object({
  hora: z.string().regex(/^\d{2}:\d{2}$/),
  titulo: z.string().min(1),
  descripcion: z.string().optional(),
});

const daySchema = z.object({
  dia: z.number().int().positive(),
  actividades: z.array(activitySchema).min(1),
});

const itinerarySchema = z.object({
  destino: z.string().min(1),
  dias: z.array(daySchema).min(1).max(MAX_TRIP_DAYS),
});

export const tripReplySchema = z.object({
  mensaje: z.string().min(1),
  itinerario: itinerarySchema.nullable(),
});

export function parseTripReply(text) {
  try {
    return tripReplySchema.safeParse(JSON.parse(text));
  } catch {
    return { success: false };
  }
}
