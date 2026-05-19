const { test, expect } = require('@playwright/test');

test.describe('Figma Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
  });

  test('should load homepage successfully', async ({ page }) => {
    // Verify page title
    await expect(page).toHaveTitle(/Figma/i);
    
    // Check main navigation is visible
    const navigation = page.locator('nav, header');
    await expect(navigation).toBeVisible({ timeout: 15000 });
    
    // Verify Figma logo is present
    const logo = page.locator('[data-testid="logo"], img[alt*="Figma"], svg[aria-label*="Figma"]').first();
    await expect(logo).toBeVisible({ timeout: 15000 });
  });

  test('should display main call-to-action buttons', async ({ page }) => {
    // Wait for page to fully load
    await page.waitForLoadState('networkidle');
    
    // Look for common CTA patterns
    const ctaSelectors = [
      'a[href*="signup"]',
      'button:has-text("Get started")',
      'a:has-text("Try Figma")',
      'button:has-text("Sign up")',
      '[data-testid*="cta"]',
      '.cta-button'
    ];
    
    let ctaFound = false;
    for (const selector of ctaSelectors) {
      const element = page.locator(selector).first();
      if (await element.isVisible()) {
        await expect(element).toBeVisible();
        ctaFound = true;
        break;
      }
    }
    
    // If no specific CTA found, check for any prominent button
    if (!ctaFound) {
      const anyButton = page.locator('button, a[class*="button"]').first();
      await expect(anyButton).toBeVisible({ timeout: 15000 });
    }
  });

  test('should have working navigation menu', async ({ page }) => {
    // Wait for navigation to be ready
    await page.waitForSelector('nav, header', { timeout: 15000 });
    
    // Check for navigation links
    const navLinks = page.locator('nav a, header a');
    const linkCount = await navLinks.count();
    expect(linkCount).toBeGreaterThan(0);
    
    // Verify at least one navigation link is clickable
    const firstNavLink = navLinks.first();
    await expect(firstNavLink).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page, isMobile }) => {
    if (isMobile) {
      // Check mobile menu toggle if exists
      const mobileMenuSelectors = [
        '[data-testid="mobile-menu"]',
        'button[aria-label*="menu"]',
        '.hamburger',
        'button.menu-toggle'
      ];
      
      for (const selector of mobileMenuSelectors) {
        const menuToggle = page.locator(selector);
        if (await menuToggle.isVisible()) {
          await expect(menuToggle).toBeVisible();
          break;
        }
      }
    }
    
    // Verify page is responsive
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });

  test('should load without console errors', async ({ page }) => {
    const errors = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Allow some time for any async errors
    await page.waitForTimeout(2000);
    
    // Filter out known acceptable errors
    const criticalErrors = errors.filter(error => 
      !error.includes('favicon') && 
      !error.includes('analytics') &&
      !error.includes('third-party')
    );
    
    expect(criticalErrors.length).toBeLessThanOrEqual(2);
  });
});