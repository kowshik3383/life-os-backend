import { z } from 'zod';

// Import validation schemas
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from '@modules/auth/auth.validation';

// Define schemas directly using Zod for OpenAPI compatibility
const schemas = {
  // Auth schemas
  RegisterInput: registerSchema.shape.body,
  LoginInput: loginSchema.shape.body,
  ForgotPasswordInput: forgotPasswordSchema.shape.body,
  ResetPasswordInput: resetPasswordSchema.shape.body,

  // Task schemas
  TaskInput: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    isRecurring: z.boolean().optional(),
    dueDate: z.string().datetime().optional().or(z.instanceof(Date)),
  }),

  TaskLogInput: z.object({
    taskId: z.string().uuid(),
    completed: z.boolean(),
    notes: z.string().optional(),
  }),

  // Habit schemas
  HabitInput: z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional(),
    frequency: z.number().int().min(1).max(7),
  }),

  HabitLogInput: z.object({
    habitId: z.string().uuid(),
    completed: z.boolean(),
    notes: z.string().optional(),
  }),

  // Daily Log schemas
  DailyLogInput: z.object({
    mood: z.enum(['VERY_UNHAPPY', 'UNHAPPY', 'NEUTRAL', 'HAPPY', 'VERY_HAPPY']).optional(),
    notes: z.string().optional(),
    waterIntake: z.number().min(0).optional(),
    sleepHours: z.number().min(0).max(24).optional(),
  }),

  WaterIntakeInput: z.object({
    amount: z.number().min(0, 'Amount must be positive'),
  }),

  MoodInput: z.object({
    mood: z.enum(['VERY_UNHAPPY', 'UNHAPPY', 'NEUTRAL', 'HAPPY', 'VERY_HAPPY']),
  }),

  SleepInput: z.object({
    hours: z.number().min(0).max(24),
  }),

  NotesInput: z.object({
    notes: z.string().max(1000),
  }),

  // Fitness schemas
  ExerciseInput: z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional(),
    difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
    muscleGroups: z.array(z.enum([
      'CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'FOREARMS',
      'CORE', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES', 'CARDIO', 'FULL_BODY'
    ])),
    duration: z.number().optional(),
    calories: z.number().optional(),
  }),

  WorkoutLogInput: z.object({
    exerciseId: z.string().uuid(),
    sets: z.number().min(1).optional(),
    reps: z.number().min(1).optional(),
    duration: z.number().min(1).optional(),
    weight: z.number().min(0).optional(),
    calories: z.number().min(0).optional(),
    notes: z.string().optional(),
  }),

  WorkoutInput: z.object({
    exercises: z.array(z.object({
      exerciseId: z.string().uuid(),
      sets: z.number().min(1),
      reps: z.number().min(1),
      weight: z.number().min(0).optional(),
    })),
    duration: z.number().min(1),
  }),

  // Response schemas
  AuthResponse: z.object({
    success: z.boolean(),
    message: z.string(),
    data: z.object({
      user: z.object({
        id: z.string(),
        email: z.string(),
        firstName: z.string(),
        lastName: z.string(),
        createdAt: z.string(),
      }),
      accessToken: z.string(),
      refreshToken: z.string(),
    }),
  }),

  TaskResponse: z.object({
    success: z.boolean(),
    data: z.object({
      id: z.string(),
      title: z.string(),
      description: z.string().nullable(),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
      isRecurring: z.boolean(),
      dueDate: z.string().nullable(),
      completed: z.boolean(),
      userId: z.string(),
      createdAt: z.string(),
      updatedAt: z.string(),
    }),
  }),

  HabitResponse: z.object({
    success: z.boolean(),
    data: z.object({
      id: z.string(),
      name: z.string(),
      description: z.string().nullable(),
      frequency: z.number(),
      userId: z.string(),
      createdAt: z.string(),
      updatedAt: z.string(),
    }),
  }),

  DailyLogResponse: z.object({
    success: z.boolean(),
    data: z.object({
      id: z.string(),
      userId: z.string(),
      date: z.string(),
      mood: z.enum(['VERY_UNHAPPY', 'UNHAPPY', 'NEUTRAL', 'HAPPY', 'VERY_HAPPY']).nullable(),
      notes: z.string().nullable(),
      waterIntake: z.number(),
      sleepHours: z.number().nullable(),
      score: z.number().nullable(),
      createdAt: z.string(),
      updatedAt: z.string(),
    }),
  }),

  ErrorResponse: z.object({
    success: z.boolean(),
    message: z.string(),
    error: z.object({
      code: z.string().optional(),
      details: z.any().optional(),
    }).optional(),
  }),
};

// Helper function to convert Zod schema to OpenAPI schema object
// Using type assertions to handle internal Zod structure
function zodToOpenAPISchema(zodSchema: z.ZodType<any>): any {
  const def = zodSchema._def as any;
  
  if (def.typeName === 'ZodObject') {
    const shape = typeof def.shape === 'function' ? def.shape() : def.shape;
    const properties: Record<string, any> = {};
    const required: string[] = [];

    for (const [key, value] of Object.entries(shape)) {
      properties[key] = zodToOpenAPISchema(value as z.ZodType<any>);
      if (!(value as z.ZodType<any>).isOptional()) {
        required.push(key);
      }
    }

    const result: any = {
      type: 'object',
      properties,
    };

    if (required.length > 0) {
      result.required = required;
    }

    return result;
  }

  if (def.typeName === 'ZodString') {
    const result: any = { type: 'string' };
    if (def.checks) {
      for (const check of def.checks) {
        if (check.kind === 'min') result.minLength = check.value;
        if (check.kind === 'max') result.maxLength = check.value;
        if (check.kind === 'email') result.format = 'email';
        if (check.kind === 'datetime') result.format = 'date-time';
      }
    }
    return result;
  }

  if (def.typeName === 'ZodNumber') {
    const result: any = { type: 'number' };
    if (def.checks) {
      for (const check of def.checks) {
        if (check.kind === 'min') result.minimum = check.value;
        if (check.kind === 'max') result.maximum = check.value;
        if (check.kind === 'int') result.type = 'integer';
      }
    }
    return result;
  }

  if (def.typeName === 'ZodBoolean') {
    return { type: 'boolean' };
  }

  if (def.typeName === 'ZodEnum') {
    return { type: 'string', enum: def.values };
  }

  if (def.typeName === 'ZodArray') {
    return {
      type: 'array',
      items: zodToOpenAPISchema(def.type),
    };
  }

  if (def.typeName === 'ZodOptional') {
    return zodToOpenAPISchema(def.innerType);
  }

  if (def.typeName === 'ZodNullable') {
    return { ...zodToOpenAPISchema(def.innerType), nullable: true };
  }

  if (def.typeName === 'ZodUnion') {
    return {
      oneOf: def.options.map((opt: z.ZodType<any>) => zodToOpenAPISchema(opt)),
    };
  }

  if (def.typeName === 'ZodDate') {
    return { type: 'string', format: 'date-time' };
  }

  if (def.typeName === 'ZodUuid') {
    return { type: 'string', format: 'uuid' };
  }

  // Default fallback
  return { type: 'object' };
}

// Generate OpenAPI spec
export const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Life OS API',
    description: 'A comprehensive API for tracking daily activities, fitness, habits, and personal productivity',
    version: '1.0.0',
    contact: {
      name: 'Life OS Team',
      email: 'support@lifeos.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
    {
      url: 'https://api.lifeos.com',
      description: 'Production server',
    },
  ],
  paths: {
    // Auth endpoints
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.RegisterInput),
            },
          },
        },
        responses: {
          '201': {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.AuthResponse),
              },
            },
          },
          '400': {
            description: 'Validation error',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
          '409': {
            description: 'User already exists',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.LoginInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.AuthResponse),
              },
            },
          },
          '401': {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Request password reset',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.ForgotPasswordInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Password reset email sent',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
          '404': {
            description: 'User not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },
    '/api/auth/reset-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Reset password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.ResetPasswordInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Password reset successful',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
          '400': {
            description: 'Invalid token or password',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Authentication'],
        summary: 'Refresh access token',
        responses: {
          '200': {
            description: 'Token refreshed successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.AuthResponse),
              },
            },
          },
          '401': {
            description: 'Invalid refresh token',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },

    // Task endpoints
    '/api/tasks': {
      post: {
        tags: ['Tasks'],
        summary: 'Create a new task',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.TaskInput),
            },
          },
        },
        responses: {
          '201': {
            description: 'Task created successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.TaskResponse),
              },
            },
          },
          '400': {
            description: 'Validation error',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
      get: {
        tags: ['Tasks'],
        summary: 'Get all tasks',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Tasks retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: zodToOpenAPISchema(schemas.TaskResponse),
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/tasks/{id}': {
      get: {
        tags: ['Tasks'],
        summary: 'Get task by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Task ID',
          },
        ],
        responses: {
          '200': {
            description: 'Task retrieved successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.TaskResponse),
              },
            },
          },
          '404': {
            description: 'Task not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
      patch: {
        tags: ['Tasks'],
        summary: 'Update task',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Task ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.TaskInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Task updated successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.TaskResponse),
              },
            },
          },
          '404': {
            description: 'Task not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete task',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Task ID',
          },
        ],
        responses: {
          '200': {
            description: 'Task deleted successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
          '404': {
            description: 'Task not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },
    '/api/tasks/task-log/complete': {
      post: {
        tags: ['Tasks'],
        summary: 'Mark task as complete',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.TaskLogInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Task marked as complete',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
          '404': {
            description: 'Task not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },

    // Habit endpoints
    '/api/habits': {
      post: {
        tags: ['Habits'],
        summary: 'Create a new habit',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.HabitInput),
            },
          },
        },
        responses: {
          '201': {
            description: 'Habit created successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.HabitResponse),
              },
            },
          },
          '400': {
            description: 'Validation error',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
      get: {
        tags: ['Habits'],
        summary: 'Get all habits',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Habits retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: zodToOpenAPISchema(schemas.HabitResponse),
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/habits/{id}': {
      get: {
        tags: ['Habits'],
        summary: 'Get habit by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Habit ID',
          },
        ],
        responses: {
          '200': {
            description: 'Habit retrieved successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.HabitResponse),
              },
            },
          },
          '404': {
            description: 'Habit not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
      patch: {
        tags: ['Habits'],
        summary: 'Update habit',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Habit ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.HabitInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Habit updated successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.HabitResponse),
              },
            },
          },
          '404': {
            description: 'Habit not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
      delete: {
        tags: ['Habits'],
        summary: 'Delete habit',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Habit ID',
          },
        ],
        responses: {
          '200': {
            description: 'Habit deleted successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
          '404': {
            description: 'Habit not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },
    '/api/habits/habit-log/complete': {
      post: {
        tags: ['Habits'],
        summary: 'Log habit completion',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.HabitLogInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Habit logged successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
          '404': {
            description: 'Habit not found',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },

    // Daily Log endpoints
    '/api/daily-log/today': {
      get: {
        tags: ['Daily Log'],
        summary: "Get today's daily log",
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Daily log retrieved successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.DailyLogResponse),
              },
            },
          },
        },
      },
    },
    '/api/daily-log': {
      get: {
        tags: ['Daily Log'],
        summary: 'Get daily log for a date',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'date',
            in: 'query',
            required: false,
            schema: { type: 'string', format: 'date' },
            description: 'Date in YYYY-MM-DD format',
          },
        ],
        responses: {
          '200': {
            description: 'Daily log retrieved successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.DailyLogResponse),
              },
            },
          },
        },
      },
      patch: {
        tags: ['Daily Log'],
        summary: 'Update daily log',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.DailyLogInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Daily log updated successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.DailyLogResponse),
              },
            },
          },
        },
      },
    },
    '/api/daily-log/water': {
      post: {
        tags: ['Daily Log'],
        summary: 'Update water intake',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.WaterIntakeInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Water intake updated successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.DailyLogResponse),
              },
            },
          },
        },
      },
    },
    '/api/daily-log/mood': {
      post: {
        tags: ['Daily Log'],
        summary: 'Update mood',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.MoodInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Mood updated successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.DailyLogResponse),
              },
            },
          },
        },
      },
    },
    '/api/daily-log/sleep': {
      post: {
        tags: ['Daily Log'],
        summary: 'Update sleep hours',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.SleepInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Sleep hours updated successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.DailyLogResponse),
              },
            },
          },
        },
      },
    },
    '/api/daily-log/notes': {
      post: {
        tags: ['Daily Log'],
        summary: 'Update notes',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.NotesInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Notes updated successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.DailyLogResponse),
              },
            },
          },
        },
      },
    },

    // Fitness endpoints
    '/api/fitness/exercises': {
      get: {
        tags: ['Fitness'],
        summary: 'Get all exercises',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Exercises retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: zodToOpenAPISchema(schemas.ExerciseInput),
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/fitness/workout/generate': {
      post: {
        tags: ['Fitness'],
        summary: 'Generate workout plan',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.WorkoutInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Workout plan generated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: zodToOpenAPISchema(schemas.ExerciseInput),
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/fitness/workout/complete': {
      post: {
        tags: ['Fitness'],
        summary: 'Log completed workout',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: zodToOpenAPISchema(schemas.WorkoutLogInput),
            },
          },
        },
        responses: {
          '200': {
            description: 'Workout logged successfully',
            content: {
              'application/json': {
                schema: zodToOpenAPISchema(schemas.ErrorResponse),
              },
            },
          },
        },
      },
    },

    // Insights endpoints
    '/api/insights/score': {
      get: {
        tags: ['Insights'],
        summary: 'Get daily score',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'date',
            in: 'query',
            required: false,
            schema: { type: 'string', format: 'date' },
            description: 'Date in YYYY-MM-DD format',
          },
        ],
        responses: {
          '200': {
            description: 'Daily score retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'object',
                      properties: {
                        date: { type: 'string', format: 'date' },
                        score: { type: 'number', minimum: 0, maximum: 100 },
                        breakdown: {
                          type: 'object',
                          properties: {
                            mood: { type: 'number' },
                            sleep: { type: 'number' },
                            hydration: { type: 'number' },
                            tasks: { type: 'number' },
                            habits: { type: 'number' },
                            fitness: { type: 'number' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/insights/weekly': {
      get: {
        tags: ['Insights'],
        summary: 'Get weekly summary',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'startDate',
            in: 'query',
            required: false,
            schema: { type: 'string', format: 'date' },
            description: 'Start date in YYYY-MM-DD format',
          },
        ],
        responses: {
          '200': {
            description: 'Weekly summary retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'object',
                      properties: {
                        startDate: { type: 'string', format: 'date' },
                        endDate: { type: 'string', format: 'date' },
                        averageScore: { type: 'number' },
                        totalTasksCompleted: { type: 'number' },
                        totalHabitsCompleted: { type: 'number' },
                        totalWorkoutsCompleted: { type: 'number' },
                        averageSleepHours: { type: 'number' },
                        averageWaterIntake: { type: 'number' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/insights/suggestions': {
      get: {
        tags: ['Insights'],
        summary: 'Get improvement suggestions',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Suggestions retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          category: { type: 'string' },
                          suggestion: { type: 'string' },
                          priority: { type: 'string', enum: ['high', 'medium', 'low'] },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {},
  },
};

export default openApiSpec;