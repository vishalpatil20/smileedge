const puppeteer = require('puppeteer');
const ejs = require('ejs');
const path = require('path');
const fs = require('fs');

/**
 * Generates a PDF from an EJS template and data.
 * @param {string} templateName - Name of the template file (without extension)
 * @param {object} data - Data to inject into the template
 * @param {string} outputPath - Absolute path where the PDF should be saved
 * @returns {Promise<string>} - Resolves to the output path
 */
async function generatePDF(templateName, data, outputPath) {
  const templatePath = path.join(__dirname, '..', 'templates', `${templateName}.ejs`);
  
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found: ${templatePath}`);
  }

  // Ensure target directory exists
  const targetDir = path.dirname(outputPath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Try to load local logo and inject base64
  const logoPath = path.join(__dirname, '..', 'public', 'logo.png');
  if (fs.existsSync(logoPath)) {
    try {
      const logoBuffer = fs.readFileSync(logoPath);
      data.logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;
    } catch (logoErr) {
      console.warn('⚠️ Failed to load and base64-encode logo:', logoErr.message);
    }
  }

  // Compile EJS template with data
  const html = await ejs.renderFile(templatePath, { data });
  
  // Launch Puppeteer headless browser
  const chromePath = '/usr/bin/google-chrome';
  const launchOptions = {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  };
  
  if (fs.existsSync(chromePath)) {
    launchOptions.executablePath = chromePath;
  }

  const browser = await puppeteer.launch(launchOptions);
  
  try {
    const page = await browser.newPage();
    
    // Set HTML content
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    // Output PDF options
    const pdfOptions = {
      path: outputPath,
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        bottom: '20mm',
        left: '20mm',
        right: '20mm'
      }
    };

    // Contracts get slightly wider margins
    if (templateName.includes('contract')) {
      pdfOptions.margin = {
        top: '25mm',
        bottom: '25mm',
        left: '25mm',
        right: '25mm'
      };
    }

    await page.pdf(pdfOptions);
    return outputPath;
  } finally {
    await browser.close();
  }
}

module.exports = { generatePDF };
