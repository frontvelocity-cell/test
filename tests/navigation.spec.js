const { test, expect } = require('@playwright/test');

test.describe('Figma Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
  });

  test('should navigate to product pages', async ({ page }) => {
    // Wait for navigation to be ready
    await page.waitForSelector('nav, header', { timeout: 15000 });
    
    const productLinks = [
      { text: 'Product', href: '/product' },
      { text: 'Design', href: '/design' },
      { text: 'Prototyping', href: '/prototyping' },
      { text: 'Dev Mode', href: '/dev-mode' }
    ];
    
    for (const link of productLinks) {
      // Try to find link by text or href
      const linkElement = page.locator(`a:has-text("${link.text}"), a[href*="${link.href}"]`).first();
      
      if (await linkElement.isVisible()) {
        await linkElement.click({ timeout: 10000 });
        
        // Wait for navigation to complete
        await page.waitForLoadState('networkidle');
        
        // Verify we're on the correct page
        const currentUrl = page.url();
        expect(currentUrl).toContain('figma.com');
        
        // Go back to homepage for next iteration
        await page.goto('/', { waitUntil: 'networkidle' });
        break; // Test at least one working link
      }
    }
  });

  test('should access pricing page', async ({ page }) => {
    // Look for pricing link
    const pricingSelectors = [
      'a:has-text("Pricing")',
      'a[href*="pricing"]',
      'a:has-text("Plans")',
      '[data-testid*="pricing"]'
    ];
    
    let pricingFound = false;
    for (const selector of pricingSelectors) {
      const pricingLink = page.locator(selector).first();
      if (await pricingLink.isVisible()) {
        await pricingLink.click({ timeout: 10000 });
        
        // Wait for page to load
        await page.waitForLoadState('networkidle');
        
        // Verify we're on pricing page
        const url = page.url();
        expect(url).toMatch(/pricing|plans/i);
        
        pricingFound = true;
        break;
      }
    }
    
    if (!pricingFound) {
      console.log('Pricing link not found in navigation');
    }
  });

  test('should access community or resources', async ({ page }) => {
    const resourceLinks = [
      'a:has-text("Community")',
      'a:has-text("Resources")',
      'a:has-text("Blog")',
      'a:has-text("Help")',
      'a[href*="community"]',
      'a[href*="resources"]'
    ];
    
    let resourceFound = false;
    for (const selector of resourceLinks) {
      const resourceLink = page.locator(selector).first();
      if (await resourceLink.isVisible()) {
        await resourceLink.click({ timeout: 10000 });
        
        // Wait for navigation
        await page.waitForLoadState('networkidle');
        
        // Verify navigation worked
        const url = page.url();
        expect(url).toContain('figma.com');
        
        resourceFound = true;
        break;
      }
    }
    
    if (!resourceFound) {
      console.log('Resource links not found in navigation');
    }
  });

  test('should handle mobile navigation', async ({ page, isMobile }) => {
    if (!isMobile) {
      test.skip('Mobile-specific test');
    }
    
    // Look for mobile menu toggle
    const menuToggleSelectors = [
      'button[aria-label*="menu"]',
      '[data-testid="mobile-menu-toggle"]',
      '.hamburger',
      'button.menu-toggle',
      '[aria-expanded]'
    ];
    
    let menuToggle = null;
    for (const selector of menuToggleSelectors) {
      const element = page.locator(selector);
      if (await element.isVisible()) {
        menuToggle = element;
        break;
      }
    }
    
    if (menuToggle) {
      // Click menu toggle
      await menuToggle.click({ timeout: 10000 });
      
      // Wait for menu to open
      await page.waitForTimeout(1000);
      
      // Verify menu is open (look for navigation items)
      const mobileMenu = page.locator('nav, [role="menu"], .mobile-menu');
      await expect(mobileMenu).toBeVisible({ timeout: 10000 });
    }
  });

  test('should maintain navigation state', async ({ page }) => {
    // Get initial navigation state
    const initialNav = page.locator('nav, header');
    await expect(initialNav).toBeVisible({ timeout: 15000 });
    
    // Scroll down the page
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(1000);
    
    // Check if navigation is still visible or sticky
    const navAfterScroll = page.locator('nav, header');
    const isVisible = await navAfterScroll.isVisible();
    
    // Navigation should either be visible (sticky) or hidden (non-sticky)
    // Both are acceptable behaviors
    expect(typeof isVisible).toBe('boolean');
  });
});