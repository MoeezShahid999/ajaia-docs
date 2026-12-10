import { AppDataSource } from '../data-source';
import { User } from '../entities/user.entity';

const firstNames = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Christopher', 'Karen', 'Daniel', 'Nancy', 'Matthew', 'Lisa',
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris',
];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generateRandomUser(): { name: string; email: string } {
  const firstName = getRandomElement(firstNames);
  const lastName = getRandomElement(lastNames);
  const name = `${firstName} ${lastName}`;
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 1000)}@example.com`;
  
  return { name, email };
}

export async function seedUsers() {
  try {
    console.log('🌱 Starting user seeding...');
    
    // Initialize data source
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('✓ Database connection established');
    }

    const userRepository = AppDataSource.getRepository(User);

    // Check if users already exist
    const existingCount = await userRepository.count();
    if (existingCount > 0) {
      console.log(`⚠️  Found ${existingCount} existing users. Skipping seed.`);
      console.log('💡 To re-seed, truncate the users table first.');
      await AppDataSource.destroy();
      return;
    }

    // Generate 10 random users
    const users: User[] = [];
    const usedEmails = new Set<string>();

    console.log('📝 Generating 10 random users...');
    
    while (users.length < 10) {
      const userData = generateRandomUser();
      
      // Ensure unique email
      if (!usedEmails.has(userData.email)) {
        const user = userRepository.create(userData);
        users.push(user);
        usedEmails.add(userData.email);
      }
    }

    // Save all users
    await userRepository.save(users);
    
    console.log('✅ Successfully seeded 10 users:');
    console.log('');
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.name} (${user.email})`);
    });
    console.log('');
    console.log('🎉 Seeding complete!');

    // Close connection
    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
}

// Run seeder if executed directly
if (require.main === module) {
  seedUsers();
}
