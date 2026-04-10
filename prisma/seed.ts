import { PrismaClient, Difficulty, MuscleGroup } from '@prisma/client';

const prisma = new PrismaClient();

// Exercise data for seeding
const exercises = [
  // Beginner Exercises
  {
    name: 'Push-ups',
    description: 'Classic bodyweight exercise for chest, shoulders, and triceps',
    difficulty: Difficulty.BEGINNER,
    muscleGroups: [MuscleGroup.CHEST, MuscleGroup.SHOULDERS, MuscleGroup.TRICEPS],
    duration: 5,
    calories: 30,
  },
  {
    name: 'Bodyweight Squats',
    description: 'Fundamental lower body exercise targeting quads, hamstrings, and glutes',
    difficulty: Difficulty.BEGINNER,
    muscleGroups: [MuscleGroup.QUADS, MuscleGroup.HAMSTRINGS, MuscleGroup.GLUTES],
    duration: 5,
    calories: 35,
  },
  {
    name: 'Plank',
    description: 'Isometric core exercise for building abdominal strength',
    difficulty: Difficulty.BEGINNER,
    muscleGroups: [MuscleGroup.CORE],
    duration: 3,
    calories: 15,
  },
  {
    name: 'Lunges',
    description: 'Single-leg exercise for balance and lower body strength',
    difficulty: Difficulty.BEGINNER,
    muscleGroups: [MuscleGroup.QUADS, MuscleGroup.GLUTES, MuscleGroup.HAMSTRINGS],
    duration: 5,
    calories: 30,
  },
  {
    name: 'Jumping Jacks',
    description: 'Cardio warm-up exercise for full body',
    difficulty: Difficulty.BEGINNER,
    muscleGroups: [MuscleGroup.CARDIO, MuscleGroup.FULL_BODY],
    duration: 5,
    calories: 50,
  },
  {
    name: 'Glute Bridges',
    description: 'Isolation exercise for glutes and hamstrings',
    difficulty: Difficulty.BEGINNER,
    muscleGroups: [MuscleGroup.GLUTES, MuscleGroup.HAMSTRINGS],
    duration: 5,
    calories: 25,
  },
  {
    name: 'Mountain Climbers',
    description: 'Dynamic cardio and core exercise',
    difficulty: Difficulty.BEGINNER,
    muscleGroups: [MuscleGroup.CORE, MuscleGroup.CARDIO],
    duration: 5,
    calories: 45,
  },
  {
    name: 'Walking',
    description: 'Low-impact cardio exercise',
    difficulty: Difficulty.BEGINNER,
    muscleGroups: [MuscleGroup.CARDIO, MuscleGroup.CALVES],
    duration: 30,
    calories: 150,
  },

  // Intermediate Exercises
  {
    name: 'Pull-ups',
    description: 'Upper body pulling exercise for back and biceps',
    difficulty: Difficulty.INTERMEDIATE,
    muscleGroups: [MuscleGroup.BACK, MuscleGroup.BICEPS, MuscleGroup.FOREARMS],
    duration: 5,
    calories: 40,
  },
  {
    name: 'Dips',
    description: 'Bodyweight exercise for triceps and chest',
    difficulty: Difficulty.INTERMEDIATE,
    muscleGroups: [MuscleGroup.TRICEPS, MuscleGroup.CHEST, MuscleGroup.SHOULDERS],
    duration: 5,
    calories: 35,
  },
  {
    name: 'Burpees',
    description: 'Full body cardio and strength exercise',
    difficulty: Difficulty.INTERMEDIATE,
    muscleGroups: [MuscleGroup.FULL_BODY, MuscleGroup.CARDIO],
    duration: 5,
    calories: 60,
  },
  {
    name: 'Russian Twists',
    description: 'Rotational core exercise for obliques',
    difficulty: Difficulty.INTERMEDIATE,
    muscleGroups: [MuscleGroup.CORE],
    duration: 5,
    calories: 30,
  },
  {
    name: 'Box Jumps',
    description: 'Plyometric exercise for explosive leg power',
    difficulty: Difficulty.INTERMEDIATE,
    muscleGroups: [MuscleGroup.QUADS, MuscleGroup.GLUTES, MuscleGroup.CALVES],
    duration: 5,
    calories: 50,
  },
  {
    name: 'Bicycle Crunches',
    description: 'Dynamic core exercise targeting obliques and abs',
    difficulty: Difficulty.INTERMEDIATE,
    muscleGroups: [MuscleGroup.CORE],
    duration: 5,
    calories: 35,
  },
  {
    name: 'Running',
    description: 'Cardiovascular endurance exercise',
    difficulty: Difficulty.INTERMEDIATE,
    muscleGroups: [MuscleGroup.CARDIO, MuscleGroup.CALVES, MuscleGroup.QUADS],
    duration: 30,
    calories: 300,
  },

  // Advanced Exercises
  {
    name: 'Muscle-ups',
    description: 'Advanced gymnastics movement combining pull-up and dip',
    difficulty: Difficulty.ADVANCED,
    muscleGroups: [MuscleGroup.BACK, MuscleGroup.BICEPS, MuscleGroup.TRICEPS, MuscleGroup.SHOULDERS],
    duration: 5,
    calories: 50,
  },
  {
    name: 'Handstand Push-ups',
    description: 'Advanced shoulder strength exercise',
    difficulty: Difficulty.ADVANCED,
    muscleGroups: [MuscleGroup.SHOULDERS, MuscleGroup.TRICEPS, MuscleGroup.CORE],
    duration: 5,
    calories: 40,
  },
  {
    name: 'Pistol Squats',
    description: 'Single-leg squat requiring balance and strength',
    difficulty: Difficulty.ADVANCED,
    muscleGroups: [MuscleGroup.QUADS, MuscleGroup.GLUTES, MuscleGroup.CORE],
    duration: 5,
    calories: 45,
  },
  {
    name: 'Dragon Flags',
    description: 'Advanced core exercise popularized by Bruce Lee',
    difficulty: Difficulty.ADVANCED,
    muscleGroups: [MuscleGroup.CORE],
    duration: 5,
    calories: 35,
  },
  {
    name: 'Sprinting',
    description: 'High-intensity anaerobic cardio',
    difficulty: Difficulty.ADVANCED,
    muscleGroups: [MuscleGroup.CARDIO, MuscleGroup.QUADS, MuscleGroup.HAMSTRINGS, MuscleGroup.GLUTES],
    duration: 15,
    calories: 200,
  },
  {
    name: 'Rope Climbing',
    description: 'Full body strength and endurance exercise',
    difficulty: Difficulty.ADVANCED,
    muscleGroups: [MuscleGroup.BACK, MuscleGroup.BICEPS, MuscleGroup.FOREARMS, MuscleGroup.CORE],
    duration: 10,
    calories: 80,
  },
];

async function main() {
  console.log('🌱 Seeding exercises...');

  // Delete existing exercises (optional - comment out if you want to keep existing data)
  // await prisma.exercise.deleteMany();

  // Create exercises
  for (const exercise of exercises) {
    await prisma.exercise.upsert({
      where: { name: exercise.name },
      update: {},
      create: exercise,
    });
    console.log(`✅ Created: ${exercise.name}`);
  }

  console.log('🎉 Seeding completed!');
  console.log(`📊 Total exercises: ${exercises.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });