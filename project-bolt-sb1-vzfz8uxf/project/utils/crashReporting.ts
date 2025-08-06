// Mock crash reporting service
// In production, you would integrate with Sentry or Firebase Crashlytics

export class CrashReporter {
  static init() {
    // Initialize crash reporting service
    console.log('Crash reporting initialized');
  }

  static logError(error: Error, context?: string) {
    console.error('Crash Report:', { error: error.message, context, stack: error.stack });
    // In production, send to your crash reporting service
  }

  static logMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
    console.log(`[${level.toUpperCase()}] ${message}`);
    // In production, send to your analytics service
  }

  static setUser(userId: string, email: string) {
    console.log('User context set:', { userId, email });
    // In production, set user context in crash reporting service
  }
}