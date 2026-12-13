import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(5000),

    MONGODB_URI: z.string()
        .min(1)
        .refine(
            value =>
                value.startsWith("mongodb://") ||
                value.startsWith("mongodb+srv://"),
            "Invalid MongoDB connection URI"
        ),

    JWT_SECRET: z.string().min(32),

    JWT_EXPIRES_IN: z.literal("7d").default("7d"),

    CLIENT_URL: z.string()
        .url()
        .refine(value => {
            try {
                const url = new URL(value);

                return (
                    ["http:", "https:"].includes(url.protocol) &&
                    url.origin === value
                );
            } catch {
                return false;
            }
        }, "CLIENT_URL must be an HTTP(S) origin")
        .default("http://localhost:5173")
});

export function validateEnv() {
    const result = envSchema.safeParse(process.env);

    if (!result.success) {
        const fields = result.error.issues.map(
            issue => issue.path.join(".")
        );

        throw new Error(
            `Invalid environment configuration: ${fields.join(", ")}`
        );
    }

    return result.data;
}