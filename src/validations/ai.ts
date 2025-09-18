import Joi from 'joi';

export const symptomCheckValidation = Joi.object({
  symptoms: Joi.array().items(Joi.string().min(1).max(100)).min(1).max(20).required(),
  symptomDuration: Joi.string().max(50).optional(),
  symptomSeverity: Joi.number().min(1).max(10).optional(),
  additionalInfo: Joi.string().max(1000).optional(),
});

export const mentalHealthChatValidation = Joi.object({
  message: Joi.string().min(1).max(2000).required(),
  sessionType: Joi.string().valid('CHAT', 'MOOD_CHECK', 'STRESS_ASSESSMENT', 'GUIDED_MEDITATION').default('CHAT'),
  moodBefore: Joi.number().min(1).max(10).optional(),
});

export const generateMealPlanValidation = Joi.object({
  preferences: Joi.array().items(Joi.string()).optional(),
  targetCalories: Joi.number().min(800).max(5000).required(),
  duration: Joi.number().min(1).max(30).default(7),
});

export const generateWorkoutPlanValidation = Joi.object({
  fitnessGoals: Joi.array().items(Joi.string()).optional(),
  difficultyLevel: Joi.string().valid('BEGINNER', 'INTERMEDIATE', 'ADVANCED').required(),
  duration: Joi.number().min(1).max(52).default(4),
  sessionsPerWeek: Joi.number().min(1).max(7).default(3),
});