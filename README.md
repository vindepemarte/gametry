# HappyStats

A simplified personal data tracking application with beautiful charts and insights.

## Features

- **User Authentication & Tiers**
  - Free Account: Up to 3 charts
  - Monthly Subscription: €1 first month, then €9.99/month - Unlimited charts
  - Lifetime Access: €99.99 one-time payment - Lifetime access with all features

- **User Dashboard**
  - View all created charts
  - Create new charts
  - Edit existing charts
  - Filter charts by category
  - Search for charts by name

- **Chart Functionality**
  - Chart creation with name and category
  - Data points with measurement, date, and name
  - Automatic trending lines
  - Full-view mode for detailed analysis
  - Edit data points and add new ones
  - Filter data points by date range

- **Data Import/Export**
  - Export chart data to CSV
  - Import charts from CSV files

- **Modern UI/UX**
  - Responsive design
  - Built with Next.js 15, TypeScript, and Tailwind CSS
  - shadcn/ui components for consistent design
  - Real-time chart visualization with Recharts

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Node.js + Next.js API Routes
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: NextAuth.js
- **Payments**: Stripe
- **Charts**: Recharts
- **UI Components**: shadcn/ui
- **Deployment**: Docker + Coolify

## Quick Start

### Development

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
4. Set up the database:
   ```bash
   npm run db:push
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

### Production Deployment with Coolify

1. **Environment Variables**: Set up your production environment variables in `.env.production`

2. **Docker Build**: The application is containerized with Docker
   ```bash
   docker build -t happystats .
   ```

3. **Coolify Configuration**:
   - Create a new application in Coolify
   - Connect your Git repository
   - Use the provided Dockerfile
   - Set environment variables from `.env.production`
   - Configure port 3000
   - Set up persistent storage for the database (if using SQLite)

4. **Stripe Setup**:
   - Create Stripe products and prices:
     - Monthly subscription: €9.99/month
     - First month special: €1.00
     - Lifetime access: €99.99 one-time
   - Set up webhooks for:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
   - Configure webhook endpoint: `https://your-domain.com/api/webhooks/stripe`

5. **Database Migration** (if using PostgreSQL):
   - Update `DATABASE_URL` in environment variables
   - Run migrations:
     ```bash
     npm run db:migrate
     ```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Environment (development/production) | Yes |
| `NEXTAUTH_SECRET` | Secret for NextAuth.js | Yes |
| `NEXTAUTH_URL` | URL of your application | Yes |
| `DATABASE_URL` | Database connection string | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | Yes |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Yes |
| `STRIPE_MONTHLY_PRICE_ID` | Stripe monthly price ID | Yes |
| `STRIPE_FIRST_MONTH_PRICE_ID` | Stripe first month price ID | Yes |
| `STRIPE_LIFETIME_PRICE_ID` | Stripe lifetime price ID | Yes |

## API Endpoints

### Authentication
- `POST /api/auth/[...nextauth]` - NextAuth authentication
- `GET /api/auth/session` - Get current session

### Charts
- `GET /api/charts` - Get user's charts
- `POST /api/charts` - Create new chart
- `GET /api/charts/[id]` - Get specific chart
- `PUT /api/charts/[id]` - Update chart
- `DELETE /api/charts/[id]` - Delete chart
- `POST /api/charts/import` - Import chart from CSV

### Data Points
- `GET /api/charts/[id]/data-points` - Get chart's data points
- `POST /api/charts/[id]/data-points` - Add data point
- `DELETE /api/charts/[id]/data-points/[dataPointId]` - Delete data point

### Payments
- `POST /api/checkout/create-session` - Create Stripe checkout session
- `POST /api/webhooks/stripe` - Handle Stripe webhooks

## Database Schema

### Users
- `id` - Primary key
- `email` - User email (unique)
- `name` - User display name
- `subscriptionTier` - FREE, MONTHLY, or LIFETIME
- `stripeCustomerId` - Stripe customer ID
- `stripeSubscriptionId` - Stripe subscription ID
- `createdAt`, `updatedAt` - Timestamps

### Charts
- `id` - Primary key
- `name` - Chart name
- `category` - Chart category
- `description` - Optional description
- `userId` - Foreign key to user
- `createdAt`, `updatedAt` - Timestamps

### Data Points
- `id` - Primary key
- `name` - Data point name
- `measurement` - Numeric measurement
- `date` - Date of measurement
- `chartId` - Foreign key to chart
- `createdAt`, `updatedAt` - Timestamps

### Subscriptions
- `id` - Primary key
- `userId` - Foreign key to user
- `type` - MONTHLY or LIFETIME
- `status` - ACTIVE, CANCELLED, or EXPIRED
- `stripePriceId` - Stripe price ID
- `stripeSubscriptionId` - Stripe subscription ID
- `currentPeriodStart`, `currentPeriodEnd` - Subscription period
- `createdAt`, `updatedAt` - Timestamps

## CSV Import Format

For importing charts via CSV, use the following format:

```csv
Name,Measurement,Date
Morning Weight,70.5,2024-01-01
Evening Weight,71.0,2024-01-01
Morning Weight,70.3,2024-01-02
```

## Security Considerations

1. **Environment Variables**: Never commit sensitive data to version control
2. **Database**: Use proper connection strings and consider connection pooling
3. **Authentication**: Use strong NextAuth secrets and consider additional security measures
4. **Stripe**: Use test keys in development, live keys in production
5. **Webhooks**: Verify webhook signatures to ensure requests are from Stripe
6. **Rate Limiting**: Consider implementing rate limiting for API endpoints
7. **CORS**: Configure CORS properly for your domain

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.