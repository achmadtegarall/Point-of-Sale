import z from "zod";

export const loginSchemaForm = z.object({
    email: z.email("Invalid format email").min(1, "Email is required"),
    password: z.string().min(1, "Password is required")
})

export const createUserSchema = z.object({
    email: z.email("Invalid format email").min(1, "Email is required"),
    password: z.string().min(1, "Password is required"),
    confirmPassword: z.string().min(1, "Confirm Password is required"),
    name: z.string().min(1, "Name is required"),
    role: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
})

export const updateUserSchema = z.object({
    name: z.string().min(1, "Name is required"),
    role: z.string().min(1, "Role is required"),
    avatar_url: z.union([
        z.string().min(1, 'Image URL is required'),
        z.instanceof(File)
    ])
})

export type LoginForm = z.infer<typeof loginSchemaForm>;
export type CreateUserForm = z.infer<typeof createUserSchema>;
export type updateUserForm = z.infer<typeof updateUserSchema>;