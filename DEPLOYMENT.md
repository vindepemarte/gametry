# HappyStats Deployment Guide

## Quick Start for Coolify Deployment

### 1. Prerequisites
- Node.js 18+ (for local testing)
- Docker (for production deployment)
- Coolify account
- Stripe account (for payments)

### 2. Environment Variables Setup

Create a `.env.production` file with the following variables:

```bash
# Application
NODE_ENV=production
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-super-secret-key-here-change-in-production

# Database (SQLite for simple deployment)
DATABASE_URL=file:/app/db/custom.db

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
STRIPE_MONTHLY_PRICE_ID=price_your_monthly_price_id_here
STRIPE_FIRST_MONTH_PRICE_ID=price_your_first_month_price_id_here
STRIPE_LIFETIME_PRICE_ID=price_your_lifetime_price_id_here
```

### 3. Coolify Deployment Steps

#### Step 1: Create Application in Coolify
1. Log in to your Coolify dashboard
2. Click "New Application"
3. Select "Git" as the source
4. Connect your repository
5. Select the branch to deploy

#### Step 2: Configure Build Settings
- **Build Pack**: Dockerfile
- **Dockerfile Path**: `./Dockerfile`
- **Build Context**: `.`

#### Step 3: Set Environment Variables
In Coolify, add all the environment variables from your `.env.production` file.

#### Step 4: Configure Port
- **Container Port**: `3000`
- **Public Port**: `3000`

#### Step 5: Persistent Storage (for SQLite)
Add a persistent volume:
- **Path**: `/app/db`
- **Type**: `Volume`
- **Mount Path**: `/app/db`

#### Step 6: Deploy
Click "Deploy" and wait for the build to complete.

### 4. Stripe Setup

#### Create Products and Prices in Stripe Dashboard:

1. **Monthly Subscription Product**
   - Name: "HappyStats Monthly"
   - Description: "Unlimited charts and priority support"
   - Price: €9.99/month
   
2. **First Month Special Price**
   - Name: "HappyStats Monthly - First Month"
   - Description: "First month special offer"
   - Price: €1.00 (one-time)
   
3. **Lifetime Access Product**
   - Name: "HappyStats Lifetime"
   - Description: "Lifetime access with all features"
   - Price: €99.99 (one-time)

#### Configure Webhooks:
1. Go to Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://your-domain.com/api/webhooks/stripe`
3. Listen for events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy the webhook secret and add it to your environment variables

### 5. Post-Deployment Checks

#### Verify the Application:
1. Visit your domain
2. Test sign up / sign in
3. Create a chart
4. Add data points
5. Test CSV export

#### Test Payments (Test Mode):
1. Try upgrading with Stripe test cards
2. Verify webhook events are received
3. Check user tier updates

### 6. Production Switch

#### Switch to Live Stripe Keys:
1. Create live products and prices in Stripe
2. Update environment variables with live keys
3. Update webhook endpoint URL
4. Redeploy the application

#### Test Live Payments:
1. Use real Stripe test cards
2. Verify the complete payment flow
3. Check subscription management

## Troubleshooting

### Common Issues:

#### 1. Build Failures
- **Issue**: Docker build fails
- **Solution**: Check if all dependencies are in package.json, ensure .dockerignore is properly configured

#### 2. Database Issues
- **Issue**: SQLite database not persistent
- **Solution**: Ensure persistent volume is configured in Coolify for `/app/db`

#### 3. Authentication Issues
- **Issue**: NextAuth not working
- **Solution**: Verify NEXTAUTH_SECRET and NEXTAUTH_URL are correctly set

#### 4. Payment Issues
- **Issue**: Stripe payments not working
- **Solution**: Verify all Stripe keys and webhook secrets are correct

#### 5. Font Loading Issues
- **Issue**: Google Fonts not loading
- **Solution**: The application uses system fonts now, this should be resolved

### Health Check

Add health check endpoint in Coolify:
- **Path**: `/api/health`
- **Interval**: `30s`
- **Timeout**: `10s`
- **Retries**: `3`

## Local Development

To run the application locally:

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Generate Prisma client
npm run db:push

# Start development server
npm run dev
```

## Database Migration (Optional PostgreSQL)

For production with PostgreSQL:

1. **Update DATABASE_URL**:
   ```bash
   DATABASE_URL=postgresql://username:password@localhost:5432/happystats
   ```

2. **Run migrations**:
   ```bash
   npm run db:migrate
   ```

3. **Update Coolify environment variables** with the new DATABASE_URL

## Security Considerations

1. **Environment Variables**: Never commit sensitive data to version control
2. **HTTPS**: Always use HTTPS in production
3. **Stripe Keys**: Use test keys in development, live keys in production
4. **Webhooks**: Always verify webhook signatures
5. **Database**: Use strong passwords for PostgreSQL
6. **Rate Limiting**: Consider implementing rate limiting for API endpoints

## Backup Strategy

### SQLite Backup:
- Regularly backup the `/app/db` directory
- Use Coolify's backup features or external backup solutions

### PostgreSQL Backup:
- Use `pg_dump` for regular backups
- Set up automated backup scripts

## Monitoring

1. **Application Logs**: Use Coolify's log viewer
2. **Error Tracking**: Consider adding Sentry or similar
3. **Performance**: Monitor response times and resource usage
4. **User Activity**: Track user signups and subscription changes

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the logs in Coolify
3. Check Stripe dashboard for payment issues
4. Verify environment variables are correctly set