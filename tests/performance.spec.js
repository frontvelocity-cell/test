const { test, expect } = require('@playwright/test');

test.describe('Figma Performance Tests', () => {
  test('should load homepage within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    const loadTime = Date.now() - startTime;
    
    // Homepage should load within 10 seconds
    expect(loadTime).toBeLessThan(10000);
    
    // Verify page actually loaded
    await expect(page.locator('body')).toBeVisible();
  });

  test('should have good Core Web Vitals', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Measure performance metrics
    const metrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        // Wait for performance data to be available
        setTimeout(() => {
          const navigation = performance.getEntriesByType('navigation')[0];
          const paint = performance.getEntriesByType('paint');
          
          const firstPaint = paint.find(entry => entry.name === 'first-paint');
          const firstContentfulPaint = paint.find(entry => entry.name === 'first-contentful-paint');
          
          resolve({
            domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
            loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
            firstPaint: firstPaint ? firstPaint.startTime : null,
            firstContentfulPaint: firstContentfulPaint ? firstContentfulPaint.startTime : null,
            transferSize: navigation.transferSize
          });
        }, 2000);
      });
    });
    
    // Assert reasonable performance metrics
    if (metrics.firstContentfulPaint) {
      expect(metrics.firstContentfulPaint).toBeLessThan(3000); // FCP should be under 3s
    }
    
    if (metrics.domContentLoaded) {
      expect(metrics.domContentLoaded).toBeLessThan(2000); // DOM ready should be under 2s
    }
  });

  test('should handle concurrent users simulation', async ({ browser }) => {
    const contexts = [];
    const pages = [];
    
    try {
      // Simulate 3 concurrent users
      for (let i = 0; i < 3; i++) {
        const context = await browser.newContext();
        const page = await context.newPage();
        contexts.push(context);
        pages.push(page);
      }
      
      // Navigate all pages simultaneously
      const navigations = pages.map(page => 
        page.goto('/', { waitUntil: 'networkidle' })
      );
      
      const startTime = Date.now();
      await Promise.all(navigations);
      const totalTime = Date.now() - startTime;
      
      // All pages should load within reasonable time even with concurrent access
      expect(totalTime).toBeLessThan(15000);
      
      // Verify all pages loaded successfully
      for (const page of pages) {
        await expect(page.locator('body')).toBeVisible();
      }
      
    } finally {
      // Clean up
      for (const context of contexts) {
        await context.close();
      }
    }
  });

  test('should handle network throttling', async ({ page }) => {
    // Simulate slow 3G connection
    await page.route('**/*', async (route) => {
      // Add delay to simulate slow network
      await new Promise(resolve => setTimeout(resolve, 100));
      await route.continue();
    });
    
    const startTime = Date.now();
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    const loadTime = Date.now() - startTime;
    
    // Should still load within 30 seconds even on slow connection
    expect(loadTime).toBeLessThan(30000);
    
    // Verify critical content is visible
    const body = page.locator('body');
    await expect(body).toBeVisible({ timeout: 20000 });
  });

  test('should optimize resource loading', async ({ page }) => {
    const resourceSizes = [];
    const resourceTypes = [];
    
    page.on('response', response => {
      const headers = response.headers();
      const contentLength = headers['content-length'];
      const contentType = headers['content-type'] || '';
      
      if (contentLength) {
        resourceSizes.push(parseInt(contentLength));
      }
      
      if (contentType.includes('image/')) {
        resourceTypes.push('image');
      } else if (contentType.includes('javascript')) {
        resourceTypes.push('script');
      } else if (contentType.includes('css')) {
        resourceTypes.push('style');
      }
    });
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Check that we have reasonable resource distribution
    expect(resourceTypes.length).toBeGreaterThan(0);
    
    // Calculate average resource size
    if (resourceSizes.length > 0) {
      const avgSize = resourceSizes.reduce((a, b) => a + b, 0) / resourceSizes.length;
      
      // Average resource should be reasonable (under 1MB)
      expect(avgSize).toBeLessThan(1024 * 1024);
    }
  });

  test('should be responsive across different viewport sizes', async ({ page }) => {
    const viewports = [
      { width: 1920, height: 1080 }, // Desktop
      { width: 1366, height: 768 },  // Laptop
      { width: 768, height: 1024 },  // Tablet
      { width: 375, height: 667 }    // Mobile
    ];
    
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto('/', { waitUntil: 'networkidle' });
      
      // Wait for any responsive adjustments
      await page.waitForTimeout(1000);
      
      // Verify page is still functional
      const body = page.locator('body');
      await expect(body).toBeVisible();
      
      // Check that content doesn't overflow horizontally
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.body.scrollWidth > window.innerWidth;
      });
      
      // Some horizontal scroll might be acceptable, but excessive scroll indicates issues
      if (hasHorizontalScroll) {
        const scrollRatio = await page.evaluate(() => {
          return document.body.scrollWidth / window.innerWidth;
        });
        
        // Allow up to 10% overflow
        expect(scrollRatio).toBeLessThan(1.1);
      }
    }
  });
});