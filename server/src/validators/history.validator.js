import { z } from "zod";

export const saveSimulationSchema = z.object({

    name: z.string()
        .trim()
        .min(1)
        .max(100),

    description: z.string()
        .trim()
        .max(500)
        .optional()
        .default(""),

    failedNodeIds: z.array(
        z.string().trim().min(1).max(100)
    ).max(100),

    graphFingerprint: z.string()
        .regex(/^[a-f0-9]{64}$/)

}).strict();


export const historyQuerySchema = z.object({

    page: z.coerce.number()
        .int()
        .min(1)
        .default(1),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(50)
        .default(10)

});