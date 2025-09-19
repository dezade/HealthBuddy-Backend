import { Request, Response, NextFunction } from 'express';
import { prisma } from '@/config/database';
import { UrgencyLevel } from '@prisma/client';
import { ApiError } from '@/utils/apiError';
import { AuthRequest } from '@/middleware/auth';
import { aiService } from '@/services/aiService';

export class AIController {
  static async symptomCheck(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { symptoms, symptomDuration, symptomSeverity, additionalInfo } = req.body;

      // Get AI assessment
      const aiResponse = await aiService.assessSymptoms({
        symptoms,
        symptomDuration,
        symptomSeverity,
        additionalInfo,
      });

      // Save symptom check
      const symptomCheck = await prisma.symptomCheck.create({
        data: {
          userId,
          symptoms,
          symptomDuration,
          symptomSeverity,
          additionalInfo,
          aiAssessment: aiResponse.assessment,
          aiRecommendations: aiResponse.recommendations,
          urgencyLevel: aiResponse.urgencyLevel as UrgencyLevel,
          shouldSeeDoctor: aiResponse.shouldSeeDoctor,
        },
      });

      res.json({
        success: true,
        message: 'Symptom assessment completed',
        data: { symptomCheck },
      });
    } catch (error) {
      next(error);
    }
  }

  static async mentalHealthChat(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { message, sessionType = 'chat', moodBefore } = req.body;

      // Get AI response for mental health support
      const aiResponse = await aiService.mentalHealthSupport({
        message,
        sessionType,
        userId,
      });

      // Save session
      const session = await prisma.mentalHealthSession.create({
        data: {
          userId,
          sessionType,
          conversationSummary: aiResponse.summary,
          moodBefore,
          topicsDiscussed: aiResponse.topics,
          aiInsights: aiResponse.insights,
          recommendations: aiResponse.recommendations,
        },
      });

      res.json({
        success: true,
        data: { 
          response: aiResponse.response,
          session,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async generateMealPlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { preferences, targetCalories, duration = 7 } = req.body;

      // Get user profile for personalization
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      });

      if (!user) {
        throw new ApiError(404, 'User not found');
      }

      // Generate AI meal plan
      const mealPlan = await aiService.generateMealPlan({
        userProfile: user,
        preferences,
        targetCalories,
        duration,
      });

      // Save meal plan
      const savedMealPlan = await prisma.mealPlan.create({
        data: {
          userId,
          name: mealPlan.name,
          description: mealPlan.description,
          startDate: new Date(),
          endDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000),
          targetCalories,
          targetProtein: mealPlan.targetProtein,
          targetCarbs: mealPlan.targetCarbs,
          targetFat: mealPlan.targetFat,
        },
      });

      // Save meal plan items
      for (const item of mealPlan.items) {
        await prisma.mealPlanItem.create({
          data: {
            mealPlanId: savedMealPlan.id,
            ...item,
          },
        });
      }

      const fullMealPlan = await prisma.mealPlan.findUnique({
        where: { id: savedMealPlan.id },
        include: { items: true },
      });

      res.json({
        success: true,
        message: 'Meal plan generated successfully',
        data: { mealPlan: fullMealPlan },
      });
    } catch (error) {
      next(error);
    }
  }

  static async generateWorkoutPlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { fitnessGoals, difficultyLevel, duration = 4, sessionsPerWeek = 3 } = req.body;

      // Get user profile for personalization
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      });

      if (!user) {
        throw new ApiError(404, 'User not found');
      }

      // Generate AI workout plan
      const workoutPlan = await aiService.generateWorkoutPlan({
        userProfile: user,
        fitnessGoals,
        difficultyLevel,
        duration,
        sessionsPerWeek,
      });

      // Save workout plan
      const savedWorkoutPlan = await prisma.workoutPlan.create({
        data: {
          userId,
          name: workoutPlan.name,
          description: workoutPlan.description,
          difficultyLevel,
          durationWeeks: duration,
          sessionsPerWeek,
        },
      });

      // Save workout exercises
      for (const exercise of workoutPlan.exercises) {
        await prisma.workoutPlanExercise.create({
          data: {
            workoutPlanId: savedWorkoutPlan.id,
            ...exercise,
          },
        });
      }

      const fullWorkoutPlan = await prisma.workoutPlan.findUnique({
        where: { id: savedWorkoutPlan.id },
        include: { exercises: true },
      });

      res.json({
        success: true,
        message: 'Workout plan generated successfully',
        data: { workoutPlan: fullWorkoutPlan },
      });
    } catch (error) {
      next(error);
    }
  }
}