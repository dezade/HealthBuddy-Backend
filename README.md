# HealthBuddy Backend

A comprehensive AI-powered digital health companion backend API built with Node.js, Express, TypeScript, and Prisma.

## 🚀 Features

- **User Management**: Registration, authentication, profile management
- **Health Tracking**: Daily metrics, nutrition, exercise logging
- **AI Integration**: Symptom checking, mental health support, personalized plans
- **Smart Plans**: AI-generated meal plans and workout routines
- **Health Reports**: Automated weekly/monthly health summaries
- **Notifications**: Smart reminders and achievements
- **Healthcare Professional Portal**: Report sharing and collaboration
- **Security**: JWT authentication, password hashing, rate limiting
- **Scalable Architecture**: Clean code structure with proper separation of concerns

## 🛠️ Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with refresh tokens
- **AI Integration**: OpenAI GPT-4 for health insights
- **Email**: Nodemailer for transactional emails
- **Caching**: Redis (optional)
- **File Upload**: Multer with S3 support
- **Logging**: Winston
- **Testing**: Jest
- **Deployment**: Docker with Docker Compose

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 13+
- Redis (optional, for caching)
- OpenAI API key

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd healthbuddy-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Database Setup**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run database migrations
   npx prisma migrate deploy
   
   # Seed database with sample data
   npm run seed
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

## 🐳 Docker Deployment

1. **Using Docker Compose**
   ```bash
   # Build and start all services
   docker-compose up -d
   
   # View logs
   docker-compose logs -f app
   ```

2. **Manual Docker Build**
   ```bash
   # Build image
   docker build -t healthbuddy-backend .
   
   # Run container
   docker run -p 5001:5001 --env-file .env healthbuddy-backend
   ```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password` - Reset password
- `POST /api/v1/auth/verify-email` - Verify email address

### User Management
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update user profile
- `PUT /api/v1/users/change-password` - Change password
- `DELETE /api/v1/users/account` - Delete user account

### Health Tracking
- `POST /api/v1/health/metrics` - Add health metric
- `GET /api/v1/health/metrics` - Get health metrics
- `POST /api/v1/health/nutrition` - Add nutrition entry
- `GET /api/v1/health/nutrition` - Get nutrition entries
- `POST /api/v1/health/exercise` - Add exercise activity
- `GET /api/v1/health/exercise` - Get exercise activities
- `GET /api/v1/health/dashboard` - Get dashboard summary

### AI Services
- `POST /api/v1/ai/symptom-check` - AI symptom assessment
- `POST /api/v1/ai/mental-health-chat` - Mental health support chat
- `POST /api/v1/ai/generate-meal-plan` - Generate personalized meal plan
- `POST /api/v1/ai/generate-workout-plan` - Generate workout plan

### Plans Management
- `GET /api/v1/plans/meals` - Get meal plans
- `GET /api/v1/plans/meals/:id` - Get specific meal plan
- `PUT /api/v1/plans/meals/:id` - Update meal plan
- `DELETE /api/v1/plans/meals/:id` - Delete meal plan
- `GET /api/v1/plans/workouts` - Get workout plans
- `GET /api/v1/plans/workouts/:id` - Get specific workout plan
- `PUT /api/v1/plans/workouts/:id` - Update workout plan
- `DELETE /api/v1/plans/workouts/:id` - Delete workout plan

### Reports
- `POST /api/v1/reports/generate` - Generate health report
- `GET /api/v1/reports` - Get health reports
- `POST /api/v1/reports/share` - Share report with healthcare professional

### Notifications
- `GET /api/v1/notifications` - Get notifications
- `PUT /api/v1/notifications/:id/read` - Mark notification as read
- `PUT /api/v1/notifications/read-all` - Mark all notifications as read
- `DELETE /api/v1/notifications/:id` - Delete notification

## 🏗️ Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Route handlers
├── middleware/      # Custom middleware
├── models/          # Data models (Prisma)
├── routes/          # API routes
├── services/        # Business logic services
├── utils/           # Utility functions
├── validations/     # Input validation schemas
├── jobs/            # Background jobs
└── types/           # TypeScript type definitions
```

## 🔐 Security Features

- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting
- Input validation and sanitization
- CORS protection
- Helmet security headers
- SQL injection prevention (Prisma ORM)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run linting
npm run lint
```

## 📊 Database Schema

The application uses a comprehensive database schema including:

- **Users & Profiles**: User accounts and detailed health profiles
- **Health Metrics**: Daily health measurements and tracking
- **Nutrition**: Food intake logging with nutritional data
- **Exercise**: Workout activities and fitness tracking
- **AI Integration**: Symptom checks and mental health sessions
- **Plans**: Personalized meal and workout plans
- **Reports**: Generated health summaries and analytics
- **Notifications**: User alerts and reminders

## 🔄 Background Jobs

- **Health Report Generation**: Automated weekly/monthly reports
- **Reminder System**: Smart notifications for health activities
- **Data Cleanup**: Automated cleanup of expired tokens and old data

## 🌍 Environment Variables

Key environment variables (see `.env.example`):

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: JWT signing secret
- `OPENAI_API_KEY`: OpenAI API key for AI features
- `SMTP_*`: Email configuration
- `FRONTEND_URL`: Frontend application URL

## 📈 Monitoring & Logging

- Winston logging with multiple transport options
- Request/response logging
- Error tracking and reporting
- Performance monitoring capabilities

## 🚀 Deployment

The application is production-ready with:

- Docker containerization
- Health check endpoints
- Graceful shutdown handling
- Database migration support
- Environment-based configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please contact the development team or create an issue in the repository.
