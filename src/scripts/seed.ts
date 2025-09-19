import { PrismaClient } from '@prisma/client';
import { AuthUtils } from '@/utils/auth';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await AuthUtils.hashPassword('admin123456');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@healthbuddy.com' },
    update: {},
    create: {
      email: 'admin@healthbuddy.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isEmailVerified: true,
    },
  });

  // Create admin profile
  await prisma.userProfile.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
    },
  });

  // Create test user
  const userPassword = await AuthUtils.hashPassword('user123456');
  const testUser = await prisma.user.upsert({
    where: { email: 'test@healthbuddy.com' },
    update: {},
    create: {
      email: 'test@healthbuddy.com',
      passwordHash: userPassword,
      firstName: 'Test',
      lastName: 'User',
      dateOfBirth: new Date('1990-01-01'),
      gender: 'MALE',
      height: 175.5,
      activityLevel: 'MODERATELY_ACTIVE',
      isEmailVerified: true,
    },
  });

  // Create test user profile
  await prisma.userProfile.upsert({
    where: { userId: testUser.id },
    update: {},
    create: {
      userId: testUser.id,
      currentWeight: 75.0,
      goalWeight: 70.0,
      fitnessGoals: ['lose_weight', 'improve_endurance'],
      dietaryPreferences: ['vegetarian'],
      preferredLanguage: 'en',
      timezone: 'UTC',
    },
  });

  // Create healthcare professional
  const hcpPassword = await AuthUtils.hashPassword('hcp123456');
  const hcp = await prisma.user.upsert({
    where: { email: 'doctor@healthbuddy.com' },
    update: {},
    create: {
      email: 'doctor@healthbuddy.com',
      passwordHash: hcpPassword,
      firstName: 'Dr. Jane',
      lastName: 'Smith',
      role: 'HEALTHCARE_PROFESSIONAL',
      isEmailVerified: true,
    },
  });

  // Create healthcare professional profile
  await prisma.userProfile.upsert({
    where: { userId: hcp.id },
    update: {},
    create: {
      userId: hcp.id,
    },
  });

  await prisma.healthcareProfessionalProfile.upsert({
    where: { userId: hcp.id },
    update: {},
    create: {
      userId: hcp.id,
      licenseNumber: 'MD12345',
      specialization: 'General Medicine',
      yearsOfExperience: 10,
      hospitalAffiliation: 'City General Hospital',
      verificationStatus: 'VERIFIED',
      canAccessReports: true,
    },
  });

  // Add sample health metrics for test user
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    await prisma.healthMetric.create({
      data: {
        userId: testUser.id,
        date,
        weight: 75.0 - (i * 0.1),
        sleepHours: 7 + Math.random() * 2,
        waterIntake: 2.0 + Math.random(),
        stressLevel: Math.floor(Math.random() * 10) + 1,
        moodRating: Math.floor(Math.random() * 10) + 1,
        energyLevel: Math.floor(Math.random() * 10) + 1,
      },
    });
  }

  // Add sample nutrition data
  await prisma.dailyNutrition.create({
    data: {
      userId: testUser.id,
      date: today,
      mealType: 'BREAKFAST',
      foodName: 'Oatmeal with berries',
      quantity: 1,
      unit: 'serving',
      calories: 350,
      protein: 12,
      carbohydrates: 60,
      fat: 8,
      fiber: 8,
    },
  });

  // Add sample exercise
  await prisma.exerciseActivity.create({
    data: {
      userId: testUser.id,
      date: today,
      exerciseName: 'Morning Run',
      exerciseType: 'CARDIO',
      durationMinutes: 30,
      caloriesBurned: 300,
      intensity: 'MODERATE',
      distance: 5.0,
      notes: 'Felt good today!',
    },
  });

  console.log('✅ Database seeding completed!');
  console.log('👤 Admin user: admin@healthbuddy.com / admin123456');
  console.log('👤 Test user: test@healthbuddy.com / user123456');
  console.log('👩‍⚕️ Healthcare professional: doctor@healthbuddy.com / hcp123456');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });