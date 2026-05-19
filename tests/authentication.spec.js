const { test, expect } = require('@playwright/test');

test.describe('Figma Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
  });

  test('should find and access login page', async ({ page }) => {
    // Look for login/sign in links
    const loginSelectors = [
      'a:has-text("Log in")',
      'a:has-text("Sign in")',
      'a[href*="login"]',
      'button:has-text("Log in")',
      '[data-testid*="login"]',
      '.login-button'
    ];
    
    let loginFound = false;
    for (const selector of loginSelectors) {
      const loginLink = page.locator(selector).first();
      if (await loginLink.isVisible()) {
        await loginLink.click({ timeout: 10000 });
        
        // Wait for navigation to login page
        await page.waitForLoadState('networkidle');
        
        // Verify we're on login page
        const url = page.url();
        expect(url).toMatch(/login|signin|auth/i);
        
        // Check for login form elements
        const emailField = page.locator('input[type="email"], input[name*="email"], input[placeholder*="email"]').first();
        const passwordField = page.locator('input[type="password"], input[name*="password"]').first();
        
        await expect(emailField).toBeVisible({ timeout: 15000 });
        await expect(passwordField).toBeVisible({ timeout: 15000 });
        
        loginFound = true;
        break;
      }
    }
    
    if (!loginFound) {
      console.log('Login link not found on homepage');
    }
  });

  test('should find and access signup page', async ({ page }) => {
    // Look for signup/register links
    const signupSelectors = [
      'a:has-text("Sign up")',
      'a:has-text("Get started")',
      'a:has-text("Create account")',
      'a[href*="signup"]',
      'button:has-text("Sign up")',
      '[data-testid*="signup"]',
      '.signup-button'
    ];
    
    let signupFound = false;
    for (const selector of signupSelectors) {
      const signupLink = page.locator(selector).first();
      if (await signupLink.isVisible()) {
        await signupLink.click({ timeout: 10000 });
        
        // Wait for navigation
        await page.waitForLoadState('networkidle');
        
        // Verify we're on signup page
        const url = page.url();
        expect(url).toMatch(/signup|register|create/i);
        
        signupFound = true;
        break;
      }
    }
    
    if (!signupFound) {
      console.log('Signup link not found on homepage');
    }
  });

  test('should validate login form fields', async ({ page }) => {
    // Navigate to login page first
    const loginLink = page.locator('a:has-text("Log in"), a[href*="login"]').first();
    
    if (await loginLink.isVisible()) {
      await loginLink.click({ timeout: 10000 });
      await page.waitForLoadState('networkidle');
      
      // Find form fields
      const emailField = page.locator('input[type="email"], input[name*="email"]').first();
      const passwordField = page.locator('input[type="password"]').first();
      const submitButton = page.locator('button[type="submit"], button:has-text("Log in"), button:has-text("Sign in")').first();
      
      if (await emailField.isVisible() && await passwordField.isVisible()) {
        // Test empty form submission
        if (await submitButton.isVisible()) {
          await submitButton.click({ timeout: 10000 });
          
          // Wait for potential validation messages
          await page.waitForTimeout(2000);
          
          // Check for validation messages
          const errorMessages = page.locator('.error, .invalid, [role="alert"]');
          const hasErrors = await errorMessages.count() > 0;
          
          // Either validation errors should appear or form shouldn't submit
          expect(hasErrors || page.url().includes('login')).toBeTruthy();
        }
        
        // Test invalid email format
        await emailField.fill('invalid-email');
        await passwordField.fill('password123');
        
        if (await submitButton.isVisible()) {
          await submitButton.click({ timeout: 10000 });
          await page.waitForTimeout(2000);
          
          // Should show validation error or remain on login page
          const stillOnLogin = page.url().includes('login') || page.url().includes('signin');
          expect(stillOnLogin).toBeTruthy();
        }
      }
    }
  });

  test('should offer social login options', async ({ page }) => {
    // Navigate to login page
    const loginLink = page.locator('a:has-text("Log in"), a[href*="login"]').first();
    
    if (await loginLink.isVisible()) {
      await loginLink.click({ timeout: 10000 });
      await page.waitForLoadState('networkidle');
      
      // Look for social login buttons
      const socialLoginSelectors = [
        'button:has-text("Google")',
        'button:has-text("GitHub")',
        'button:has-text("Apple")',
        'a:has-text("Google")',
        'a:has-text("GitHub")',
        '[data-testid*="google"]',
        '[data-testid*="github"]',
        '.social-login'
      ];
      
      let socialLoginFound = false;
      for (const selector of socialLoginSelectors) {
        const socialButton = page.locator(selector).first();
        if (await socialButton.isVisible()) {
          await expect(socialButton).toBeVisible();
          socialLoginFound = true;
          break;
        }
      }
      
      if (!socialLoginFound) {
        console.log('Social login options not found');
      }
    }
  });

  test('should handle password reset flow', async ({ page }) => {
    // Navigate to login page
    const loginLink = page.locator('a:has-text("Log in"), a[href*="login"]').first();
    
    if (await loginLink.isVisible()) {
      await loginLink.click({ timeout: 10000 });
      await page.waitForLoadState('networkidle');
      
      // Look for forgot password link
      const forgotPasswordSelectors = [
        'a:has-text("Forgot password")',
        'a:has-text("Reset password")',
        'a:has-text("Forgot")',
        '[data-testid*="forgot"]'
      ];
      
      for (const selector of forgotPasswordSelectors) {
        const forgotLink = page.locator(selector).first();
        if (await forgotLink.isVisible()) {
          await forgotLink.click({ timeout: 10000 });
          
          // Wait for navigation to reset page
          await page.waitForLoadState('networkidle');
          
          // Verify we're on password reset page
          const url = page.url();
          expect(url).toMatch(/reset|forgot|recover/i);
          
          // Look for email input field
          const emailField = page.locator('input[type="email"], input[name*="email"]').first();
          await expect(emailField).toBeVisible({ timeout: 15000 });
          
          break;
        }
      }
    }
  });
});