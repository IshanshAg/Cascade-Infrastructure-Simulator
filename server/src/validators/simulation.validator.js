import { z } from "zod";

export const simulationSchema = z.object({
    failedNodeIds: z.array(
        z.string().trim().min(1).max(100)
    ).max(100)
}).strict();