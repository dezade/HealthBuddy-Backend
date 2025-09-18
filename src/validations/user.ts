import Joi from 'joi';

export const updateProfileValidation = Joi.object({
  firstName: Joi.string().min(1).max(50).optional(),
  lastName: Joi.string().min(1).max(50).optional(),
  dateOfBirth: Joi.date().max('now').optional(),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY').optional(),
  height: Joi.number().min(50).max(300).optional(),
  activityLevel: Joi.string().valid('SEDENTARY', 'LIGHTLY_ACTIVE', 'MODERATELY_ACTIVE', 'VERY_ACTIVE', 'EXTREMELY_ACTIVE').optional(),
  medicalConditions: Joi.array().items(Joi.string().max(100)).optional(),
  allergies: Joi.array().items(Joi.string().max(100)).optional(),
  profileData: Joi.object({
    currentWeight: Joi.number().min(20).max(300).optional(),
    goalWeight: Joi.number().min(20).max(300).optional(),
    fitnessGoals: Joi.array().items(Joi.string().max(50)).optional(),
    dietaryPreferences: Joi.array().items(Joi.string().max(50)).optional(),
    emergencyContactName: Joi.string().max(100).optional(),
    emergencyContactPhone: Joi.string().max(20).optional(),
    preferredLanguage: Joi.string().max(10).optional(),
    timezone: Joi.string().max(50).optional(),
  }).optional(),
});

export const changePasswordValidation = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).required(),
});

export const deleteAccountValidation = Joi.object({
  password: Joi.string().required(),
});