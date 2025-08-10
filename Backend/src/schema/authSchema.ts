import { z } from 'zod';
import { emailSchema, passwordSchema, nameSchema } from './commonSchema';

export const signupSchema = z.object({
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    phoneNumber: z.string().min(10).optional(), // Optional phone number
    role: z.enum(['user', 'admin', 'veterinarian', 'farmer']).default('user'),
    address: z.string().optional(),
    specialization: z
      .enum([
        'Animal Production & Health',
        'Veterinary Public Health',
        'Small Animal Medicine',
        'Large Animal Medicine',
        'Poultry Health & Production',
        'Wildlife and Conservation Medicine',
        'Aquatic Animal Health',
        'Veterinary Laboratory Diagnostics',
        'Animal Reproduction and Artificial Insemination',
      ])
      .optional(),
    availability: z.string().optional(),
  }).refine(
    (data) =>
      data.role !== 'veterinarian' || (data.specialization && data.specialization.length > 0),
    {
      message: 'Specialization is required for veterinarians',
      path: ['specialization'],
    }
  ),
});

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string().min(1, 'Password is required')
  })
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: emailSchema
  })
});

export const resetPasswordSchema = z.object({
  params: z.object({
    token: z.string().min(1, 'Token is required')
  }),
  body: z.object({
    newPassword: passwordSchema
  })
});

export const verifyEmailSchema = z.object({
  params: z.object({
    token: z.string().min(1, 'Token is required')
  })
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;