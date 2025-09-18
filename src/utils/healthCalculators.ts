export class HealthCalculators {
  static calculateBMI(weight: number, height: number): number {
    // weight in kg, height in cm
    const heightInMeters = height / 100;
    return Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
  }

  static getBMICategory(bmi: number): string {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal weight';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  }

  static calculateBMR(weight: number, height: number, age: number, gender: string): number {
    // Mifflin-St Jeor Equation
    const baseMetabolism = (10 * weight) + (6.25 * height) - (5 * age);
    return gender === 'MALE' ? baseMetabolism + 5 : baseMetabolism - 161;
  }

  static calculateTDEE(bmr: number, activityLevel: string): number {
    const multipliers = {
      SEDENTARY: 1.2,
      LIGHTLY_ACTIVE: 1.375,
      MODERATELY_ACTIVE: 1.55,
      VERY_ACTIVE: 1.725,
      EXTREMELY_ACTIVE: 1.9,
    };
    
    return Math.round(bmr * (multipliers[activityLevel as keyof typeof multipliers] || 1.2));
  }

  static calculateWaterIntakeRecommendation(weight: number, activityLevel: string): number {
    // Base recommendation: 35ml per kg of body weight
    let baseIntake = (weight * 35) / 1000; // Convert to liters
    
    // Adjust for activity level
    if (activityLevel === 'VERY_ACTIVE' || activityLevel === 'EXTREMELY_ACTIVE') {
      baseIntake += 0.5; // Add 500ml for high activity
    }
    
    return Number(baseIntake.toFixed(1));
  }

  static calculateIdealWeight(height: number, gender: string): { min: number; max: number } {
    // Using BMI 18.5-24.9 as healthy range
    const heightInMeters = height / 100;
    const min = Number((18.5 * heightInMeters * heightInMeters).toFixed(1));
    const max = Number((24.9 * heightInMeters * heightInMeters).toFixed(1));
    
    return { min, max };
  }
}