import OpenAI from 'openai';
import logger from '@/utils/logger';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface SymptomAssessmentInput {
  symptoms: string[];
  symptomDuration?: string;
  symptomSeverity?: number;
  additionalInfo?: string;
}

interface MentalHealthInput {
  message: string;
  sessionType: string;
  userId: string;
}

class AIService {
  async assessSymptoms(input: SymptomAssessmentInput) {
    try {
      const prompt = `
        As a medical AI assistant, analyze the following symptoms and provide guidance:
        
        Symptoms: ${input.symptoms.join(', ')}
        Duration: ${input.symptomDuration || 'Not specified'}
        Severity (1-10): ${input.symptomSeverity || 'Not specified'}
        Additional Info: ${input.additionalInfo || 'None'}
        
        Please provide:
        1. A general assessment (not a diagnosis)
        2. Recommendations for care
        3. Urgency level (low, medium, high, emergency)
        4. Whether the person should see a doctor
        
        IMPORTANT: Always remind the user that this is not a substitute for professional medical advice.
      `;

      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
      });

      const content = response.choices[0]?.message?.content || '';
      
      // Parse the response (simplified - in production, use more sophisticated parsing)
      const urgencyLevel = this.extractUrgencyLevel(content);
      const shouldSeeDoctor = content.toLowerCase().includes('see a doctor') || 
                             content.toLowerCase().includes('seek medical') ||
                             urgencyLevel === 'HIGH' || urgencyLevel === 'EMERGENCY';

      return {
        assessment: content,
        recommendations: this.extractRecommendations(content),
        urgencyLevel,
        shouldSeeDoctor,
      };
    } catch (error) {
      logger.error('AI symptom assessment error:', error);
      throw new Error('Failed to assess symptoms');
    }
  }

  async mentalHealthSupport(input: MentalHealthInput) {
    try {
      const prompt = `
        You are a compassionate mental health AI assistant. Provide supportive, empathetic guidance for the following:
        
        User message: "${input.message}"
        Session type: ${input.sessionType}
        
        Please provide:
        1. An empathetic and supportive response
        2. Practical coping strategies or recommendations
        3. Topics discussed
        4. Key insights about the user's mental state
        
        Keep the tone warm, non-judgmental, and encouraging. Always remind the user when professional help might be beneficial.
      `;

      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 400,
      });

      const content = response.choices[0]?.message?.content || '';

      return {
        response: content,
        summary: content.substring(0, 200) + '...',
        topics: this.extractTopics(content),
        insights: this.extractInsights(content),
        recommendations: this.extractRecommendations(content),
      };
    } catch (error) {
      logger.error('AI mental health support error:', error);
      throw new Error('Failed to provide mental health support');
    }
  }

  async generateMealPlan(input: any) {
    try {
      const prompt = `
        Create a personalized meal plan with the following requirements:
        
        Target calories: ${input.targetCalories}
        Duration: ${input.duration} days
        Dietary preferences: ${input.preferences?.join(', ') || 'None specified'}
        User profile: Height: ${input.userProfile.height}cm, Activity level: ${input.userProfile.activityLevel}
        
        Please provide a structured meal plan with:
        - Breakfast, lunch, dinner, and snack options for each day
        - Specific food items with quantities
        - Nutritional balance
        - Variety and practical recipes
      `;

      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
      });

      const content = response.choices[0]?.message?.content || '';

      // Parse and structure the meal plan (simplified)
      return {
        name: `Personalized ${input.duration}-Day Meal Plan`,
        description: 'AI-generated meal plan based on your preferences and goals',
        targetProtein: Math.round(input.targetCalories * 0.25 / 4), // 25% of calories from protein
        targetCarbs: Math.round(input.targetCalories * 0.45 / 4), // 45% from carbs
        targetFat: Math.round(input.targetCalories * 0.30 / 9), // 30% from fat
        items: this.parseMealPlanItems(content),
      };
    } catch (error) {
      logger.error('AI meal plan generation error:', error);
      throw new Error('Failed to generate meal plan');
    }
  }

  async generateWorkoutPlan(input: any) {
    try {
      const prompt = `
        Create a personalized workout plan with the following requirements:
        
        Fitness goals: ${input.fitnessGoals?.join(', ') || 'General fitness'}
        Difficulty level: ${input.difficultyLevel}
        Duration: ${input.duration} weeks
        Sessions per week: ${input.sessionsPerWeek}
        User activity level: ${input.userProfile.activityLevel}
        
        Please provide a structured workout plan with:
        - Specific exercises for each day
        - Sets, reps, and duration
        - Progressive difficulty
        - Variety to prevent boredom
        - Rest days
      `;

      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
      });

      const content = response.choices[0]?.message?.content || '';

      return {
        name: `${input.difficultyLevel} ${input.duration}-Week Workout Plan`,
        description: 'AI-generated workout plan tailored to your fitness goals',
        exercises: this.parseWorkoutExercises(content),
      };
    } catch (error) {
      logger.error('AI workout plan generation error:', error);
      throw new Error('Failed to generate workout plan');
    }
  }

  private extractUrgencyLevel(content: string): string {
    const lowerContent = content.toLowerCase();
    if (lowerContent.includes('emergency') || lowerContent.includes('urgent')) return 'EMERGENCY';
    if (lowerContent.includes('high') || lowerContent.includes('serious')) return 'HIGH';
    if (lowerContent.includes('medium') || lowerContent.includes('moderate')) return 'MEDIUM';
    return 'LOW';
  }

  private extractRecommendations(content: string): string[] {
    // Simplified extraction - in production, use more sophisticated NLP
    const lines = content.split('\n');
    return lines
      .filter(line => line.includes('recommend') || line.includes('suggest') || line.includes('-'))
      .map(line => line.trim())
      .filter(line => line.length > 10)
      .slice(0, 5);
  }

  private extractTopics(content: string): string[] {
    // Simplified topic extraction
    const topics = ['stress', 'anxiety', 'depression', 'sleep', 'relationships', 'work', 'health'];
    return topics.filter(topic => content.toLowerCase().includes(topic));
  }

  private extractInsights(content: string): string {
    // Extract key insights from the response
    const sentences = content.split('.');
    const insightSentences = sentences.filter(sentence => 
      sentence.includes('insight') || sentence.includes('understand') || sentence.includes('recognize')
    );
    return insightSentences.slice(0, 2).join('. ').trim();
  }

  private parseMealPlanItems(content: string): any[] {
    // Simplified parsing - in production, use more sophisticated parsing
    return [
      {
        dayOfWeek: 0,
        mealType: 'BREAKFAST',
        foodName: 'Oatmeal with berries',
        quantity: 1,
        unit: 'serving',
        instructions: 'Cook oats with milk, top with fresh berries',
        orderIndex: 0,
      },
      // Add more parsed items...
    ];
  }

  private parseWorkoutExercises(content: string): any[] {
    // Simplified parsing - in production, use more sophisticated parsing
    return [
      {
        dayOfWeek: 1,
        exerciseName: 'Push-ups',
        exerciseType: 'STRENGTH',
        sets: 3,
        reps: '10-15',
        instructions: 'Keep your body straight and lower until chest nearly touches ground',
        orderIndex: 0,
      },
      // Add more parsed exercises...
    ];
  }
}

export const aiService = new AIService();