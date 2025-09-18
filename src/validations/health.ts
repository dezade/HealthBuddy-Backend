import Joi from 'joi';

export const healthMetricValidation = Joi.object({
  date: Joi.date().required(),
  weight: Joi.number().min(20).max(300).optional(),
  bodyFatPercentage: Joi.number().min(0).max(100).optional(),
  muscleMass: Joi.number().min(0).max(200).optional(),
  bloodPressureSystolic: Joi.number().min(60).max(250).optional(),
  bloodPressureDiastolic: Joi.number().min(40).max(150).optional(),
  heartRate: Joi.number().min(40).max(200).optional(),
  sleepHours: Joi.number().min(0).max(24).optional(),
  waterIntake: Joi.number().min(0).max(10).optional(),
  stressLevel: Joi.number().min(1).max(10).optional(),
  moodRating: Joi.number().min(1).max(10).optional(),
  energyLevel: Joi.number().min(1).max(10).optional(),
  notes: Joi.string().max(500).optional(),
});

export const nutritionEntryValidation = Joi.object({
  date: Joi.date().required(),
  mealType: Joi.string().valid('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK').required(),
  foodName: Joi.string().min(1).max(100).required(),
  quantity: Joi.number().min(0.1).required(),
  unit: Joi.string().min(1).max(20).required(),
  calories: Joi.number().min(0).optional(),
  protein: Joi.number().min(0).optional(),
  carbohydrates: Joi.number().min(0).optional(),
  fat: Joi.number().min(0).optional(),
  fiber: Joi.number().min(0).optional(),
  sugar: Joi.number().min(0).optional(),
  sodium: Joi.number().min(0).optional(),
});

export const exerciseValidation = Joi.object({
  date: Joi.date().required(),
  exerciseName: Joi.string().min(1).max(100).required(),
  exerciseType: Joi.string().valid('CARDIO', 'STRENGTH', 'FLEXIBILITY', 'SPORTS', 'OTHER').required(),
  durationMinutes: Joi.number().min(1).max(600).optional(),
  caloriesBurned: Joi.number().min(0).optional(),
  intensity: Joi.string().valid('LOW', 'MODERATE', 'HIGH').optional(),
  sets: Joi.number().min(1).max(20).optional(),
  reps: Joi.number().min(1).max(200).optional(),
  weightUsed: Joi.number().min(0).max(1000).optional(),
  distance: Joi.number().min(0).optional(),
  notes: Joi.string().max(500).optional(),
});